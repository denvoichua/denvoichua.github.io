// Trang đăng nhập / đăng ký / quên mật khẩu / đặt mật khẩu mới
(function () {
  const A = window.AUTH;
  const $ = (id) => document.getElementById(id);
  const msg = $('msg');
  const base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, ''); // thư mục của website
  const isRecovery = /type=recovery/.test(location.hash); // đọc ngay trước khi thư viện xóa hash

  function say(text, ok) {
    msg.textContent = text || '';
    msg.className = 'form-msg' + (text ? (ok ? ' ok' : ' err') : '');
  }

  function show(panel) {
    document.querySelectorAll('[data-panel]').forEach((f) => { f.hidden = f.dataset.panel !== panel; });
    const tabs = $('authTabs');
    tabs.hidden = !(panel === 'login' || panel === 'signup');
    tabs.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === panel));
    say('');
    const first = document.querySelector(`[data-panel="${panel}"] input`);
    if (first) first.focus();
  }

  if (!A.enabled) {
    $('disabled').hidden = false;
    document.querySelectorAll('form, #authTabs').forEach((el) => { el.hidden = true; });
    return;
  }

  $('authTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  $('forgotBtn').addEventListener('click', () => { $('fg-email').value = $('li-email').value; show('forgot'); });
  document.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => show(b.dataset.goto)));

  function busy(form, on) { form.querySelectorAll('button, input').forEach((el) => { el.disabled = on; }); }

  // Đăng nhập
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('li-email').value.trim(), password = $('li-pass').value;
    if (!email || !password) return say('Vui lòng nhập email và mật khẩu.');
    busy(e.target, true);
    const { error } = await A.client.auth.signInWithPassword({ email, password });
    busy(e.target, false);
    if (error) return say(A.message(error));
    location.href = 'trang-cua-toi.html';
  });

  // Đăng ký
  $('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ten_thanh = $('su-tenthanh').value.trim(), ho_ten = $('su-hoten').value.trim();
    const email = $('su-email').value.trim(), p1 = $('su-pass').value, p2 = $('su-pass2').value;
    if (!ten_thanh || !ho_ten || !email) return say('Vui lòng điền đủ tên thánh, họ tên và email.');
    if (p1.length < 8) return say('Mật khẩu cần ít nhất 8 ký tự.');
    if (p1 !== p2) return say('Hai mật khẩu chưa giống nhau.');
    if (!$('su-agree').checked) return say('Vui lòng đồng ý với chính sách quyền riêng tư.');
    busy(e.target, true);
    const { data, error } = await A.client.auth.signUp({
      email, password: p1,
      options: { data: { ten_thanh, ho_ten }, emailRedirectTo: base + 'trang-cua-toi.html' }
    });
    busy(e.target, false);
    if (error) return say(A.message(error));
    // Supabase trả về danh sách identities rỗng khi email đã tồn tại
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return say('Email này đã được đăng ký. Hãy đăng nhập hoặc dùng "Quên mật khẩu".');
    }
    if (data.session) { location.href = 'trang-cua-toi.html'; return; }
    e.target.reset();
    show('login');
    $('li-email').value = email;
    say(`Đã gửi email xác nhận đến ${email}. Hãy mở email và bấm đường dẫn xác nhận, sau đó đăng nhập.`, true);
  });

  // Quên mật khẩu
  $('forgotForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('fg-email').value.trim();
    if (!email) return say('Vui lòng nhập email.');
    busy(e.target, true);
    const { error } = await A.client.auth.resetPasswordForEmail(email, { redirectTo: base + 'dang-nhap.html' });
    busy(e.target, false);
    if (error) return say(A.message(error));
    say(`Nếu ${email} đã đăng ký, bạn sẽ nhận được email đặt lại mật khẩu trong vài phút.`, true);
  });

  // Đặt mật khẩu mới sau khi bấm đường dẫn trong email
  A.client.auth.onAuthStateChange((event) => { if (event === 'PASSWORD_RECOVERY') show('reset'); });
  if (isRecovery) show('reset');

  $('resetForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const p1 = $('rs-pass').value, p2 = $('rs-pass2').value;
    if (p1.length < 8) return say('Mật khẩu cần ít nhất 8 ký tự.');
    if (p1 !== p2) return say('Hai mật khẩu chưa giống nhau.');
    busy(e.target, true);
    const { error } = await A.client.auth.updateUser({ password: p1 });
    busy(e.target, false);
    if (error) return say(A.message(error));
    say('Đã đổi mật khẩu. Đang chuyển đến Trang của tôi…', true);
    setTimeout(() => { location.href = 'trang-cua-toi.html'; }, 1200);
  });

  // Đã đăng nhập rồi thì chuyển thẳng đến Trang của tôi (trừ khi đang đặt lại mật khẩu)
  A.getUser().then((u) => { if (u && !isRecovery) location.href = 'trang-cua-toi.html'; });
})();
