/* Dữ liệu minh họa. Khi triển khai: sinh từ CMS / cơ sở dữ liệu tác phẩm và bản đồ. */
window.APE_DATA = {
  works: [
    { id: 'tp01', tieu_de: 'Nhịp sông', loai: 'Sơn mài', linh_vuc: 'my-thuat', nam: 2026, chat_lieu: 'Sơn mài trên vóc', kich_thuoc: '120 × 160 cm', bo_suu_tap: 'Triển lãm Mỹ thuật toàn quốc', kieu: 'song', seed: 3 },
    { id: 'tp02', tieu_de: 'Mặt trời đỏ', loai: 'Sơn mài', linh_vuc: 'my-thuat', nam: 2025, chat_lieu: 'Sơn mài, vỏ trứng', kieu: 'mattroi', kich_thuoc: '90 × 90 cm', bo_suu_tap: 'Bộ sưu tập của Bộ', seed: 11 },
    { id: 'tp03', tieu_de: 'Sương sớm', loai: 'Nhiếp ảnh', linh_vuc: 'nhiep-anh', nam: 2026, chat_lieu: 'In ảnh kỹ thuật số', kieu: 'nui', kich_thuoc: '60 × 90 cm', bo_suu_tap: 'Ảnh nghệ thuật Việt Nam 2026', seed: 7 },
    { id: 'tp04', tieu_de: 'Vòng đồng', loai: 'Điêu khắc', linh_vuc: 'my-thuat', nam: 2025, chat_lieu: 'Đồng đúc', kieu: 'vong', kich_thuoc: 'Cao 180 cm', bo_suu_tap: 'Trại sáng tác điêu khắc', seed: 5 },
    { id: 'tp05', tieu_de: 'Phố cũ', loai: 'Nhiếp ảnh', linh_vuc: 'nhiep-anh', nam: 2026, chat_lieu: 'Ảnh đen trắng', kieu: 'pho', kich_thuoc: '50 × 70 cm', bo_suu_tap: 'Ảnh nghệ thuật Việt Nam 2026', seed: 21 },
    { id: 'tp06', tieu_de: 'Hoa văn mới', loai: 'Mỹ thuật ứng dụng', linh_vuc: 'trien-lam', nam: 2026, chat_lieu: 'Thiết kế đồ họa', kieu: 'luoi', kich_thuoc: 'Bộ 12 mẫu', bo_suu_tap: 'Mỹ thuật ứng dụng toàn quốc lần thứ 6', seed: 9 },
    { id: 'tp07', tieu_de: 'Gió lụa', loai: 'Lụa', linh_vuc: 'my-thuat', nam: 2024, chat_lieu: 'Màu nước trên lụa', kieu: 'lua', kich_thuoc: '70 × 100 cm', bo_suu_tap: 'Bộ sưu tập của Bộ', seed: 13 },
    { id: 'tp08', tieu_de: 'Không gian mở', loai: 'Triển lãm', linh_vuc: 'trien-lam', nam: 2026, chat_lieu: 'Sắp đặt', kieu: 'cot', kich_thuoc: 'Kích thước biến đổi', bo_suu_tap: 'Triển lãm trực tuyến', seed: 17 },
    { id: 'tp09', tieu_de: 'Đêm hội', loai: 'Đồ họa', linh_vuc: 'my-thuat', nam: 2025, chat_lieu: 'Khắc gỗ', kieu: 'dem', kich_thuoc: '40 × 60 cm', bo_suu_tap: 'Triển lãm Mỹ thuật toàn quốc', seed: 29 }
  ],
  poi: [
    { t: 'coquan', n: 'Cục Mỹ thuật, Nhiếp ảnh và Triển lãm', a: '38 Cao Bá Quát, Ba Đình, Hà Nội', ll: [21.0318, 105.8392], d: 'Trụ sở cơ quan' },
    { t: 'trienlam', n: 'Bảo tàng Mỹ thuật Việt Nam', a: '66 Nguyễn Thái Học, Hà Nội', ll: [21.0307, 105.8368], d: 'Không gian trưng bày thường xuyên' },
    { t: 'trienlam', n: 'Trung tâm Triển lãm Văn hóa Nghệ thuật Việt Nam', a: '2 Hoa Lư, Hà Nội', ll: [21.0136, 105.8478], d: 'Địa điểm triển lãm quốc gia' },
    { t: 'tuongdai', n: 'Tượng đài Lý Thái Tổ', a: 'Hồ Hoàn Kiếm, Hà Nội', ll: [21.0285, 105.8540], d: 'Công trình tượng đài' },
    { t: 'tranh', n: 'Con đường gốm sứ ven sông Hồng', a: 'Hà Nội', ll: [21.0420, 105.8580], d: 'Tranh hoành tráng' },
    { t: 'tuongdai', n: 'Tượng đài Chiến thắng Điện Biên Phủ', a: 'Đồi D1, Điện Biên', ll: [21.3870, 103.0220], d: 'Công trình tượng đài' },
    { t: 'tuongdai', n: 'Tượng đài Mẹ Việt Nam Anh hùng', a: 'Tam Kỳ, Đà Nẵng', ll: [15.5000, 108.4890], d: 'Công trình tượng đài' },
    { t: 'trienlam', n: 'Bảo tàng Mỹ thuật TP. Hồ Chí Minh', a: '97A Phó Đức Chính, TP. Hồ Chí Minh', ll: [10.7698, 106.6990], d: 'Không gian trưng bày' },
    { t: 'tuongdai', n: 'Tượng đài Chủ tịch Hồ Chí Minh', a: 'Phố đi bộ Nguyễn Huệ, TP. Hồ Chí Minh', ll: [10.7762, 106.7008], d: 'Công trình tượng đài' },
    { t: 'sukien', n: 'Ví dụ: Triển lãm Mỹ thuật ứng dụng toàn quốc lần thứ 6', a: '[Địa điểm cần xác nhận]', ll: [21.0140, 105.8490], d: 'Sự kiện có giấy phép' }
  ]
};
