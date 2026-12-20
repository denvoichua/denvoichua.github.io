// Trang đăng nhập: Google → (lần đầu) nhập tên thánh → Trang của tôi
(function () {
  const A = window.AUTH;
  const $ = (id) => document.getElementById(id);

  function say(text, ok) {
    $('msg').textContent = text || '';
    $('msg').className = 'form-msg' + (text ? (ok ? ' ok' : ' err') : '');
  }
  function show(panel) {
    document.querySelectorAll('[data-panel]').forEach((el) => { el.hidden = el.dataset.panel !== panel; });
  }

  if (!A.enabled) { $('disabled').hidden = false; return; }

  let current = null;

  async function afterSignIn(u) {
    current = u;
    const p = await A.getProfile(u);
    if (p && p.ten_thanh) { location.href = 'trang-cua-toi.html'; return; }
    $('pf-hoten').value = (p && p.ho_ten) || u.displayName || '';
    $('pf-email').value = u.email || '';
    show('profile');
    $('pf-tenthanh').focus();
  }

  $('googleBtn').addEventListener('click', async () => {
    say('');
    $('googleBtn').disabled = true;
    try {
      const u = await A.signIn();
      if (u) await afterSignIn(u);
    } catch (e) {
      say(A.message(e));
    }
    $('googleBtn').disabled = false;
  });

  $('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ten_thanh = $('pf-tenthanh').value.trim();
    const ho_ten = $('pf-hoten').value.trim();
    if (!ten_thanh || !ho_ten) { say('Vui lòng nhập tên thánh và họ tên.'); return; }
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      await A.saveProfile(current, { ten_thanh, ho_ten });
      location.href = 'trang-cua-toi.html';
    } catch (err) {
      say(A.message(err));
      btn.disabled = false;
    }
  });

  // Đã đăng nhập (hoặc vừa quay về sau khi đăng nhập kiểu chuyển trang)
  A.getUser()
    .then((u) => (u ? afterSignIn(u) : show('signin')))
    .catch((e) => { show('signin'); say(A.message(e)); });
})();
