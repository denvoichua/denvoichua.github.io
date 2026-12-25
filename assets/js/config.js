// Cấu hình chung của website. Chỉ cần sửa file này.
window.SITE_CONFIG = {
  // ID của Google Sheet (phần giữa /d/ và /edit trong đường dẫn)
  SHEET_ID: '1JqQdO6fMxQI9b5VmcA3fdi-ppunIa0H95GB6qsRgG0g',
  // Tên tab chứa dữ liệu nhà thờ
  SHEET_TAB: 'nha_tho',

  // Đăng nhập bằng Google (Firebase → Cài đặt dự án → Ứng dụng web → firebaseConfig).
  // Các giá trị này là công khai, được phép đặt trong mã website. Để trống apiKey thì tính năng đăng nhập tạm ẩn.
  FIREBASE: {
    apiKey: 'AIzaSyDGi7PR8FTQHW-bbwCKs7ztBakVBiOCgNs',
    authDomain: 'denvoichua-b25d4.firebaseapp.com',
    projectId: 'denvoichua-b25d4',
    appId: '1:505207676857:web:f15617589af73f999e2068'
  },

  // Dòng chữ chạy "Lời Chúa hôm nay". Thay bằng câu Lời Chúa từ nguồn được phép sử dụng.
  LOI_CHUA: [
    '[Câu Lời Chúa hôm nay — Sách, chương, câu]',
    '[Tin Mừng hôm nay]',
    '[Lễ / thánh nhớ hôm nay]'
  ],

  // Đường dẫn Google Form để người dùng gửi đề xuất sửa thông tin (để trống nếu chưa có)
  FORM_URL: '',

  // Banner sự kiện trên trang chủ
  BANNER: {
    eyebrow: 'Mùa Giáng Sinh 2026',
    title: 'Mừng Chúa Giáng Sinh',
    quote: '“Hôm nay, một Đấng Cứu Độ đã sinh ra cho anh em” — Lc 2,11',
    text: 'Giờ lễ đêm 24/12 và ngày 25/12 tại các nhà thờ gần bạn.',
    image: 'assets/img/giang-sinh.jpg',
    button: 'Xem giờ lễ Giáng Sinh',
    link: '#ban-do'
  }
};
