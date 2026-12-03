# WEBSITE-009 — Review toàn nhánh (Bước C1)

> Reviewer: `change-reviewer` (độc lập, chỉ đọc), 2026-12-03. Phạm vi `7b3d3c9..7959a98` (21 commit, S0 + S1 + tài liệu).
> Sau review: một đợt sửa `be55ca4` + re-review có giới hạn (mọi mục ADDRESSED, không lỗi mới). Xem mục cuối.

## Kết luận

**Code không có lỗi chặn.** Có 1 Critical về tài liệu, đã sửa trước Gate 2.

- Không chạm tenant isolation. Thay đổi BE duy nhất là thêm ca test ở `PropsSchemaEquivalenceTests.cs`, không chạm `backend/src`.
- Không chạm OpenAPI.
- Registry additive-only. S1 không chạm `registry/`, `registry.lock.json`, `config/`, `meta/`, `backend/`.
- Component isomorphic: lint `no-restricted-globals` phủ `packages/builder-components/src/**`; Faq có test chặn state/handler.
- Mọi richText đi qua `sanitizeRichText` đúng profile của manifest.
- Testimonials không đọc `Review`, không có số sao.
- `scripts/gen-registry.ts` (S1 thêm `itemLabel`/`minItems`/`maxItems` vào property panel) không có rủi ro với BE hay lock: BE chỉ link các file `*.json`, lock không chụp property panel.

## Critical

