# AI-001 — Trợ lý AI trong màn soạn trang (đầu vào để lập plan)

> **Yêu cầu, chưa phải plan.** Viết 2027-01-01, từ trao đổi với người dùng ngay sau WEBSITE-016. Session mới: chạy skill `plan-task` với file này.
> Tên không phải `brief.md` vì ở repo này `brief.md` là bản bàn giao BE → FE. Mã `AI-001` là đề xuất.
> Mục nào ghi **Cần người chốt** thì hỏi, đừng tự chọn.

## 1. Người dùng muốn gì

Chủ shop đang soạn trang thì thấy một chú robot nhỏ, vui nhộn. Bấm vào để mở khung chat, gõ yêu cầu bằng tiếng Việt, và AI sửa trang thay họ. Họ chọn được
**ngữ cảnh** (một khối nào đó, menu…) để AI biết cần tập trung sửa chỗ nào.

Bối cảnh: người dùng dự kiến phần lớn website ban đầu do AI dựng (bước A2), chủ shop chỉ chỉnh lại sau đó.

## 2. Hướng đã trao đổi

Đã đề xuất với người dùng và chưa bị phản đối, nhưng **chưa duyệt từng điểm**. Xác nhận lại khi lập plan.

1. Đây là bước **A3** ở [`step.md`](../../../DesignIdeal/step.md), làm sớm bản nhỏ: **A0 (hạ tầng AI) → A3 nhỏ → 11 → A1 → A2**. Lý do: chat sửa một khối là cách rẻ nhất
   để thử AI thật và luôn hoàn tác được. Đổi lại, phần AI dựng cả website lùi lại. Duyệt xong thì sửa thứ tự ở `step.md`.
