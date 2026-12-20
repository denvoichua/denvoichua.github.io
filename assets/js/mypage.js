// Trang của tôi: hồ sơ, thống kê hành hương, nhà thờ đã lưu, đăng xuất, xóa tài khoản
(function () {
  const A = window.AUTH;
  const { loadChurches, esc, nextMass } = window.NT;
  const page = document.getElementById('page');

  function needLogin(text) {
    page.innerHTML = `<div class="card pad" style="margin:40px auto;max-width:520px;text-align:center">
      <h1 style="margin-top:0">Trang của tôi</h1>
      <p>${text}</p>
      ${A.enabled ? '<a class="btn" href="dang-nhap.html">Đăng nhập / Đăng ký</a>' : ''}
    </div>`;
  }

  async function render(user) {
    const [profile, visits, savedIds, churches] = await Promise.all([
      A.getProfile(user), A.listVisits(user), A.listSaved(user), loadChurches()
    ]);
    if (!profile || !profile.ten_thanh) { location.href = 'dang-nhap.html'; return; }
    visits.sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0));
    const done = visits.filter((v) => v.state === 1);
    const passed = visits.filter((v) => v.state === 2);
    const pct = Math.round((done.length / 34) * 100);
    const byId = Object.fromEntries(churches.map((c) => [c.id, c]));
    const saved = savedIds.map((id) => byId[id]).filter(Boolean);
    const name = [profile.ten_thanh, profile.ho_ten].filter(Boolean).join(' ');

    page.innerHTML = `
      <div class="detail-grid">
        <aside class="detail-side" style="order:0">
          <div class="card pad" style="text-align:center">
            <div class="avatar" aria-hidden="true">${esc((profile.ten_thanh || profile.ho_ten || '?').trim().charAt(0).toUpperCase())}</div>
            <h1 style="font-size:24px;margin:10px 0 2px">${esc(name || 'Bạn')}</h1>
            <p class="note" style="margin:0">${esc(profile.email)}</p>
            <button class="btn ghost" type="button" id="editBtn" style="margin-top:16px;border:1px solid #B7D0E6">Sửa hồ sơ</button>
            <form id="editForm" hidden style="text-align:left;margin-top:16px">
              <label for="ed-tt">Tên thánh</label><input id="ed-tt" value="${esc(profile.ten_thanh)}">
              <label for="ed-ht">Họ và tên</label><input id="ed-ht" value="${esc(profile.ho_ten)}">
              <button class="btn full" type="submit">Lưu</button>
              <p class="form-msg" id="edMsg" role="status"></p>
            </form>
          </div>
          <div class="card pad">
            <button class="btn ghost full" type="button" id="logoutBtn" style="border:1px solid #B7D0E6">Đăng xuất</button>
            <button class="link-btn danger" type="button" id="deleteBtn">Xóa tài khoản</button>
            <p class="note" id="deleteNote" hidden>Bấm lần nữa để xóa vĩnh viễn tài khoản và toàn bộ dữ liệu. Không thể khôi phục.</p>
          </div>
        </aside>

        <div class="detail-main">
          <a class="stat" href="ban-do-hanh-huong.html" style="display:block;color:#fff">
            <div style="font-size:14px;color:#C9D4E2;margin-bottom:6px">Bản đồ hành hương của tôi</div>
            <div class="big">${done.length}<span style="font-size:22px;color:#C9D4E2"> / 34 tỉnh thành</span></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
            <div style="margin-top:14px;font-size:14px;color:#C9D4E2;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
              <span>Đã ghé qua thêm ${passed.length} tỉnh thành</span><span style="color:#FFE7A6;font-weight:600">Mở bản đồ →</span>
            </div>
          </a>

          <div class="card pad">
            <h2>Nơi đã hành hương</h2>
            ${done.length ? `<ul class="mass-list">${done.map((v) => `<li style="display:flex;justify-content:space-between;gap:10px"><span>${esc(v.province)}</span><span class="note">${v.updatedAt ? v.updatedAt.toLocaleDateString('vi-VN') : ''}</span></li>`).join('')}</ul>` : '<p class="note">Chưa có. Hãy mở bản đồ và tô màu những tỉnh bạn đã hành hương.</p>'}
          </div>

          <div class="card pad">
            <h2>Nhà thờ đã lưu</h2>
            ${saved.length ? `<div class="list">${saved.map((c) => {
              const n = nextMass(c);
              return `<a href="nha-tho.html?id=${encodeURIComponent(c.id)}"><div class="t">${esc(c['Tên nhà thờ'])}</div><div class="s">${esc(c['Địa chỉ'])}</div><div class="n">${n ? `Lễ kế tiếp: ${esc(n.label)} ${esc(n.time)}` : 'Chưa có giờ lễ'}</div></a>`;
            }).join('')}</div>` : '<p class="note">Chưa lưu nhà thờ nào. Bấm “Lưu nhà thờ” trong trang chi tiết để thêm vào đây.</p>'}
          </div>
        </div>
      </div>`;

    document.getElementById('editBtn').addEventListener('click', () => {
      const f = document.getElementById('editForm'); f.hidden = !f.hidden;
    });
    document.getElementById('editForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ten_thanh = document.getElementById('ed-tt').value.trim();
      const ho_ten = document.getElementById('ed-ht').value.trim();
      const m = document.getElementById('edMsg');
      if (!ten_thanh || !ho_ten) { m.textContent = 'Vui lòng nhập tên thánh và họ tên.'; m.className = 'form-msg err'; return; }
      try { await A.saveProfile(user, { ten_thanh, ho_ten }); render(user); }
      catch (err) { m.textContent = A.message(err); m.className = 'form-msg err'; }
    });
    document.getElementById('logoutBtn').addEventListener('click', async () => {
      await A.signOut();
      location.href = 'index.html';
    });
    let armed = false;
    document.getElementById('deleteBtn').addEventListener('click', async () => {
      if (!armed) { armed = true; document.getElementById('deleteNote').hidden = false; return; }
      try { await A.deleteAccount(user); }
      catch (err) { document.getElementById('deleteNote').textContent = A.message(err); return; }
      try { localStorage.removeItem('nt_pilgrim_v1'); } catch (_) {}
      location.href = 'index.html';
    });
  }

  if (!A.enabled) { needLogin('Tính năng đăng nhập đang được chuẩn bị. Vui lòng quay lại sau.'); return; }

  A.getUser().then((u) => {
    if (!u) needLogin('Đăng nhập để xem bản đồ hành hương và nhà thờ đã lưu của bạn.');
    else render(u).catch((e) => { page.innerHTML = `<p class="empty">${esc(A.message(e))}</p>`; });
  });
})();
