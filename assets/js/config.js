// Cấu hình chung của website. Chỉ cần sửa file này.
window.SITE_CONFIG = {
  // ID của Google Sheet (phần giữa /d/ và /edit trong đường dẫn)
  SHEET_ID: '1JqQdO6fMxQI9b5VmcA3fdi-ppunIa0H95GB6qsRgG0g',
  // Tên tab chứa dữ liệu nhà thờ
  SHEET_TAB: 'nha_tho',

  // Đăng nhập (Supabase → Project Settings → API). Để trống thì tính năng đăng nhập tạm ẩn.
  // Chỉ dán 'Project URL' và khóa 'anon public' (khóa công khai). KHÔNG dán khóa service_role.
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',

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
    text: 'Cùng tìm giờ lễ đêm Giáng Sinh tại nhà thờ gần bạn.',
    button: 'Xem giờ lễ Giáng Sinh',
    link: '#ban-do'
  }
};
