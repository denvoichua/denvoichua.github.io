// Đăng nhập bằng Google (Firebase Authentication) và lưu dữ liệu người dùng (Cloud Firestore).
// Các trang khác chỉ gọi window.AUTH, không gọi Firebase trực tiếp.
//
// Cấu trúc dữ liệu:
//   users/{uid}                 { ten_thanh, ho_ten, email, createdAt }
//   users/{uid}/visits/{tỉnh}   { state: 1 | 2, updatedAt }   (1 = đã hành hương, 2 = đã ghé qua)
//   users/{uid}/saved/{id}      { createdAt }                 (id nhà thờ trong Google Sheet)
(function () {
  const C = window.SITE_CONFIG;
  const cfg = C.FIREBASE || {};
  const enabled = !!(cfg.apiKey && window.firebase);
  let auth = null, db = null;

  if (enabled) {
    firebase.initializeApp(cfg);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.languageCode = 'vi';
  }

  // Chờ Firebase xác định trạng thái đăng nhập lần đầu
  const ready = enabled
    ? new Promise((resolve) => { const off = auth.onAuthStateChanged((u) => { off(); resolve(u); }); })
    : Promise.resolve(null);

  async function getUser() { await ready; return enabled ? auth.currentUser : null; }

  const userDoc = (u) => db.collection('users').doc(u.uid);
  const now = () => firebase.firestore.FieldValue.serverTimestamp();

  async function getProfile(u) {
    if (!u) return null;
    const snap = await userDoc(u).get();
    if (!snap.exists) return null;
    const d = snap.data();
    return { ten_thanh: d.ten_thanh || '', ho_ten: d.ho_ten || u.displayName || '', email: u.email || d.email || '' };
  }

  async function saveProfile(u, { ten_thanh, ho_ten }) {
    const ref = userDoc(u);
    const snap = await ref.get();
    const data = { ten_thanh, ho_ten, email: u.email || '' };
    if (!snap.exists) data.createdAt = now();
    await ref.set(data, { merge: true });
  }

  async function signIn() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      return (await auth.signInWithPopup(provider)).user;
    } catch (e) {
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
        await auth.signInWithRedirect(provider);
        return null;
      }
      throw e;
    }
  }

  const PILGRIM_KEY = 'nt_pilgrim_v1';
  async function signOut() {
    await auth.signOut();
    try { localStorage.removeItem(PILGRIM_KEY); } catch (_) {}
  }

  // Bản đồ hành hương
  async function listVisits(u) {
    const qs = await userDoc(u).collection('visits').get();
    return qs.docs.map((d) => ({ province: d.id, state: d.data().state, updatedAt: d.data().updatedAt ? d.data().updatedAt.toDate() : null }));
  }
  const setVisit = (u, province, state) => (state
    ? userDoc(u).collection('visits').doc(province).set({ state, updatedAt: now() })
    : userDoc(u).collection('visits').doc(province).delete());

  // Nhà thờ đã lưu
  async function listSaved(u) {
    const qs = await userDoc(u).collection('saved').orderBy('createdAt', 'desc').get();
    return qs.docs.map((d) => d.id);
  }
  async function isSaved(u, id) { return (await userDoc(u).collection('saved').doc(id).get()).exists; }
  const setSaved = (u, id, on) => (on
    ? userDoc(u).collection('saved').doc(id).set({ createdAt: now() })
    : userDoc(u).collection('saved').doc(id).delete());

  // Xóa tài khoản và toàn bộ dữ liệu
  async function deleteAccount(u) {
    for (const sub of ['visits', 'saved']) {
      const qs = await userDoc(u).collection(sub).get();
      await Promise.all(qs.docs.map((d) => d.ref.delete()));
    }
    await userDoc(u).delete();
    try {
      await u.delete();
    } catch (e) {
      if (e.code !== 'auth/requires-recent-login') throw e;
      await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
      await u.delete();
    }
    try { localStorage.removeItem(PILGRIM_KEY); } catch (_) {}
  }

  // Thông báo lỗi dễ hiểu bằng tiếng Việt
  function message(err) {
    const code = (err && err.code) || '';
    const map = {
      'auth/popup-closed-by-user': 'Bạn đã đóng cửa sổ đăng nhập.',
      'auth/popup-blocked': 'Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên rồi thử lại.',
      'auth/requires-recent-login': 'Vì lý do bảo mật, hãy đăng xuất, đăng nhập lại rồi thử lại.',
      'auth/cancelled-popup-request': 'Đang mở cửa sổ đăng nhập, vui lòng đợi.',
      'auth/unauthorized-domain': 'Tên miền này chưa được cho phép đăng nhập (cần thêm vào Firebase → Authentication → Authorized domains).',
      'auth/network-request-failed': 'Không có kết nối mạng. Vui lòng thử lại.',
      'permission-denied': 'Không có quyền truy cập dữ liệu. Hãy đăng nhập lại.',
      'unavailable': 'Máy chủ tạm thời không phản hồi. Vui lòng thử lại.'
    };
    return map[code] || ('Đã có lỗi xảy ra: ' + ((err && err.message) || err));
  }

  // Thêm liên kết "Đăng nhập" / "Trang của tôi" vào menu
  async function addNavLink() {
    const nav = document.querySelector('.nav');
    if (!nav || !enabled || nav.querySelector('[data-auth]')) return;
    const u = await getUser();
    const a = document.createElement('a');
    a.dataset.auth = '1';
    a.href = u ? 'trang-cua-toi.html' : 'dang-nhap.html';
    a.textContent = u ? 'Trang của tôi' : 'Đăng nhập';
    a.style.background = 'rgba(255,255,255,.85)';
    if (location.pathname.endsWith(a.getAttribute('href'))) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  }
  document.addEventListener('DOMContentLoaded', addNavLink);

  window.AUTH = {
    enabled, getUser, getProfile, saveProfile, signIn, signOut,
    listVisits, setVisit, listSaved, isSaved, setSaved, deleteAccount, message
  };
})();
