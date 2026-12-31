# WEBSITE-015 — Thư viện nền và hình minh hoạ dùng chung

> **ĐANG LẬP — chưa chốt.** Khung chờ người duyệt; chi tiết từng task viết sau khi khung được chốt.
>
> **Lane C.** Chạm Component Registry (khung chung của mọi khối, một loại prop mới), BE (phục vụ file) và Portal.
> Cổng: duyệt bộ ảnh + Registry (S0) → Gate 1 → Gate 2. Tuần tự S0 → S1 → S2.

**Mục tiêu:** đội vsite và chủ shop chọn được nền và hình minh hoạ có sẵn khi dựng website, không cần tự đi tìm ảnh. Thư
viện do vsite quản lý: chỉ chọn, không sửa, không xoá.
**Nhu cầu dữ liệu:** [`data-needs.md`](data-needs.md) · **Quyết định liên quan:** #21, #43, #53, #63, #71, #77, #123, #124, #129, #132

## 1. Yêu cầu

- **Người dùng:** đội vsite và chủ shop, dùng chung một màn hình chọn trong Inspector (người chốt 2026-12-29).
- **Phạm vi:** cả nền và icon màu (người chốt 2026-12-29).
- **Bản quyền:** người xác nhận có quyền dùng bộ ảnh (2026-12-29). Catalog vẫn ghi `source` cho từng ảnh.
- **Xong nghĩa là:**
  - Chọn nền cho một khối trong editor, lưu, publish; website hiện đúng nền, chữ vẫn đọc được.
  - Thêm khối điểm nổi bật dùng hình minh hoạ màu từ thư viện.
  - Không có đường nào để shop sửa, xoá ảnh thư viện; chọn ảnh không tốn dung lượng của shop.
- **Không làm:** màn quản trị để upload ảnh vào thư viện (thêm ảnh = PR) · nền cho cả trang (chỉ theo khối) · đổi màu
  hình minh hoạ theo theme · thay bộ icon lucide #123 · chép ảnh thư viện vào thư viện riêng của shop · Hero và ảnh dải CTA
  chọn từ thư viện này (hai chỗ đó đã có ô ảnh riêng).

## 2. Hiện trạng (khảo sát 2026-12-29)

Ảnh gốc `apps/image_template/` (chưa commit): 1.137 file, 43 MB.