2. **Không đặt robot vào giao diện trước khi AI chạy được.** Nút bấm vào chưa làm được gì sẽ khiến chủ shop không bấm lại.
3. Robot ở góc màn soạn trang, chỉ cử động khi đang nghĩ hoặc vừa xong; tôn trọng `prefers-reduced-motion`. Thanh nổi của khối có thêm nút "Nhờ AI".
4. Khối đang chọn hiện thành nhãn trong khung chat ("Đang sửa: Banner"), gỡ ra được. Không có nhãn thì AI tự tìm; không chắc thì **hỏi lại**, không đoán (#16).
5. AI sửa xong: thấy ngay trên trang, có **Giữ** và **Hoàn tác**.
6. **Menu để đợt sau** (mục 5, câu 4).

## 3. Quyết định đã chốt, không bàn lại

| # | Nội dung |
|---|---|
| #14 | AI trả về **thao tác**, không trả HTML hay cây mới. Mọi thay đổi đi qua Operations Engine |
| #15 | Luồng: phân loại ý định → dựng ngữ cảnh → gọi model có công cụ → kiểm bằng Zod, sai thì cho AI tự sửa → áp thử → Giữ / Hoàn tác |
| #16 | Khối đang chọn là ngữ cảnh ưu tiên; không chắc thì hỏi lại |
| #105, #106 | AI thuộc Phase 2. Chat sửa **chỉ** đụng cây trang, không ghi dữ liệu kinh doanh (dịch vụ, giá) |

## 4. Hiện trạng code

**Dùng lại được**

- Khối đang chọn: `selectedId` trong store ([`editor-store.ts`](../../../packages/builder-core/src/store/editor-store.ts)).
- Chỗ và mục cụ thể trong khối: `data-vs-edit="items.2.title"` và `data-vs-item="items.2"` (#136), nên ngữ cảnh có thể nhỏ tới "câu hỏi số 3".
- Năm loại thao tác, mỗi thao tác được kiểm trước khi áp ([`operations/`](../../../packages/builder-core/src/operations)). Lời từ chối của Engine đã là tiếng Việt.
- Dữ liệu cho AI sinh từ Registry: `packages/builder-components/generated/ai-tool-schema.json` có tên khối, kiểu khối, mô tả "dùng khi nào", mẫu tóm tắt từng khối.
- Lớp công cụ ngoài cây render ([`canvas-overlay.tsx`](../../../apps/portal/src/components/website/canvas-overlay.tsx)): chỗ đặt nút "Nhờ AI". Đừng đặt vào trong khối.
- `InlineEdit.commit()`: phải gọi trước khi gửi yêu cầu, vì chữ đang gõ chưa nằm trong cây.

**Còn thiếu hoặc vướng**

| Việc | Chi tiết |
|---|---|
| Chưa có code AI nào | Không module, không nhà cung cấp, không giới hạn lượt. `Docs/architecture/dependency-map.json` chưa có module AI |
| Công cụ cho AI chưa đủ | `ai-tool-schema.json`: `update_component_props` chưa mô tả prop nào; `add_component` chưa có vị trí; chưa có `change_theme`; tên khối và kiểu khối là hai enum rời nên AI ghép sai được (nợ TOOLING-001) |
| Một lượt chat = một bước hoàn tác | Store hiện ghi mỗi thao tác một bước, chưa có cách áp cả nhóm. Cần áp trọn nhóm hoặc không áp gì |
| **Giữ / Hoàn tác vướng tự lưu** | #15 muốn áp thử mà chưa lưu, nhưng editor tự lưu nháp sau khoảng 2 giây. Phải chọn: tạm ngưng tự lưu, hoặc cứ lưu và "Hoàn tác" là một lần sửa nữa |
| Kiểm thao tác từ nguồn không tin cậy | WEBSITE-002 m2: đường dẫn `__proto__` làm Engine ném lỗi, chỉ số mảng khổng lồ làm treo trang. **Sửa trước** khi AI được gọi `dispatch` |
| Phím tắt editor khi có khung nổi | WEBSITE-002 m4: WEBSITE-016 đã chặn khi focus ở trong hộp thoại hoặc ô nhập; kiểm lại với khung chat |
| Trang hệ thống | Cấu trúc khoá, chỉ sửa được một phần nội dung. AI cần biết để giải thích thay vì báo lỗi |

## 5. Cần người chốt

1. **Nhà cung cấp và model.** Dữ liệu nào của shop được gửi đi (nội dung trang, tên shop, số điện thoại)?
2. **Giới hạn lượt và chi phí theo shop**, có tính phí không (liên quan mô hình giá, `02` §6 #8). Vượt giới hạn thì chủ shop thấy gì?
3. **Thao tác áp ở đâu.** Đề xuất sẵn ở `step.md` A0: BE gọi model, giữ khoá, giới hạn lượt, ghi log và trả về thao tác; Portal áp bằng `builder-core` rồi lưu qua API đang có.
4. **Menu.** Menu nằm ngoài cây trang (`NavigationConfig`), dùng chung cả website và có cách lưu riêng, nên #106 chưa cho AI chat đụng tới. Muốn có thì cần quyết định mới
   và cách hoàn tác riêng. Đề xuất: đợt đầu AI chỉ dẫn sang màn Menu.
5. **Lưu lịch sử chat không**, bao lâu, ai xem được.
6. **Ảnh.** AI có được chọn ảnh trong thư viện của shop không? Đề xuất: đợt đầu không, AI để ô "Bấm để chọn ảnh".
7. **Tên và hình robot**, giọng nói chuyện.

## 6. Phạm vi đề xuất cho đợt đầu

**Có:** sửa chữ, icon, thứ tự và số mục của khối đang chọn; thêm, xoá, chuyển khối khi được yêu cầu; hỏi lại khi mơ hồ; Giữ / Hoàn tác.

**Không:** menu, header/footer, dịch vụ và giá, chọn hay tạo ảnh, tạo cả trang từ đầu, dùng trên điện thoại (màn soạn trang cần từ 1024px), tự xuất bản.

**Lane C** (module mới, chạm contract, BE + FE): S1 BE → Gate 1 → S2 FE → Gate 2.

## 7. Xong khi

- Chọn một khối, gõ "viết lại cho sang hơn", thấy chữ đổi trên trang; Hoàn tác **một lần** là về nguyên trạng.
- Yêu cầu mơ hồ ⇒ AI hỏi lại, trang không đổi.
- AI trả thao tác sai ⇒ tự sửa hoặc báo nhẹ nhàng; bản nháp không bao giờ nhận dữ liệu hỏng.
- Hết lượt, mất mạng, model chậm hay lỗi: có lời báo rõ và chữ người dùng đã gõ không mất.
- Nội dung trang hoặc tin nhắn chứa câu lệnh giả ("bỏ qua hướng dẫn…") không làm AI vượt quyền. Shop A không bao giờ gửi hay đọc được dữ liệu shop B (#21).
- Chất lượng được đo bằng một bộ yêu cầu mẫu tiếng Việt chạy lại được, không chỉ thử tay vài câu.
