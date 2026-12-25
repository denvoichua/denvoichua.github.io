// Trang chủ: Lời Chúa, banner, nhà thờ nổi bật, bản đồ và danh sách.
(function () {
  const C = window.SITE_CONFIG;
  const { loadChurches, norm, esc, nextMass, distanceKm } = window.NT;
  const $ = (id) => document.getElementById(id);

  // Lời Chúa chạy chữ
  $('ticker').textContent = C.LOI_CHUA.join('   ✦   ');

  // Banner
  const B = C.BANNER;
  $('bEyebrow').textContent = B.eyebrow;
  $('bTitle').textContent = B.title;
  $('bText').textContent = B.text;
  $('bQuote').textContent = B.quote || '';
  $('bQuote').hidden = !B.quote;
  if (B.image) $('bImg').src = B.image; else $('bImg').remove();
  $('bLink').textContent = B.button + ' →';
  $('bLink').href = B.link;

  if (C.FORM_URL) { $('formLink').href = C.FORM_URL; $('formLink').hidden = false; }

  const ICON = '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 38 V18 Q8 4 20 2 Q32 4 32 18 V38 Z" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/><rect x="18.5" y="10" width="3" height="20" fill="#fff"/><rect x="13" y="15" width="14" height="3" fill="#fff"/></svg>';
  const TINTS = ['#5E6470', '#A9483A', '#1E3A6E', '#2F6A8F'];
  const link = (c) => `nha-tho.html?id=${encodeURIComponent(c.id)}`;
  const nextText = (c) => { const n = nextMass(c); return n ? `Lễ kế tiếp: ${n.label} ${n.time}` : 'Chưa có giờ lễ'; };

  let all = [], shown = [], map, layer, markers = {}, here = null;
  const state = { q: '', filter: 'all' };

  const FILTERS = [
    ['all', 'Tất cả', () => true],
    ['today', 'Còn lễ hôm nay', (c) => { const n = nextMass(c); return n && n.label === 'Hôm nay'; }],
    ['foreign', 'Lễ tiếng nước ngoài', (c) => /Tiếng (Anh|Pháp)/i.test(c['Lễ Chúa Nhật'] + c['Lễ Thứ Bảy'])],
    ['kids', 'Lễ thiếu nhi', (c) => /Thiếu nhi/i.test(c['Lễ Chúa Nhật'])]
  ];

  function renderFilters() {
    $('filters').innerHTML = FILTERS.map(([id, label]) =>
      `<button type="button" class="chip" data-f="${id}" aria-pressed="${state.filter === id}">${label}</button>`).join('');
  }
  $('filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    state.filter = b.dataset.f; renderFilters(); update();
  });

  function matches(c) {
    const f = FILTERS.find((x) => x[0] === state.filter)[2];
    if (!f(c)) return false;
    if (!state.q) return true;
    const hay = norm([c['Tên nhà thờ'], c['Giáo xứ'], c['Địa chỉ'], c['Giáo phận'], c['Giáo hạt'], c['Tỉnh/Thành phố']].join(' '));
    return norm(state.q).split(/\s+/).every((w) => hay.includes(w));
  }

  function update() {
    shown = all.filter(matches);
    if (here) {
      shown.forEach((c) => { c._km = isFinite(c.lat) ? distanceKm(here, c) : Infinity; });
      shown.sort((a, b) => a._km - b._km);
    }
    $('countText').textContent = `${shown.length} / ${all.length} nhà thờ` + (here ? ' · sắp xếp theo khoảng cách' : '');
    $('list').innerHTML = shown.length ? shown.map((c) => `
      <a href="${link(c)}" data-id="${esc(c.id)}">
        <div class="t">${esc(c['Tên nhà thờ'])}</div>
        <div class="s">${esc(c['Địa chỉ'])}${here && isFinite(c._km) ? ` · ${c._km.toFixed(1)} km` : ''}</div>
        <div class="n">${esc(nextText(c))}</div>
      </a>`).join('') : '<p class="empty">Không tìm thấy nhà thờ phù hợp.</p>';
    if (layer) {
      layer.clearLayers();
      const pts = [];
      shown.forEach((c) => { if (markers[c.id]) { layer.addLayer(markers[c.id]); pts.push([c.lat, c.lng]); } });
      if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    }
  }

  // Di chuột / bấm vào danh sách thì làm nổi bật ghim trên bản đồ
  $('list').addEventListener('mouseover', (e) => {
    const a = e.target.closest('[data-id]'); if (!a) return;
    const m = markers[a.dataset.id]; if (m) m.openPopup();
  });

  function initMap() {
    if (!window.L) { $('map').innerHTML = '<p class="empty">Không tải được bản đồ.</p>'; return; }
    map = L.map('map', { scrollWheelZoom: false }).setView([21.02, 105.84], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
    all.forEach((c) => {
      if (!isFinite(c.lat) || !isFinite(c.lng)) return;
      const star = /chính tòa|đền thánh|hành hương/i.test(c.Category);
      const icon = L.divIcon({ className: '', html: `<div class="pin${star ? ' star' : ''}"></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
      markers[c.id] = L.marker([c.lat, c.lng], { icon, title: c['Tên nhà thờ'] })
        .bindPopup(`<b>${esc(c['Tên nhà thờ'])}</b><br>${esc(nextText(c))}<br><a href="${link(c)}">Xem chi tiết →</a>`);
    });
  }

  function renderFeatured() {
    const pick = all.filter((c) => c['Lễ Chúa Nhật'])
      .sort((a, b) => (/chính tòa/i.test(b.Category) - /chính tòa/i.test(a.Category)))
      .slice(0, 4);
    $('featured').innerHTML = pick.map((c, i) => `
      <a class="card ch-card" href="${link(c)}">
        <div class="ph"><div style="background:${TINTS[i % 4]}">${ICON}</div></div>
        <div class="bd">
          <span class="tag">${esc(c['Giáo phận'])}</span>
          <h3>${esc(c['Tên nhà thờ'])}</h3>
          <div class="meta">${esc(c['Địa chỉ'])}</div>
          <div class="next">${esc(nextText(c))}</div>
        </div>
      </a>`).join('');
  }

  $('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = $('q').value.trim(); update();
    document.getElementById('ban-do').scrollIntoView();
  });
  $('q').addEventListener('input', () => { state.q = $('q').value.trim(); update(); });

  $('todayBtn').addEventListener('click', () => {
    state.filter = 'today'; renderFilters(); update();
    document.getElementById('ban-do').scrollIntoView();
  });

  $('nearBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { alert('Trình duyệt không hỗ trợ định vị.'); return; }
    navigator.geolocation.getCurrentPosition((p) => {
      here = { lat: p.coords.latitude, lng: p.coords.longitude };
      if (map) L.circleMarker([here.lat, here.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#C2603E', fillOpacity: 1 }).addTo(map).bindPopup('Vị trí của bạn');
      update();
      document.getElementById('ban-do').scrollIntoView();
    }, () => alert('Không lấy được vị trí. Hãy cho phép truy cập vị trí và thử lại.'), { enableHighAccuracy: true, timeout: 10000 });
  });

  loadChurches().then((list) => {
    all = list;
    renderFilters();
    renderFeatured();
    initMap();
    update();
  });
})();
