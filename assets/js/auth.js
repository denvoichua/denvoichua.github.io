// Đăng nhập bằng Supabase (email + mật khẩu). Dùng chung cho mọi trang.
(function () {
  const C = window.SITE_CONFIG;
  let client = null;
  if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase) {
    client = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
      auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }

  async function getUser() {
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data.session ? data.session.user : null;
  }

  async function getProfile(user) {
    if (!client || !user) return null;
    const { data } = await client.from('profiles').select('ten_thanh, ho_ten').eq('id', user.id).maybeSingle();
    const m = user.user_metadata || {};
    return { ten_thanh: (data && data.ten_thanh) || m.ten_thanh || '', ho_ten: (data && data.ho_ten) || m.ho_ten || '', email: user.email };
  }

  // Thông báo lỗi dễ hiểu bằng tiếng Việt
  function message(err) {
    const t = String((err && err.message) || err || '');
    if (/Invalid login credentials/i.test(t)) return 'Email hoặc mật khẩu không đúng.';
    if (/Email not confirmed/i.test(t)) return 'Bạn chưa xác nhận email. Hãy mở email xác nhận chúng tôi đã gửi.';
    if (/already registered|already been registered/i.test(t)) return 'Email này đã được đăng ký. Hãy đăng nhập hoặc dùng "Quên mật khẩu".';
    if (/Password should be at least/i.test(t)) return 'Mật khẩu cần ít nhất 8 ký tự.';
    if (/rate limit|too many/i.test(t)) return 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.';
    if (/invalid.*email|email.*invalid/i.test(t)) return 'Email không hợp lệ.';
    return 'Đã có lỗi xảy ra: ' + t;
  }

  // Thêm liên kết "Đăng nhập" / "Trang của tôi" vào menu
  async function addNavLink() {
    const nav = document.querySelector('.nav');
    if (!nav || !client || nav.querySelector('[data-auth]')) return;
    const u = await getUser();
    const a = document.createElement('a');
    a.dataset.auth = '1';
    a.href = u ? 'trang-cua-toi.html' : 'dang-nhap.html';
    a.textContent = u ? 'Trang của tôi' : 'Đăng nhập';
    a.style.cssText = 'background:rgba(255,255,255,.85)';
    if (/trang-cua-toi|dang-nhap/.test(location.pathname) && location.pathname.endsWith(a.getAttribute('href'))) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  }
  document.addEventListener('DOMContentLoaded', addNavLink);

  window.AUTH = { client, enabled: !!client, getUser, getProfile, message };
})();
