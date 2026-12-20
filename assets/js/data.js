// Đọc dữ liệu nhà thờ từ Google Sheet (tab nha_tho), dự phòng bằng file JSON trong thư mục data.
(function () {
  const C = window.SITE_CONFIG;

  // Bộ đọc CSV đơn giản, hỗ trợ dấu ngoặc kép và xuống dòng trong ô
  function parseCSV(text) {
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else q = false;
        } else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const head = rows.shift().map((h) => h.trim());
    return rows.map((r) => Object.fromEntries(head.map((h, k) => [h, (r[k] || '').trim()])));
  }

  function clean(list) {
    return list
      .filter((c) => c.id)
      .map((c) => ({
        ...c,
        lat: parseFloat(String(c['Vĩ độ']).replace(',', '.')),
        lng: parseFloat(String(c['Kinh độ']).replace(',', '.'))
      }));
  }

  let cache = null;
  async function loadChurches() {
    if (cache) return cache;
    const url = `https://docs.google.com/spreadsheets/d/${C.SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(C.SHEET_TAB)}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const list = clean(parseCSV(await res.text()));
      if (!list.length || !('id' in list[0])) throw new Error('empty');
      cache = list;
    } catch (e) {
      console.warn('Không đọc được Google Sheet, dùng dữ liệu dự phòng.', e);
      const res = await fetch('assets/data/fallback.json');
      cache = clean(await res.json());
    }
    return cache;
  }

  // Bỏ dấu tiếng Việt để tìm kiếm
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // "5h30, 19h00 (Thiếu nhi)" -> [330, 1140]
  function times(str) {
    const out = [];
    // Bỏ phần trong ngoặc (giờ mùa hè, lễ trọng...) để lấy lịch thường lệ
    String(str || '').replace(/\([^)]*\)/g, '').replace(/(\d{1,2})h(\d{2})?/g, (_, h, m) => { out.push(+h * 60 + (+m || 0)); });
    return [...new Set(out)].sort((a, b) => a - b);
  }

  // Giờ lễ ngày thường có thể ghi theo từng ngày: "T2: 5h30; T3–T6: 19h00"
  function weekdayTimes(str, day) {
    const segs = String(str || '').split(';');
    let general = [], specific = null;
    for (const seg of segs) {
      const m = seg.match(/^\s*((?:T\d\s*(?:[–-]\s*T?\d)?\s*,?\s*)+):/);
      if (!m) { general = general.concat(times(seg)); continue; }
      const days = new Set();
      m[1].replace(/T?(\d)\s*(?:[–-]\s*T?(\d))?/g, (_, a, b) => {
        for (let d = +a; d <= +(b || a); d++) days.add(d);
      });
      if (days.has(day + 1)) specific = (specific || []).concat(times(seg.slice(m[0].length)));
    }
    return specific || general;
  }

  // day: 0 = Chúa Nhật ... 6 = Thứ Bảy
  function massesFor(c, day) {
    if (day === 0) return times(c['Lễ Chúa Nhật']);
    if (day === 6) return times(c['Lễ Thứ Bảy']);
    return weekdayTimes(c['Lễ ngày thường (T2–T6)'], day);
  }

  function fmt(min) { return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`; }

  const DAY_NAMES = ['Chúa Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  // Giờ hiện tại theo giờ Việt Nam (dù người xem ở nước khác)
  function vnNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute };
  }

  function nextMass(c) {
    const now = vnNow();
    const cur = now.min;
    for (let k = 0; k < 7; k++) {
      const day = (now.day + k) % 7;
      const list = massesFor(c, day).filter((t) => k > 0 || t > cur);
      if (list.length) return { label: k === 0 ? 'Hôm nay' : k === 1 ? 'Ngày mai' : DAY_NAMES[day], time: fmt(list[0]) };
    }
    return null;
  }

  function distanceKm(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  window.NT = { vnNow, loadChurches, norm, esc, times, massesFor, nextMass, fmt, DAY_NAMES, distanceKm };
})();
