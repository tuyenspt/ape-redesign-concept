# Ý tưởng thiết kế lại cổng thông tin Cục Mỹ thuật, Nhiếp ảnh và Triển lãm

**Bản ý tưởng thiết kế (concept), không phải trang chính thức, không dùng để công bố.**

## Bản hiện tại: v3
Bố cục cổng thông tin cơ quan nhà nước chuẩn mực, mang chất liệu nghệ thuật Việt Nam (sơn mài, trống đồng).

- `index.html` – trang chủ v3: hero tiêu điểm với nền generative "trống đồng + dòng hạt" (Canvas, seed cố định), thanh truy cập nhanh, số liệu đếm, tin tức + cột phải (thông báo có trạng thái theo hạn nộp, văn bản mới, dịch vụ công), dải liên kết, bản đồ số (Leaflet), phòng trưng bày cuộn ngang ghim có lọc + lightbox (bàn phím, vuốt), con trỏ tùy biến, thanh tiến độ cuộn.
- `css/site.css`, `css/fonts.css`, `tokens.css` – giao diện và design token.
- `js/main.js` – toàn bộ tương tác, không phụ thuộc thư viện ngoài Leaflet; `js/data.js` – dữ liệu tác phẩm và bản đồ (minh họa).
- `fonts/` – Be Vietnam Pro, Playfair Display tự host (woff2, subset latin + vietnamese, SIL OFL).
- `vendor/leaflet` – Leaflet 1.9.4 (BSD-2).

Thêm `?static` vào URL để tắt hiệu ứng (chụp ảnh), `?static&lb` để mở sẵn lightbox.

## Bản cũ
- `index-v2-cong-thong-tin.html` – v2, bố cục cổng thông tin cơ bản.
- `index-v1-phong-tranh.html`, `tokens-v1.css` – v1 "Phòng tranh hành chính" (không dùng).

## Chất lượng
- Tôn trọng `prefers-reduced-motion` (khung tĩnh cho generative, tắt pin/marquee/hiện dần).
- Canvas: DPR ≤ 2, dừng khi ra khỏi màn hình hoặc tab ẩn, giảm hạt trên màn hình nhỏ.
- Tương phản WCAG AA cho mọi cặp chữ/nền; vùng chạm ≥ 44px; focus rõ; `lang="vi"`.
- Open Graph, JSON-LD (GovernmentOrganization, ExhibitionEvent); `noindex` vì là bản ý tưởng.
- Bản đồ nạp trễ khi cuộn tới. Khi triển khai: nền bản đồ phải thể hiện đủ Hoàng Sa, Trường Sa.
