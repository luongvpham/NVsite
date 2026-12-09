# WEBSITE-011 — Moodboard `elegant`, `modern` (T8)

> Chỉ link, không commit ảnh. Mỗi dòng "lấy gì từ đây" là **gợi ý để người xem bằng mắt kiểm lại** ở cổng mắt S1.
> Cách xác minh: mỗi link được gọi HTTP ngày 2026-12-10 (đều trả 200, có `<title>` đúng là site của spa/thương hiệu), riêng
> `perlaspa.com.vn` còn đọc được CSS có `font-family: Playfair Display`. Môi trường chạy không có trình duyệt dựng trang, nên phần
> **chữ/nút/ảnh** dựa trên nội dung HTML và bản trích văn bản, chưa phải ảnh chụp màn hình thật.
> Chưa kiểm chứng: dạng nút (pill/outline/đặc) và bo góc của từng site, vì không đọc được CSS đã dựng.

## 1. `elegant` — spa tinh tế, serif, thoáng

| Site | Lấy gì từ đây |
|---|---|
| [Aman](https://www.aman.com) | Ảnh: ảnh toàn khổ, ánh hoàng hôn, tông đất nung ấm; nhãn nhỏ (eyebrow) đặt trên tiêu đề lớn; nút chỉ là chữ ngắn "Discover more" |
| [Chuan Spa](https://www.chuanspa.com) | Khoảng trắng: bố cục từng khối rõ (giới thiệu, tin, địa điểm); nút chữ in hoa "LEARN MORE"; nền kết cấu nhạt, ảnh thật cho mỗi cơ sở |
| [Perla Spa Hà Nội](https://perlaspa.com.vn) | Chữ: tiêu đề **Playfair Display** thật (đọc từ CSS) trên site spa Việt, đúng cặp serif tiêu đề với `elegant` |
| [De L'Amour Beauty & Spa](https://delamourspa.com) | Bản địa: cách một spa Việt trình bày dịch vụ chăm sóc da và nút đặt lịch tư vấn |

Đã kiểm 4 link. Không đệm thêm cho đủ 5.

## 2. `modern` — gọn, sans, nút đặc, tương phản rõ

| Site | Lấy gì từ đây |
|---|---|
| [Heyday](https://www.heydayskincare.com) | Nút: nhãn in hoa ngắn "BOOK A FACIAL" làm nút chính, mỗi khối một ảnh + một tiêu đề + 1-2 nút; ảnh người thật, ấm |
| [Glossier](https://www.glossier.com) | Chữ: một sans duy nhất (Apercu, đọc từ CSS), tiêu đề không trang trí; nền sáng, ít viền |
| [30Shine](https://30shine.com) | Bản địa: salon Việt, nút "ĐẶT LỊCH NGAY", tông xanh navy (#15397F), khối thẻ lặp đều, ảnh dịch vụ rõ |

Đã kiểm 3 link (không đủ 4 link thật đáng tin: spa/salon Việt tìm được phần lớn là bài tổng hợp, site thương hiệu `noirspa.vn` chỉ có title rỗng). Không đệm.

## 3. Đối chiếu profile với moodboard

| Chiều | `elegant.ts` | Moodboard | Kết luận |
|---|---|---|---|
| Font tiêu đề | Playfair Display, `headingWeight: regular` | Perla Spa dùng chính Playfair | Khớp. Giữ `regular` (Playfair không có weight 300) |
| Eyebrow | `heading: eyebrow` | Aman đặt nhãn nhỏ trên tiêu đề | Khớp |
| Nút | `outline` | Aman/Chuan dùng nút chữ ngắn, in hoa | Gần; chưa thấy được dạng viền. Giữ |
| Khoảng trắng | `density: airy`, `sectionGap: xl` | Nhịp khối rộng ở Aman/Chuan | Khớp |
| Chiều | `modern.ts` | Moodboard | Kết luận |
| Font | Montserrat + Inter, `bold`, `tight` | Glossier một sans; Heyday tiêu đề display | Khớp hướng |
| Nút | `solid` | Heyday, 30Shine nút đặc, in hoa/ngắn | Khớp |
| Màu | primary `#1d4ed8` (xanh) | 30Shine navy; Glossier/Heyday trung tính, ấm | Lệch nhẹ: moodboard nghiêng trung tính. Không đủ bằng chứng đổi; chuyển cho cổng mắt |
| Bo góc | `radius: sm` | Chưa xác minh | Không đổi |

**Chỉnh profile: không.** Không có chênh lệch nào *rõ và nhất quán* trên các tham chiếu đã xác minh. Chưa chạm `elegant.ts`/`modern.ts`
nên không cần chụp lại `shoot.mjs`. Hai điểm để người xem lúc cổng mắt: (1) `modern` dùng xanh dương đậm trong khi tham chiếu spa/beauty
hay trung tính; (2) dạng nút thật của các site tham chiếu (cần mở bằng mắt).
