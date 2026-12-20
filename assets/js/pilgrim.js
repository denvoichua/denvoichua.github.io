// Bản đồ hành hương: bấm tỉnh để tô màu, lưu trong trình duyệt (localStorage).
(function () {
  const KEY = 'nt_pilgrim_v1';
  const COLORS = { 0: '#DCE8F2', 1: '#2468A8', 2: '#E9C77B' };
  const TEXT = { 0: '#3A5470', 1: '#FFFFFF', 2: '#3D2E08' };
  const SHORT = { 'TP. Hồ Chí Minh': 'TP.HCM' };
  const $ = (id) => document.getElementById(id);
  const { esc } = window.NT;

  // Bộ nhớ tạm trên trình duyệt: { owner: uid hoặc null (chưa đăng nhập), data: { tỉnh: 1|2 } }
  let owner = null, state = {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    if (raw && typeof raw === 'object' && 'data' in raw) { owner = raw.owner || null; state = raw.data || {}; }
    else state = raw; // dữ liệu kiểu cũ (chưa có owner)
  } catch (_) { state = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ owner, data: state })); } catch (_) {} };
  let ready = false; // chỉ cho tô màu sau khi biết người dùng là ai

  let geo;

  function build() {
    const { W, H, prov, hs, ts } = geo;
    const paths = prov.map((p, i) => `<path data-i="${i}" d="${p.d}" stroke="#fff" stroke-width="0.8" stroke-linejoin="round" role="button" tabindex="0" aria-label="${esc(p.n)}"><title>${esc(p.n)}</title></path>`).join('');
    const labels = prov.map((p, i) => `<text data-l="${i}" x="${p.x}" y="${p.y + 3}" text-anchor="middle" font-size="8.5" font-weight="600" style="pointer-events:none">${esc(SHORT[p.n] || p.n)}</text>`).join('');
    const dn = prov.findIndex((p) => p.n === 'Đà Nẵng');
    const kh = prov.findIndex((p) => p.n === 'Khánh Hòa');
    const dots = (list, owner) => list.map(([x, y]) => `<circle data-o="${owner}" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.8"/>`).join('');
    const lab = (list, t) => {
      const x = list.reduce((a, p) => a + p[0], 0) / list.length, y = Math.min(...list.map((p) => p[1]));
      return `<text x="${x.toFixed(0)}" y="${(y - 8).toFixed(0)}" text-anchor="middle" font-size="9" font-style="italic" fill="#4A6480">${t}</text>`;
    };
    $('svgBox').innerHTML = `<svg id="vn" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, Arial, sans-serif" role="group" aria-label="Bản đồ 34 tỉnh thành Việt Nam">${paths}${labels}${dots(hs, dn)}${dots(ts, kh)}${lab(hs, 'QĐ. Hoàng Sa')}${lab(ts, 'QĐ. Trường Sa')}</svg>`;
    const svg = $('vn');
    const toggle = (i) => {
      if (!ready) return;
      const n = geo.prov[i].n;
      state[n] = ((state[n] || 0) + 1) % 3;
      if (!state[n]) delete state[n];
      save(); paint(); syncOne(n);
    };
    svg.addEventListener('click', (e) => { const p = e.target.closest('[data-i]'); if (p) toggle(+p.dataset.i); });
    svg.addEventListener('keydown', (e) => {
      const p = e.target.closest('[data-i]');
      if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(+p.dataset.i); }
    });
    paint();
  }

  function paint() {
    const svg = $('vn');
    geo.prov.forEach((p, i) => {
      const v = state[p.n] || 0;
      svg.querySelector(`[data-i="${i}"]`).setAttribute('fill', COLORS[v]);
      svg.querySelector(`[data-i="${i}"]`).setAttribute('aria-pressed', v ? 'true' : 'false');
      svg.querySelector(`[data-l="${i}"]`).setAttribute('fill', TEXT[v]);
    });
    svg.querySelectorAll('[data-o]').forEach((c) => { c.setAttribute('fill', COLORS[state[geo.prov[+c.dataset.o].n] || 0]); });
    const done = geo.prov.filter((p) => state[p.n] === 1);
    const passed = geo.prov.filter((p) => state[p.n] === 2);
    const pct = Math.round((done.length / 34) * 100);
    $('count').textContent = done.length;
    $('passed').textContent = passed.length;
    $('score').textContent = `${done.length}/34 (${pct}%)`;
    $('bar').style.width = pct + '%';
    const items = [...done.map((p) => [p.n, 'Đã hành hương']), ...passed.map((p) => [p.n, 'Đã ghé qua'])];
    $('visited').innerHTML = items.length
      ? items.map(([n, s]) => `<li style="display:flex;justify-content:space-between;gap:10px"><span>${esc(n)}</span><span class="note">${s}</span></li>`).join('')
      : '<li class="note">Chưa có tỉnh nào. Hãy bấm vào bản đồ!</li>';
  }

  // Lưu ảnh PNG để chia sẻ
  $('saveBtn').addEventListener('click', () => {
    const svg = $('vn'); if (!svg) return;
    const done = geo.prov.filter((p) => state[p.n] === 1).length;
    const clone = svg.cloneNode(true);
    const W = geo.W, H = geo.H + 90;
    clone.setAttribute('viewBox', `0 -60 ${geo.W} ${H}`);
    clone.setAttribute('width', W * 2); clone.setAttribute('height', H * 2);
    clone.insertAdjacentHTML('afterbegin', `<rect x="0" y="-60" width="${W}" height="${H}" fill="#EAF6FE"/><text x="${W / 2}" y="-28" text-anchor="middle" font-size="22" font-weight="700" fill="#0F3557">Việt Nam tôi đã hành hương</text>`);
    clone.insertAdjacentHTML('beforeend', `<text x="${W - 16}" y="${geo.H + 20}" text-anchor="end" font-size="16" font-weight="700" fill="#17324D">${done}/34 (${Math.round(done / 34 * 100)}%)</text>`);
    const data = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
      cv.getContext('2d').drawImage(img, 0, 0);
      const a = document.createElement('a'); a.download = 'ban-do-hanh-huong.png'; a.href = cv.toDataURL('image/png'); a.click();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
  });

  // Bấm hai lần để xóa (không dùng hộp thoại confirm)
  let armed = null;
  $('resetBtn').addEventListener('click', () => {
    const b = $('resetBtn');
    if (!armed) {
      b.textContent = 'Bấm lần nữa để xác nhận xóa';
      armed = setTimeout(() => { armed = null; b.textContent = 'Xóa và bắt đầu lại'; }, 4000);
      return;
    }
    clearTimeout(armed); armed = null; b.textContent = 'Xóa và bắt đầu lại';
    const removed = Object.keys(state);
    state = {}; save(); paint();
    if (user) Promise.all(removed.map((n) => A.setVisit(user, n, 0))).catch(() => note('Chưa xóa được trên tài khoản. Hãy thử lại.'));
  });

  // ---- Đồng bộ với tài khoản (nếu đã đăng nhập) ----
  const A = window.AUTH;
  let user = null;
  const note = (t) => { const el = $('syncNote'); if (el) el.innerHTML = t; };

  async function syncOne(n) {
    if (!user) return;
    try { await A.setVisit(user, n, state[n] || 0); }
    catch (e) { note('Chưa lưu được lên tài khoản. Hãy thử lại.'); }
  }

  async function loadAccount() {
    if (A && A.enabled) user = await A.getUser();
    if (!user) {
      // Người trước đã đăng xuất: không hiển thị bản đồ của họ
      if (owner) { owner = null; state = {}; save(); }
      note(A && A.enabled ? 'Đang lưu trên trình duyệt này · <a href="dang-nhap.html">Đăng nhập</a> để lưu trên mọi thiết bị' : 'Đang lưu trên trình duyệt này');
      ready = true; if (geo) paint();
      return;
    }
    try {
      const rows = await A.listVisits(user);
      const remote = Object.fromEntries(rows.map((r) => [r.province, r.state]));
      // Chỉ đưa lên tài khoản những tỉnh đã tô khi CHƯA đăng nhập (không lấy của người khác)
      if (!owner) {
        const extra = Object.keys(state).filter((n) => !(n in remote));
        await Promise.all(extra.map((n) => A.setVisit(user, n, state[n])));
        extra.forEach((n) => { remote[n] = state[n]; });
      }
      owner = user.uid; state = remote; save();
      note('Đã lưu vào tài khoản của bạn');
    } catch (e) { note('Không tải được dữ liệu tài khoản. Hãy tải lại trang.'); return; }
    ready = true; if (geo) paint();
  }

  fetch('assets/data/vn34.json').then((r) => r.json()).then((g) => { geo = g; build(); loadAccount(); })
    .catch(() => { $('svgBox').innerHTML = '<p class="empty">Không tải được bản đồ.</p>'; });
})();
