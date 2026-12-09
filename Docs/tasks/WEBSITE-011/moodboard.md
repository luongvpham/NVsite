# WEBSITE-011 — Moodboard `elegant`, `modern` (T8)

> Chỉ link, không commit ảnh. Mỗi dòng "lấy gì từ đây" là **gợi ý để người xem bằng mắt kiểm lại** ở cổng mắt S1.
> Mức kiểm chứng (ngày 2026-12-10), chỉ gồm hai việc:
> 1. Mỗi link gọi HTTP đều trả 200 và `<title>` đúng là site của spa/thương hiệu.
> 2. Hai tên font đọc được từ `font-family` trong HTML trang chủ: `perlaspa.com.vn` (Playfair Display) và `glossier.com` (Apercu).
>
> Mọi điều khác (bố cục, nút, bo góc, ảnh, màu) lấy từ bản trích văn bản của trang (nhãn nút, alt ảnh, tên khối), **chưa thấy dựng ra**
> và **chưa so với ảnh thật**: môi trường chạy không có trình duyệt. Chỗ nào ghi "theo HTML" là suy từ trích văn bản.

## 1. `elegant` — spa tinh tế, serif, thoáng

| Site | Lấy gì từ đây |
|---|---|
| [Aman](https://www.aman.com) | Theo HTML: nhãn nhỏ (eyebrow) đặt trên tiêu đề lớn; nút là chữ ngắn "Discover more"; ảnh nhiều tỉ lệ (ngang/dọc/vuông). Chưa xem ảnh thật nên chưa kết luận về tông ảnh |
| [Chuan Spa](https://www.chuanspa.com) | Theo HTML: bố cục chia khối (giới thiệu, tin, địa điểm); nút chữ in hoa "LEARN MORE"; mỗi cơ sở một ảnh thật |
| [Perla Spa Hà Nội](https://perlaspa.com.vn) | Chữ: CSS khai báo **Playfair Display** (đã đọc) trên site spa Việt, cùng cặp serif tiêu đề với `elegant` |
| [De L'Amour Beauty & Spa](https://delamourspa.com) | Bản địa: spa Việt (`<title>` chỉ cho thấy tên thương hiệu). Dịch vụ và cách trình bày chưa kiểm chứng |

Đã kiểm 4 link. Không đệm thêm cho đủ 5.

## 2. `modern` — gọn, sans, nút đặc, tương phản rõ

| Site | Lấy gì từ đây |
|---|---|
| [Heyday](https://www.heydayskincare.com) | Theo HTML: nút là nhãn in hoa ngắn "BOOK A FACIAL"; mỗi khối một ảnh + một tiêu đề + 1-2 nút. Dạng nút (đặc/viền) và kiểu tiêu đề chưa kiểm chứng |
| [Glossier](https://www.glossier.com) | **Chỉ tham chiếu chữ** (là cosmetics e-commerce, không phải spa): CSS khai báo một sans, Apercu (đã đọc) |
| [30Shine](https://30shine.com) | Bản địa: salon Việt; theo HTML: nút "ĐẶT LỊCH NGAY", khối thẻ lặp đều. Màu navy `#15397F` thấy trong bản trích HTML, chưa kiểm là màu nút/chủ đạo |

Đã kiểm 3 link, không đệm. Lý do không đủ: tìm bằng web search với từ khoá chung, kết quả spa/salon Việt phần lớn là bài tổng hợp
hoặc trang đặt lịch bên thứ ba; site thương hiệu `noirspa.vn` có `<title>` rỗng nên bỏ.

## 3. Đối chiếu profile với moodboard

| Chiều | `elegant.ts` | Moodboard | Kết luận |
|---|---|---|---|
| Font tiêu đề | Playfair Display, `headingWeight: regular` | Perla Spa khai báo Playfair | Khớp. Giữ `regular` (Playfair không có weight 300) |
| Eyebrow | `heading: eyebrow` | Aman theo HTML có nhãn nhỏ trên tiêu đề | Chưa kiểm chứng — cần mắt người xem |
| Nút | `outline` | Aman/Chuan: nhãn chữ ngắn; dạng viền chưa thấy | Chưa kiểm chứng, cần mắt người xem |
| Khoảng trắng | `density: airy`, `sectionGap: xl` | Chưa đo | Chưa kiểm chứng, cần mắt người xem |

| Chiều | `modern.ts` | Moodboard | Kết luận |
|---|---|---|---|
| Font | Montserrat + Inter, `bold`, `tight` | Glossier một sans (chỉ tham chiếu chữ) | Cùng hướng một sans; kiểu tiêu đề các site khác chưa kiểm chứng |
| Nút | `solid` | Heyday, 30Shine: nhãn ngắn; dạng nút chưa thấy | Chưa kiểm chứng, cần mắt người xem |
| Màu | primary `#1d4ed8` (xanh) | 30Shine có navy trong HTML; Glossier/Heyday chưa xem màu | Chưa đủ bằng chứng; cần mắt người xem |
| Bo góc | `radius: sm` | Chưa xác minh | Không đổi |

**Chỉnh profile: không.** Không có chênh lệch nào *rõ và nhất quán* trên các tham chiếu đã xác minh. Chưa chạm `elegant.ts`/`modern.ts`
nên không cần chụp lại `shoot.mjs`. Việc dành cho người xem ở cổng mắt: mở các site trên và xác nhận dạng nút, bo góc, khoảng trắng,
tông ảnh, màu chủ đạo của `modern`.