| Khả năng | Trạng thái | Ở đâu | Ghi chú |
|---|---|---|---|
| Danh sách đóng trong config, BE từ chối giá trị lạ | ✅ | `config/icon-set.json`; `packages/builder-components/scripts/gen-registry.ts:280`, `:360` | Mẫu để làm theo (#123): sinh enum cho cả FE lẫn BE |
| Lưới chọn trong Inspector | ✅ | `packages/builder-components/src/inspector/IconPicker.tsx:12` | Có lọc theo tên, nút bỏ chọn |
| Khung chung của mọi khối | 🟡 | `packages/builder-components/meta/shell-props.ts:14` | 3 prop: màu nền, khoảng cách, bề rộng. Chưa có ảnh nền |
| Lớp nền phía sau nội dung khối | ✅ | `packages/builder-components/src/primitives/block-shell.tsx` (`media`, `overlay`) | Hiện chỉ Hero01 dùng |
| Chữ tự đổi màu theo nền | ✅ | `packages/theme-engine/src/css-vars.ts:208` | Theo key màu nền, không theo ảnh |
| Nền lặp | ❌ | — | |
| Ô hình minh hoạ trong FeatureGrid | ❌ | `packages/builder-components/registry/feature-grid.manifest.ts:84` | Có `icon` (lucide) và `image` (ảnh của shop) |
| Phục vụ ảnh không thuộc shop nào | ❌ | `backend/src/Vsite.Application/Common/Imaging/ImagePaths.cs:66` | Key bắt buộc bắt đầu bằng `shops/` |
| Script đổi ảnh sang WebP | ✅ | `apps/lab/scripts/import-images.mjs` | Dùng `sharp`; cắt theo tỉ lệ nên không dùng thẳng cho nền lặp |

### Phát hiện khi khảo sát

1. `MediaAsset` luôn thuộc một shop, và validator khi lưu draft đòi ảnh cùng shop
   (`backend/src/Vsite.Infrastructure/Media/MediaReferenceValidator.cs`). Đưa ảnh chung vào bảng này phải đục ngoại lệ
   tenant (#21), nên plan không đi hướng đó.
2. Tập loại prop đang đóng ở 12 (`packages/builder-components/meta/prop-kinds.ts`, #63). Thêm loại thứ 13 cần người duyệt.
3. #124 nói mọi khối có cùng 3 prop khung và `packages/builder-components/meta/shell-props.test.ts:18` giữ đúng số 3. Thêm
   ảnh nền phải sửa #124 và test này có chủ đích.
4. Hero01 đã dùng lớp nền cho ảnh của shop, nên không nhận thêm ảnh nền thư viện.

## 3. Flow

### Flow 1: Chọn nền cho một khối

1. Chọn khối, mở nhóm "Khung" trong Inspector — ✅
2. Bấm "Ảnh nền", lọc theo nhóm (sáng / tối / hoạ tiết), chọn một ô — ❌
3. Chọn độ phủ màu: Nhẹ / Vừa / Đậm, mặc định Vừa — ❌
4. Khối hiện ảnh; phủ kín hay lặp do catalog quyết định, người dùng không phải biết — ❌
5. Lưu: BE từ chối mã lạ bằng schema sinh sẵn — 🟡 cơ chế có, cần loại prop mới
6. Site tải ảnh từ `/media/library/…` — ❌

Nhánh lỗi: mã lạ hoặc file thiếu ⇒ khối về nền màu, không vỡ trang. Ảnh đã ẩn ⇒ site cũ vẫn hiện, editor vẫn lưu được,
lưới chọn không hiện cho lượt chọn mới.

### Flow 2: Thẻ điểm nổi bật có hình minh hoạ

1. Thêm khối "Lưới điểm nổi bật", chọn kiểu mới "Thẻ có hình minh hoạ" (`FeatureGrid04`) — ❌
2. Ở mỗi thẻ, chọn hình trong lưới theo nhóm — ❌
3. Thẻ chưa chọn hình ⇒ chỉ có chữ, như FeatureGrid02 — ❌

### Flow 3: vsite thêm ảnh vào thư viện

1. Thêm dòng vào catalog (mã, nhãn tiếng Việt, nhóm, nguồn), chạy script nhập — ❌
2. Script đổi WebP, ghi kích thước + sha256; test chặn file quá nặng, trùng mã, đổi nội dung mã đã phát hành — ❌
3. Mở PR, người duyệt bằng mắt — ✅ quy trình sẵn có

## 4. Quyết định

`ĐX-n` là đề xuất, chỉ được cấp số `#N` trong `DECISIONS.md` sau khi người chốt.

| # | Đề xuất | Trạng thái |
|---|---|---|
| ĐX-1 | **Thư viện chung là catalog tĩnh** `config/asset-library.json` + WebP trong repo, không phải record `MediaAsset`. Tree chỉ lưu mã ảnh. Mã đã phát hành: không xoá, không đổi nội dung, chỉ được ẩn (`hidden`) | chờ người |
| ĐX-2 | **Loại prop thứ 13 `asset`** với `collection: background \| illustration`, sinh enum đóng như #123 | chờ người |
| ĐX-3 | **Sửa #124:** khung chung thêm `backgroundAsset` và `backgroundVeil` (`light\|medium\|strong`). Lớp phủ lấy màu của `background` (trống = màu nền trang), nên chữ vẫn theo #129. Trừ Hero01 | chờ người |
| — | Phạm vi, người dùng, bản quyền (§1) | người (2026-12-29) |

**Vì sao phủ bằng màu theme:** ảnh trong bộ có cả rất tối lẫn rất rực. Phủ màu theme kéo ảnh về gần màu nền mà chữ đã được
tính để đọc rõ, và ảnh nào cũng hợp tông website.

## 5. Khung session và task

| Task | Việc |
|---|---|
| **S0 — Bộ ảnh + Registry** | *Người duyệt trước khi sang S1* |
| T1 | Lọc ảnh: ~20 nền lớn, 20–30 nền lặp, 60–80 hình minh hoạ cùng phong cách. Xuất bảng ảnh cho người duyệt bằng mắt |
| T2 | Catalog + script nhập WebP + test (dung lượng, trùng, sha256, đủ nhãn) |
| T3 | Loại prop `asset`: kiểu, Zod, JSON Schema, lock |
| T4 | Manifest: 2 prop khung + `FeatureGrid04`; `registry-diff.md` |
| **S1 — Backend** | |
| T5 | Phục vụ `GET /media/library/*` chỉ đọc, từ file đi kèm bản build; giữ nguyên các chốt chặn đường dẫn độc |
| T6 | Test BE từ chối mã lạ, nhận mã đã ẩn; xác nhận OpenAPI không đổi |
| **S2 — Frontend** | |
| F1 | `BlockShell` vẽ nền phủ/lặp + lớp phủ; đo tương phản để chốt 3 mức |
| F2 | `FeatureGrid04` |
| F3 | Lưới chọn trong Inspector: lọc nhóm, ảnh tải lười, dùng được bằng bàn phím |
| F4 | Lab: phục vụ ảnh thư viện, fixture, ảnh chụp để duyệt |
| F5 | Chạy thật: chọn → lưu → publish → xem site |

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| Shop không ghi được vào thư viện | Không có endpoint ghi; `ValidateKey` của storage vẫn chỉ nhận `shops/`; test POST/PUT ⇒ 405 | T5 |
| Không nới tenant (#21) | Không đụng `MediaAsset`, `MediaReferenceValidator` | T5, T6 |
| Website cũ không đổi giao diện (#43) | Prop mới đều tuỳ chọn; `check-additive`; test prop trống ⇒ HTML như cũ | T4, F1 |
| Mã đã phát hành không mất, không đổi nội dung | Test so catalog với file lock | T2 |
| Render được ở server (#23) | Test render ở Node | F1, F2 |
| Bundle site không kéo nhãn tiếng Việt và lưới chọn | Tách artifact: render chỉ nhận mã, kiểu, kích thước | T3, F3 |

## 7. Review focus

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | `/media/library/../…`, `%2f`, `\` | 404, không đọc ra ngoài thư mục | T5 |
| R2 | Nền tối trên theme sáng, và ngược lại | Chữ vẫn đạt tương phản AA ở mức phủ mặc định | F1 |
| R3 | Mã lạ trong cây cũ | Bỏ ảnh, giữ nền màu; chuỗi lạ không vào HTML/CSS | F1, F2 |
| R4 | Ảnh bị ẩn sau khi shop đã dùng | Site còn hiện, lưu lại vẫn được | T6, F3 |
| R5 | Khối có nền lồng trong khối có nền | Mỗi khối vẽ lớp của mình, không chồng sai thứ tự | F1 |
| R6 | Nền lặp trên màn hình nét cao | Đúng kích thước gốc theo CSS px, không thấy đường nối | F1 |

## 8. Giả định tôi đã tự đặt

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| A1 | Loại logo App Store, Google Play, Zalo, mạng xã hội và `0_bct_*` khỏi bộ hình minh hoạ | Là nhãn hiệu hoặc dấu xác nhận, không phải hình trang trí | Làm bộ "huy hiệu" riêng, có liên kết đích |
| A2 | WebP commit thẳng vào repo, mỗi file ≤ 250 KB, tổng dự kiến vài MB | Theo mẫu #132; ảnh luôn khớp phiên bản code | Đưa lên object storage, thêm bước seed khi deploy |
| A3 | Ảnh gốc ở lại `apps/image_template/`, có `INDEX.md` mô tả từng ảnh (2026-12-30); T1 lọc ảnh dựa trên index đó | Agent cần đọc được kho ảnh khi làm template, demo | Commit cả 43 MB hay không: **chờ người** |
| A4 | Task ID là 015 | WEBSITE-012 đã dành 013 cho 6 khối mới | Đổi tên thư mục |
| A5 | Nền lặp GIF động chỉ lấy khung đầu hoặc bỏ | Nền động gây khó đọc | — |

## 9. Verification tổng

- `pnpm gen:registry && pnpm build && pnpm test`, `dotnet test` xanh; `pnpm contract:export` không ra khác biệt OpenAPI.
- Bảng ảnh lab ở 3 mức phủ, theme sáng và tối, người duyệt bằng mắt.
- Một website thật đi hết Flow 1 và Flow 2.