**C1. `DesignIdeal/07-component-manifest-schema.md` lệch code mà dòng STATUS chưa cập nhật.** §4.2 `VariantDef` thiếu
`description` (bắt buộc, #122); bảng kind ghi `icon` là `string` (thực tế enum từ `config/icon-set.json`, #123); §12
thiếu `variantDescriptions`. → **Đã sửa:** banner `07` thêm WEBSITE-009 vào Tasks, Changelog và Stale; `00-INDEX` §2 sinh lại.

## Warning

| # | Phát hiện | Xử lý |
|---|---|---|
| W1 | Tài liệu ghi "Gate 2 đóng" trước khi chạy review §11 | Người nói "ok. duyệt gate 2" ở điểm dừng F9, **trước** review. Giữ ngày duyệt của người. Ghi rõ thứ tự này ở changelog; review không đổi kết luận đó, vì không có lỗi code chặn và mọi phát hiện đã sửa hoặc đã ghi theo dõi |
| W2 | `manifest-schema.test.ts` "rejects two variants with the same key" xanh mà không kiểm gì: variant B thiếu `description` nên Zod fail trước khi tới bước kiểm trùng key | **Đã sửa** `be55ca4`: helper `expectOnlyIssue` bắt đúng một issue, đúng path và message; áp cho cả 7 test phủ định |
| W3 | DECISIONS #122 nêu `manifest-schema.test.ts` là "test giữ" nhưng file đó không có ca `description` | **Đã sửa:** thêm ca thiếu/rỗng ⇒ fail đúng path; DECISIONS ghi rõ |
| W4 | Vế "renderer chỉ import icon trong bộ" của #123 không có gì chặn | **Đã sửa:** lint `no-restricted-imports` cấm `lucide-react` ở builder-components/builder-renderer, chỉ trừ `src/shared/icon.tsx`. Đã thử import vi phạm ⇒ lint fail |
| W5 | Việc theo dõi trỏ "00-INDEX §4 dòng WEBSITE-009" nhưng dòng chưa có | **Đã thêm** dòng §4 |
| W6 | Dòng WEBSITE-007 ở 00-INDEX §4 còn mục #3 (ServiceGrid `source`) đã đóng ở CATALOG-001 | **Đã sửa** 00-INDEX §4 và `WEBSITE-007/changelog.md` #3 |
| W7 | F9 tick "chỉ bằng kéo-thả" nhưng trang được ghi thẳng vào `page_draft` | **Ghi lệch** ở changelog S1 (ai chốt = người, vì người yêu cầu seed qua DB). Phần "khối vừa thả thấy/chọn/xoá được" có test portal F6 phủ |
| W8 | Comment "Stub ở src/…, render thật ở S1" còn trong 7 manifest | **Đã sửa sau khi người cho phép (2026-12-03):** chỉ đổi comment thành "Render ở src/…"; `registry:lock` không đổi nội dung, `check-additive` OK |

## Suggestion

| # | Gợi ý | Xử lý |
|---|---|---|
| S1 | Steps, Faq, Stats, Testimonials: khi còn 0 item, editor ẩn heading đã gõ | **Đã sửa** `be55ca4`, giống cách FeatureGrid |
| S2 | Field bị ẩn theo `usesProps` mà đang có lỗi 422 thì không sửa được | **Đã sửa:** field có `invalidPath` trỏ vào thì vẫn hiện. Lỗi publish không truyền path xuống Inspector, nên chưa phủ ca publish (theo dõi) |
| S3 | Đổi thứ tự item có richText, sau đó undo trong Lexical | **Đã sửa lỗi thật:** undo sau khi đổi thứ tự ghi đè nội dung item cũ vào item mới. `SyncValuePlugin` xoá lịch sử undo của editor sau khi nạp giá trị từ ngoài. Đánh đổi: Ctrl+Z trong ô không lùi qua thay đổi từ ngoài. Có test |
| S4 | Hero eyebrow toàn khoảng trắng vẫn ra `<p>` rỗng | **Đã sửa** |
| S5 | `PropDefLike` tự viết tay | Theo dõi |
| S6 | F8 menu không có snapshot nào phủ | Theo dõi |
| S7 | Chữ cái đầu avatar sai với tên dạng NFD | **Đã sửa** (`normalize('NFC')`) |

## Triage các Minor đã hoãn

| Mục | Quyết định | Lý do |
|---|---|---|
| Test icon dời từ R2 sang R3 | Bỏ | Đã ghi ở "Lệch" S0 #1; test có thật ở R3 |
| Hook test `data-*` lọt vào HTML site | Bỏ | Vô hại; xoá tốn công sửa test hơn lợi ích |
| Link item/nút trỏ trang đã xoá ra `href="#"` (FeatureGrid, Hero, CtaBand; ServiceCard bỏ link) | Theo dõi | B3: thống nhất một cách |
| FeatureGrid 0 item ẩn heading | Đóng | Sửa ở F6; 4 khối còn lại sửa ở S1 |
| FeatureGrid02 không có gợi ý khi item thiếu ảnh | Theo dõi | Gộp với `usesProps` lồng |
| CtaBand chỉ `cta2` ⇒ nút viền | Đóng | Sửa ở F4 |
| Steps số bước `aria-hidden` | Đóng | Sửa ở F3 |
| Comment "Stub" trong 7 manifest | Đóng | W8, người cho phép sửa |
| Avatar lấy ký tự đầu ("Chị Hoa" ⇒ "C") | Theo dõi | B4; phần NFC đã sửa |
| figcaption Testimonials02 căn trái | Bỏ | Thẩm mỹ, người đã xem ở F9 |
| `<b>` ⇒ `<strong>` ở F4 | Bỏ | Profile là contract |
| Hero eyebrow khoảng trắng | Đóng | S4 |
| FeatureGrid02 vẫn hiện IconPicker (01 vẫn hiện ô ảnh) | Theo dõi | Cần `usesProps` lồng (đổi Registry); B7 |
| Lỗi trên prop bị ẩn | Đóng phần autosave | S2; phần publish theo dõi |
| Đổi thứ tự richText chưa có test | Đóng | S3 |
| IconPicker không có roving tabindex | Theo dõi | Đợt a11y |
| Gợi ý "tối đa" nằm trong `title` của nút đang tắt | Theo dõi | Đợt a11y |
| So path: `isFieldInvalid` dùng `===`, `invalidPathsUnder` dùng `String()` | Theo dõi | Chưa gây lỗi |
| Test `:empty` của CanvasNode chỉ kiểm class | Theo dõi | Thêm ca component trả `null` |
| `hasVisibleText` bỏ sót ký tự độ rộng 0 | Bỏ | Ca hiếm |
| FeatureGrid có hai nhánh `EmptyBlockHint` | Bỏ | Chỉ là kiểu code |
| "Khối n" không hiện trên canvas | Theo dõi | B6 |
| `publish-error-target.ts` thiếu unit test cho list/group | Theo dõi | |
| `PropDefLike` tự viết | Theo dõi | S5 |
| reduced-motion và icon ☰/✕ ở F8 | Bỏ | Đã sửa ở `9945a81` |
| `aria-label` nút menu mobile cố định | Theo dõi | Đợt a11y |
| Re-review đợt sửa: chưa có test "gõ, giá trị dội lại, Ctrl+Z vẫn chạy" | Theo dõi | Đọc code thấy an toàn: dội lại thì return sớm, không xoá history |
| Re-review đợt sửa: `intro` chỉ có markup rỗng (`<p></p>`) ⇒ editor hiện khung rỗng kèm gợi ý | Bỏ | Chỉ ảnh hưởng hiển thị trong editor |

## Ma sát quy trình

1. **Plan tự mâu thuẫn ở F5.**
   - Vấn đề: test "đổi variant FeatureGrid 01→02 ẩn ô icon" trái với R5/G5 (chỉ lọc cấp đầu, `icon` nằm trong item). Lúc lập plan không ai đối chiếu từng test ở §10 với §7/§12.
   - Đề xuất:
     - Checklist plan-review thêm bước: mỗi test ở F* phải nhất quán với R*/G* mà nó viện dẫn.
     - Ghi rõ tầng của từng prop (cấp đầu hay trong item).
2. **Script `task-brief` của superpowers không đọc được heading `### R1:` / `### F5:`.**
   - Vấn đề: script đòi chữ "Task", nên controller phải tự trích brief bằng script riêng.
   - Đề xuất: plan-task viết heading `### Task F1: …`, hoặc repo có script trích brief của riêng mình.
3. **F7 viết test sau code.**
   - Vấn đề: RED chỉ được chứng minh bằng cách stash code; ca "path mồ côi" chỉ có tác dụng bảo vệ.
   - Đề xuất: lời giao bắt dán output FAIL trước khi viết code; reviewer từ chối khi thiếu.
4. **Seed F9 trên Windows.**
   - Vấn đề:
     - `psql -v` và heredoc làm hỏng tiếng Việt (argv bị đổi codepage), phải chuyển sang `psql -f`.
     - Ghi thẳng DB bỏ qua cả validate lẫn sanitize của BE (W7).
   - Đề xuất: script seed qua API thật (`PUT draft`) từ file JSON UTF-8, đặt trong `tools/`.
5. **Ghi "Gate 2 đóng" trước review** (W1).
   - Vấn đề: người duyệt ở điểm dừng F9, agent ghi ngay vào 4 tài liệu trước bước review §11.
   - Đề xuất: `check:docs` chặn chữ "Gate 2 đóng" của một task chưa có `review.md`; hoặc agent hỏi lại khi người duyệt sớm hơn thứ tự §11.
6. **`check:docs` không bắt tài liệu thiết kế lệch code** (C1).
   - Đề xuất: bảng "đường dẫn code ⇒ file DesignIdeal" (vd. `packages/builder-components/meta/**` ⇒ `07`). Diff chạm đường dẫn mà banner không có task ID ⇒ cảnh báo.
7. **Đổi field thành bắt buộc làm test phủ định vô hiệu** (W2).
   - Đề xuất: quy tắc test là `safeParse(...).success === false` phải assert đúng path/message, không chỉ `false`.
8. **Cổng Registry đóng băng cả comment** (W8).
   - Vấn đề: comment sai phải sống qua S1, và lần giao sửa nó bị bộ phân loại auto-mode chặn.
   - Đề xuất: quy ước rõ rằng sửa chỉ-comment trong manifest sau cổng được phép khi `registry:lock` báo không đổi và `check-additive` OK, kèm một dòng changelog.
9. **Điểm dừng F9 hỏi người 4 câu nhưng không được trả lời riêng** (B7).
   - Vấn đề: không có trả lời nên thành mặc định "giữ như hiện tại".
   - Đề xuất: điểm dừng có câu hỏi thì ghi câu hỏi vào `00-INDEX` §4 ngay lúc hỏi.

## Xử lý sau review (controller)

- **Đợt sửa code `be55ca4`:** W2, W3 (phần test), W4, S1, S2, S3 (kèm sửa lỗi undo Lexical), S4, S7.
  - Re-review có giới hạn: 8/8 ADDRESSED, không lỗi Critical/Important mới.
  - `pnpm test` toàn repo 10/10 xanh: builder-components 876 (2 skip có sẵn), portal 466, renderer 46.
- **Tài liệu:** C1 (banner `07`), W3 (DECISIONS), W5 (00-INDEX §4), W6 (WEBSITE-007 #3), W7 (lệch F9 ở changelog), banner #123 thêm lint.
- **W8:** người cho phép sửa comment manifest; đã sửa, lock không đổi.
