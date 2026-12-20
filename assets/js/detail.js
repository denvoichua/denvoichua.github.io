// Trang chi tiết một nhà thờ: nha-tho.html?id=ham-long
(function () {
  const C = window.SITE_CONFIG;
  const { loadChurches, esc, nextMass, vnNow } = window.NT;
  const page = document.getElementById('page');
  const id = new URLSearchParams(location.search).get('id');

  // Tách "T2: 5h30; T3–T6: 19h00" thành từng dòng để dễ đọc
  const lines = (s) => String(s || '').split(';').map((x) => x.trim()).filter(Boolean);
  const isUrl = (s) => /^https?:\/\//i.test(s || '');
  const safeUrl = (s) => (isUrl(s) ? esc(s) : '#');

  function row(label, value, html) {
    if (!value) return '';
    return `<dt>${label}</dt><dd>${html || esc(value)}</dd>`;
  }

  function render(c) {
    document.title = `${c['Tên nhà thờ']} — Nhà Thờ Việt Nam`;
    const n = nextMass(c);
    const hasPos = isFinite(c.lat) && isFinite(c.lng);
    const dir = hasPos
      ? `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c['Tên nhà thờ'] + ', ' + c['Địa chỉ'])}`;
    const tabs = [
      ['cn', 'Chúa Nhật', c['Lễ Chúa Nhật']],
      ['t7', 'Thứ Bảy', c['Lễ Thứ Bảy']],
      ['nt', 'Ngày thường', c['Lễ ngày thường (T2–T6)']]
    ];
    const today = vnNow ? vnNow().day : new Date().getDay();
    const startTab = today === 0 ? 'cn' : today === 6 ? 't7' : 'nt';

    page.innerHTML = `
      <nav class="crumb" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a> / <a href="index.html#ban-do">Nhà thờ</a> / ${esc(c['Tên nhà thờ'])}</nav>
      <div class="detail-head">
        <div class="badges">
          <span class="badge warm">${esc(c.Category || 'Nhà thờ')}</span>
          ${c['Giáo phận'] ? `<span class="badge">${esc(c['Giáo phận'])}</span>` : ''}
          ${c['Giáo hạt'] ? `<span class="badge">Giáo hạt ${esc(c['Giáo hạt'])}</span>` : ''}
        </div>
        <h1>${esc(c['Tên nhà thờ'])}</h1>
        <p>${esc(c['Địa chỉ'])}</p>
      </div>
      <div class="detail-grid">
        <div class="detail-main">
          ${c['Giới thiệu (tự viết ngắn)'] ? `<div class="card pad"><h2>Giới thiệu</h2><p style="margin:0">${esc(c['Giới thiệu (tự viết ngắn)'])}</p></div>` : ''}
          ${c['Giải tội / Chầu / Ghi chú'] ? `<div class="card pad"><h2>Giải tội, Chầu &amp; ghi chú</h2><ul class="mass-list">${c['Giải tội / Chầu / Ghi chú'].split(/\.\s+/).filter(Boolean).map((x) => `<li>${esc(x.replace(/\.$/, ''))}</li>`).join('')}</ul></div>` : ''}
          <div class="card pad">
            <h2>Vị trí</h2>
            ${hasPos ? '<div id="dmap"></div>' : '<p class="note">Chưa có tọa độ cho nhà thờ này.</p>'}
          </div>
        </div>
        <aside class="detail-side">
          <div class="card pad">
            <h2>Giờ lễ</h2>
            ${n ? `<div class="next-box"><div class="note">Lễ kế tiếp · ${esc(n.label)}</div><b>${esc(n.time)}</b></div>` : ''}
            <div class="tabs" role="tablist">
              ${tabs.map(([k, label]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === startTab}">${label}</button>`).join('')}
            </div>
            ${tabs.map(([k, , v]) => `<ul class="mass-list" data-panel="${k}" ${k === startTab ? '' : 'hidden'}>${lines(v).map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="note">Chưa có thông tin</li>'}</ul>`).join('')}
            <p class="note" style="margin:12px 0 0">Cập nhật: ${esc(c['Ngày cập nhật'] || '—')}${C.FORM_URL ? ` · <a href="${esc(C.FORM_URL)}" rel="noopener">Báo sai giờ lễ</a>` : ''}</p>
          </div>
          <div class="card pad">
            <dl class="info" style="margin:0">
              ${row('Giáo xứ', c['Giáo xứ'])}
              ${row('Quan thầy', c['Quan thầy'], esc(c['Quan thầy']) + (c['Ngày lễ quan thầy'] ? ` (${esc(c['Ngày lễ quan thầy'])})` : ''))}
              ${row('Năm xây nhà thờ', c['Năm xây nhà thờ'])}
              ${row('Điện thoại', c['Số điện thoại'], `<a href="tel:${esc(c['Số điện thoại'])}">${esc(c['Số điện thoại'])}</a>`)}
              ${row('Email', c.Email, `<a href="mailto:${esc(c.Email)}">${esc(c.Email)}</a>`)}
              ${row('Website', c.Website, `<a href="${safeUrl(c.Website)}" rel="noopener" target="_blank">${esc(c.Website.replace(/^https?:\/\//, ''))}</a>`)}
              ${row('Facebook', c.Facebook, `<a href="${safeUrl(c.Facebook)}" rel="noopener" target="_blank">Trang Facebook giáo xứ</a>`)}
              ${row('Nguồn', c['Nguồn'], `<a href="${safeUrl(c['Nguồn'])}" rel="noopener" target="_blank">Trang giáo phận</a>`)}
            </dl>
            <a class="btn" style="width:100%;justify-content:center;margin-top:18px" href="${dir}" target="_blank" rel="noopener">Chỉ đường</a>
            <button class="btn ghost" type="button" id="saveBtn" style="width:100%;justify-content:center;margin-top:10px;border:1px solid #B7D0E6" aria-pressed="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.7 5c2 0 3.6 1.1 5.3 3 1.7-1.9 3.3-3 5.3-3 3.4 0 5.5 3.4 4.2 6.7C19.5 16.4 12 21 12 21z"/></svg>
              <span>Lưu nhà thờ</span>
            </button>
            <button class="btn ghost" type="button" id="shareBtn" style="width:100%;justify-content:center;margin-top:10px;border:1px solid #B7D0E6">Chia sẻ</button>
          </div>
        </aside>
      </div>`;

    page.querySelector('.tabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      page.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', x === b));
      page.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
    });

    document.getElementById('shareBtn').addEventListener('click', async () => {
      const data = { title: c['Tên nhà thờ'], url: location.href };
      if (navigator.share) { try { await navigator.share(data); } catch (_) {} return; }
      try { await navigator.clipboard.writeText(location.href); alert('Đã sao chép đường dẫn.'); } catch (_) { prompt('Sao chép đường dẫn:', location.href); }
    });

    setupSave(c);

    if (hasPos && window.L) {
      const m = L.map('dmap', { scrollWheelZoom: false }).setView([c.lat, c.lng], 16);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
      L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(m);
    }
  }

  // Nút "Lưu nhà thờ": cần đăng nhập
  async function setupSave(c) {
    const btn = document.getElementById('saveBtn');
    const A = window.AUTH;
    if (!A || !A.enabled) { btn.hidden = true; return; }
    const user = await A.getUser();
    const label = btn.querySelector('span');
    const paint = (on) => {
      btn.setAttribute('aria-pressed', on);
      label.textContent = on ? 'Đã lưu' : 'Lưu nhà thờ';
      btn.querySelector('path').setAttribute('fill', on ? 'currentColor' : 'none');
    };
    if (!user) { btn.addEventListener('click', () => { location.href = 'dang-nhap.html'; }); return; }
    const sb = A.client;
    const { data } = await sb.from('saved_churches').select('church_id').eq('church_id', c.id).maybeSingle();
    let on = !!data; paint(on);
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const { error } = on
        ? await sb.from('saved_churches').delete().eq('user_id', user.id).eq('church_id', c.id)
        : await sb.from('saved_churches').insert({ user_id: user.id, church_id: c.id });
      btn.disabled = false;
      if (!error) { on = !on; paint(on); }
    });
  }

  loadChurches().then((list) => {
    const c = list.find((x) => x.id === id);
    if (!c) {
      page.innerHTML = '<div class="card pad" style="margin:40px 0"><h1 style="margin-top:0">Không tìm thấy nhà thờ</h1><p><a href="index.html#ban-do">Xem danh sách nhà thờ →</a></p></div>';
      return;
    }
    render(c);
  });
})();
