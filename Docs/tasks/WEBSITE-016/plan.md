# WEBSITE-016 — Khung Portal mới và sửa trực tiếp trên trang đang dựng

> **Đã chốt 2026-12-31 — S1 đạt cổng mắt; S2, S3 xong code, chờ người xem** (người duyệt yêu cầu, Q1–Q3, D1–D3, thứ tự 3 session, bấm một lần để sửa)
>
> **Lane C.** Màn hình lớn, chạm Portal + `packages/ui` + 14 khối ở `builder-components`. **Không** chạm BE, contract API hay
> Component Registry ⇒ không có Gate 1. Cổng: cổng mắt cuối mỗi session → Gate 2. Tuần tự S1 → S2 → S3.
>
> **Người thực thi dùng skill:** `superpowers:subagent-driven-development` hoặc `superpowers:executing-plans`.

**Mục tiêu:** chủ shop vào Portal thấy rõ mình đang ở shop nào và có những phần gì. Khi dựng web, trang chiếm gần hết màn
hình; muốn sửa chữ, icon hay ảnh thì bấm thẳng vào chỗ đó trên trang.
**Nhu cầu dữ liệu:** [`data-needs.md`](data-needs.md) · **Quyết định liên quan:** #11, #20, #23, #42, #53, #71, #100, #123, #126, #127, #136, #137, #138

## 1. Yêu cầu (người đưa 2026-12-31)

1. Trang ban đầu do AI dựng, việc thêm khối là ít ⇒ thư viện khối **ẩn mặc định**.
2. Mở thư viện, rê chuột qua khối nào thì hiện **ảnh nhỏ** của khối đó.
3. Sửa **ngay trên trang**: bấm khối thì khối sáng lên; bấm tiêu đề/mô tả thì gõ sửa tại chỗ; bấm icon/ảnh thì thay.
4. Làm **khung Portal trước**: đẹp, hiện đại, có cấu trúc rõ ràng.

- **Người dùng:** chủ shop (Owner). Vai trò khác chỉ thấy phần được phép (#100).
- **Không làm:** chat AI trong editor (bước A3) · trang tổng quan có số liệu (cần API mới) · mục menu cho tính năng chưa có
  · biến thể header/footer (#134) · khối mới · nền và hình minh hoạ dùng chung (WEBSITE-015) · chế độ tối.

## 2. Hiện trạng (khảo sát 2026-12-31, đọc code; chưa chạy app)

| Khả năng | Trạng thái | Ở đâu | Ghi chú |
|---|---|---|---|
| Khung Portal | ❌ | `apps/portal/src/routes/_authenticated.tsx:30` | Chỉ có một dải trên cùng: tên app + Đăng xuất |
| Menu theo shop | ❌ | `apps/portal/src/routes/_authenticated.shops.$shopId.tsx:5` | Layout rỗng. "Dịch vụ", "Website" là link chữ nhỏ trong màn Sửa shop (`_authenticated.shops.$shopId.index.tsx:33`) |
| Bộ UI dùng chung | 🟡 | `packages/ui/src/index.ts` | Chỉ `Button` (2 kiểu) và `Dialog`. Chưa có tooltip, menu thả, popover, icon |
| Ẩn/hiện thư viện khối | ❌ | `apps/portal/src/components/website/editor-shell.tsx:178` | Ba cột cứng 14rem + trang + 20rem |
| Ảnh xem trước khối | ❌ | `packages/builder-components/registry/hero.manifest.ts:22` | 23 kiểu khối đều **khai** đường dẫn ảnh, nhưng không file nào tồn tại, không code nào đọc |
| Chụp khối tự động | ✅ | `apps/lab/scripts/shoot.mjs` | Dùng lại để sinh ảnh xem trước |
| Viền khối khi rê/chọn | 🟡 | `apps/portal/src/components/website/editor-canvas.tsx:188` | Có viền mảnh, không tên khối, không nút thao tác |
| Sửa chữ tại chỗ | ❌ | `editor-canvas.tsx:191` | Bấm bất cứ đâu trong khối cũng chỉ chọn khối |
| Sửa một ô trong danh sách | ✅ | `packages/builder-core/src/operations/props.ts:58` | Engine nhận sẵn đường dẫn kiểu `items → 2 → title`, không phải sửa |
| Chọn icon, chọn/tải ảnh | ✅ | `inspector/IconPicker.tsx:11`, `media/image-picker-control.tsx:17` | Đưa vào khung nổi cạnh chỗ bấm |
| Soạn chữ có định dạng | 🟡 | `rich-text-editor/RichTextEditor.tsx:73` | Có, nhưng khung và cỡ chữ theo bảng bên phải |
| Hoàn tác, tự lưu | ✅ | `packages/builder-core/src/store/editor-store.ts:91` | Mọi sửa đổi qua `dispatch` ⇒ dùng lại nguyên |

### Phát hiện khi khảo sát

- **P1 — Editor cao hơn màn hình.** Khung tính `100vh - 4rem` (`editor-shell.tsx:160`) nhưng phía trên còn hai dải: header và
  "Soạn trang" (`_authenticated.shops.$shopId.website.pages.$pageId.tsx:14`) ⇒ hai thanh cuộn lồng nhau.
- **P2 — Hai cột bên ăn 544px.** Màn 1366px còn khoảng 820px cho trang ⇒ khối tự đổi sang bố cục hẹp, không giống site thật.
- **P3 — Câu trả lời FAQ không mở được trong editor.** Canvas chặn mọi cú bấm (`editor-canvas.tsx:193`) nên
  `<details>` ở `faq/Faq01.tsx:67` không bung ⇒ không thấy, không sửa được tại chỗ.
- **P4 — Ảnh nền không bấm trúng được.** Lớp ảnh của `BlockShell` nằm dưới nội dung (`primitives/block-shell.tsx:96`, dùng ở
  `hero/Hero01.tsx:17`, `cta-band/cta-band-block.tsx:70`) ⇒ cần nút "Đổi ảnh nền" trên thanh nổi của khối.
- **P5 — Lệch vị trí ảnh trong Gallery.** Gallery bỏ ảnh trống rồi mới đánh số (`gallery/Gallery01.tsx:14`) ⇒ phải giữ số gốc,
  không thì sửa nhầm ảnh bên cạnh.
- **P6 — Kéo khối tranh chuột với bôi đen chữ.** Cả khối đang là vùng kéo (`editor-canvas.tsx:176`) ⇒ chuyển sang tay cầm riêng.
- **P7 — Tên dịch vụ không thuộc trang.** `service-grid/service-card.tsx:42` lấy từ màn Dịch vụ ⇒ bấm vào thì dẫn sang đó.
- **P8 — Bảng màu dùng chung với `apps/web`** (`packages/ui/tailwind-preset.js`, `theme-engine/src/tokens.ts:5`) ⇒ màu mới của Portal
  đặt riêng ở `apps/portal/src/styles/app.css`.
- **P9 — `Dialog` chưa giữ focus** (nợ WEBSITE-006, `packages/ui/src/components/dialog.tsx:17`) ⇒ trả luôn ở S1.

## 3. Flow

### Flow 1: Vào Portal
1. Đăng nhập → danh sách shop dạng thẻ. Có đúng một shop thì vẫn hiện danh sách (không tự nhảy).
2. Vào shop → menu trái: **Website** (Trang, Menu, Lịch sử xuất bản) · **Dịch vụ** · **Hồ sơ shop**. Đầu menu là ô chuyển shop.
3. Thanh trên: đường dẫn trang hiện tại, link "Mở site", menu tài khoản (Đăng xuất; Job nền nếu là PlatformAdmin).
4. Không phải Owner: chỉ thấy Hồ sơ shop. Danh sách shop lỗi: menu báo lỗi + Thử lại, nội dung vẫn mở được.

### Flow 2: Mở màn dựng web
1. Menu trái ẩn hẳn, editor chiếm toàn màn hình. Một thanh trên duy nhất: ← Quay lại · tên trang · Hoàn tác/Làm lại ·
   máy tính/điện thoại · trạng thái lưu · Xem trước · Xuất bản.
2. Thư viện khối và bảng thuộc tính đều đóng (Q1). "Cài đặt" trên khối mở tab Thuộc tính; nút "Giao diện" ở thanh trên mở tab màu, phông.
3. Header/footer thật của website hiện quanh nội dung, chỉ để xem (Q2). Bấm vào → lời dẫn sang màn Menu hoặc Hồ sơ shop. Tải lỗi
   thì bỏ phần khung, vẫn sửa nội dung được.
4. Màn hẹp hơn 1024px: báo "Mở bằng máy tính để dựng web", kèm nút Quay lại (Q3).
5. Trang trống: hiện nút lớn "Thêm khối đầu tiên" giữa trang.

### Flow 3: Thêm khối
1. Bấm "+ Thêm khối" ở thanh trên, hoặc dấu **+** giữa hai khối → thư viện trượt ra, **đè lên** trang (không đẩy trang hẹp lại).
2. Rê chuột hoặc Tab tới một kiểu → ảnh xem trước + mô tả hiện bên cạnh.
3. Bấm → khối vào đúng chỗ dấu +, thư viện đóng, trang cuộn tới khối mới. Kéo-thả vẫn dùng được; bắt đầu kéo thì thư viện thu lại.
4. Khối bị luật chặn: nút tắt kèm lý do, như hiện nay.

### Flow 4: Sửa trên trang
1. Rê chuột → viền mảnh + tên khối. Bấm → viền đậm + thanh nổi: tay cầm kéo · Lên · Xuống · Đổi ảnh nền (nếu có) · Cài đặt · Xoá.
2. Bấm vào chữ → **cùng cú bấm** vừa chọn khối vừa đặt con trỏ vào chữ.
   - Chữ thường: Enter hoặc bấm ra ngoài = lưu, Esc = bỏ. Dán vào chỉ lấy chữ. Vượt độ dài tối đa thì chặn gõ thêm.
   - Chữ có định dạng: thanh định dạng nhỏ nổi phía trên, chỉ gồm định dạng mà ô đó cho phép.
3. Bấm icon → bảng chọn icon cạnh đó. Bấm ảnh → Tải ảnh lên · Chọn từ thư viện · Mô tả ảnh.
4. Bấm nút (vd. "Đặt lịch") → sửa chữ và đường dẫn trong một khung nổi, không điều hướng.
5. Ô đang trống: tiêu đề, ảnh chính, icon hiện chỗ giữ sẵn để bấm. Ô phụ khác (và ảnh thẻ) thêm từ Cài đặt.
6. Ngoại lệ: tên/giá dịch vụ → "Sửa ở màn Dịch vụ" (P7). Trang hệ thống → chỉ ô Engine cho sửa mới bấm được.
7. Mỗi lần sửa xong một ô = một bước Hoàn tác (chữ có định dạng: gộp theo nhịp gõ 2 giây như hiện nay), tự lưu như cũ. Rời trang hoặc bấm Xuất bản khi đang gõ dở → chốt chữ trước.

## 4. Quyết định

| # | Chốt | Ai chốt |
|---|---|---|
| — | Thư viện ẩn mặc định; ảnh khi rê chuột; sửa tại chỗ cho chữ, icon, ảnh; khung Portal làm trước | người |
| Q1 | Bảng thuộc tính ẩn, mở khi cần | người |
| Q2 | Header/footer hiện quanh trang, chỉ để xem | người |
| Q3 | Quản trị dùng được trên điện thoại; dựng web từ 1024px | người |
| #136 | Khối đánh dấu chỗ sửa được bằng `data-vs-edit="đường.dẫn"`, **chỉ khi** context bật cờ mới `inlineEdit`. Portal đọc dấu này rồi mở đúng công cụ. Site công khai không đổi một ký tự HTML | người |
| #137 | Ảnh xem trước là WebP tĩnh chụp từ lab, commit vào repo; không render sống khối trong thư viện | người |
| #138 | `packages/ui` thêm Radix (popover, tooltip, menu thả, dialog) và `lucide-react`. Chỉ dùng cho Portal; luật #127 của khối website giữ nguyên | người |
| — | Một cú bấm vào chữ vừa chọn khối vừa cho gõ | người |
| — | Thứ tự S1 khung → S2 editor → S3 sửa tại chỗ | người |
| T1 | **Giao diện A** (sáng, menu trái rộng, website tràn bề ngang), riêng **thư viện khối theo B** (lưới ảnh nhỏ luôn hiện, rê chuột thấy ảnh lớn). [Canvas hai phương án](https://claude.ai/artifact/TDeH3tsQ3Q7jjcdxSpA9f8) (2026-12-31) | người |

**Vì sao #136:** đoán theo vị trí hoặc nội dung chữ sẽ sửa nhầm khi hai ô trùng chữ. Khối tự khai đường dẫn thì chính xác và máy kiểm được.

## 5. Khung session và task

Mỗi session chạy được và dùng được riêng, có thể dừng giữa chừng.

| Session | Task | Nội dung |
|---|---|---|
| **S1 Khung Portal** | T1 | Hai phương án giao diện tĩnh (khung + editor) → **người chọn bằng mắt** trước khi code |
| | T2 | Màu, chữ, bóng riêng cho Portal; `packages/ui`: Button thêm kiểu, Card, Badge, Tooltip, Popover, Menu, Dialog giữ focus |
| | T3 | Khung: menu trái, chuyển shop, thanh trên, menu tài khoản, bản điện thoại (Q3) |
| | T4 | Đưa các màn sẵn có vào khung: danh sách shop, hồ sơ, website, menu, dịch vụ, đăng nhập/đăng ký |
| **S2 Editor rộng** | T5 | Editor toàn màn hình, một thanh trên, sửa P1; hai bảng bên ẩn/hiện; xem khổ máy tính/điện thoại |
| | T6 | Lệnh chụp ảnh xem trước cho 23 kiểu khối + test "kiểu nào cũng có ảnh" |
| | T7 | Thư viện trượt ra, ảnh khi rê chuột, dấu + giữa các khối, chèn đúng chỗ |
| | T8 | Viền + tên khối + thanh nổi, tay cầm kéo (P6); header/footer quanh trang (Q2) |
| **S3 Sửa tại chỗ** | T9 | Cờ `inlineEdit` + `data-vs-edit` cho cả 14 loại khối, giữ số gốc (P5); test quét mọi kiểu khối |
| | T10 | Sửa chữ thường tại chỗ (gồm gõ tiếng Việt), mở FAQ khi sửa (P3) |
| | T11 | Sửa chữ có định dạng tại chỗ, tải Lexical lười như hiện nay |
| | T12 | Thay icon, ảnh, ảnh nền (P4), nút + đường dẫn |
| | T13 | Nghiệm thu trên app thật, `change-reviewer`, `changelog.md` |

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| HTML site công khai không đổi | Snapshot SSR hiện có không được đổi + test cờ tắt ⇒ không có `data-vs-edit` | T9 |
| Mọi ô chữ/icon/ảnh của mọi kiểu khối đều bấm sửa được | Test quét `registryMap` × fixture so với manifest; ngoại lệ ghi thành danh sách | T9 |
| Mọi thay đổi qua `store.dispatch` (#20, #42) | Test: một lần sửa chữ thường, icon, ảnh = một bước Hoàn tác | T10–T12 |
| `builder-components` không đụng `window`/`document`, không import `builder-core` (#23) | ESLint sẵn có | T9 |
| Lexical không lọt vào `apps/web` | `tests/lexical-isolation.test.ts` | T11 |
| Vai trò không phải Owner không phát request website (#100) | Test `OwnerOnlyGate` sẵn có + test menu trái | T3 |

## 7. Review focus

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Gõ tiếng Việt bằng Telex/VNI | Không mất dấu, không nhảy con trỏ, Enter chọn từ của bộ gõ không bị coi là lưu | T10 |
| R2 | Đang gõ dở thì bấm Xuất bản, Xem trước, rời trang | Chữ được chốt trước, không mất | T10 |
| R3 | Đang gõ thì Ctrl+Z, Delete | Chỉ tác động chữ đang gõ, không xoá khối | T10 |
| R4 | Gallery có ảnh trống ở giữa, bấm ảnh phía sau | Thay đúng ảnh đã bấm | T9, T12 |
| R5 | Dán từ Word/Zalo vào tiêu đề | Chỉ lấy chữ | T10 |
| R6 | Khối lồng trong Section | Bấm chọn khối trong; có cách chọn Section ngoài | T8 |
| R7 | Xem khổ điện thoại trong editor | Khối dùng container query đổi đúng. 4 kiểu trong `VIEWPORT_DEBT` (`packages/builder-components/src/shell-coverage.node.test.tsx:131`) và menu header theo cửa sổ thật nên **chưa đúng** ⇒ ghi chú cạnh nút, không giả vờ là chính xác | T5 |
| R8 | BE báo lỗi (422, xuất bản) khi bảng thuộc tính đang đóng | Bảng tự mở đúng khối, đúng ô đỏ | T5 |

## 8. Session S1: Khung Portal

Nhánh `feature/WEBSITE-016`. S1 không đụng file nào của WEBSITE-013 nên làm được ngay.

### T1: Hai phương án giao diện → người chọn
- [x] Hai trang tĩnh, dữ liệu giả, mỗi trang gồm: danh sách shop, màn Website trong khung, editor (khối đang chọn + thư viện đang mở
      có ảnh khi rê chuột), khung ở 375px
- [x] 🧑 **Dừng: người chọn một phương án**, ghi lựa chọn vào §4. Không code T2 trước bước này

### T2: Màu của Portal + bộ UI trong `packages/ui`
Sửa `apps/portal/src/styles/app.css` (biến màu, bóng, bo góc chỉ cho Portal; không sửa `theme-engine/src/tokens.ts`, P8).
Thêm `radix-ui`, `lucide-react` (cùng bản `1.86.0` với `builder-components`) vào `packages/ui/package.json`. Tạo
`packages/ui/src/components/{card,badge,tooltip,popover,hover-card,menu,empty-state}.tsx`; sửa `button.tsx` (thêm `ghost`, `destructive`,
cỡ `icon`), `dialog.tsx` (Radix, **giữ nguyên props** `open/onClose/title/className/dismissible`).
- [x] Test trước: `packages/ui/src/components/dialog.test.tsx` (thêm vitest cho package) — Tab không ra khỏi dialog; đóng thì focus về nút
      đã mở; `dismissible={false}` chặn Escape và bấm nền; popover đóng bằng Escape mà dialog chứa nó không đóng theo
- [x] FAIL → hiện thực → PASS; chạy lại toàn bộ test portal (Radix ẩn phần sau dialog khỏi `getByRole`, ca nào đỏ vì vậy thì sửa cách tìm)
- [x] Kiểm `apps/web` không đổi: `git diff --stat apps/web packages/theme-engine` rỗng
- [x] Commit `feat(ui): bộ UI Portal — tooltip, popover, menu, dialog giữ focus (WEBSITE-016)`

### T3: Khung
Tạo `apps/portal/src/components/shell/{app-shell,shop-sidebar,shop-switcher,account-menu,page-header}.tsx`. Sửa `_authenticated.tsx`,
`_authenticated.shops.$shopId.tsx`. Route editor khai `staticData: { fullscreen: true }`; khung đọc qua `useMatches()` để ẩn hết menu và thanh trên.
- [x] Test trước: `apps/portal/src/routes/-shell.test.tsx`
  - Owner thấy Website, Dịch vụ, Hồ sơ shop; Manager chỉ thấy Hồ sơ shop và **không** phát request website/catalog
  - mục đang mở có `aria-current="page"`; đổi shop bằng ô chuyển → sang `/shops/{id mới}`
  - danh sách shop lỗi → menu báo lỗi + Thử lại, nội dung màn vẫn hiện
  - màn hẹp: nút "Mở menu" mở ngăn kéo; chọn một mục thì ngăn kéo đóng
  - route editor: không có menu trái
- [x] Ba ca "Đăng xuất" ở `src/test/session-restore.test.tsx` vẫn xanh (thoát ngay, không chờ mạng); nút nay nằm trong menu tài khoản
- [x] Commit `feat(portal): khung quản trị — menu trái, chuyển shop, menu tài khoản (WEBSITE-016)`

### T4: Đưa các màn sẵn có vào khung
Danh sách shop (thẻ), tạo shop, hồ sơ shop, website, menu, dịch vụ, đăng nhập, đăng ký. Bỏ các link "← Về shop". Thêm route
`_authenticated.shops.$shopId.website.history.tsx`, chuyển `PublicationHistory` sang đó. **Chỉ đổi bố cục và vẻ ngoài**, không đổi nghiệp vụ, nhãn ô nhập, thông báo lỗi.
- [x] Test trước: route history (Owner thấy danh sách bản; Manager thấy "Chỉ chủ shop", không request). Sửa 3 ca đang tìm link hoặc lịch sử
      ở chỗ cũ trong `-website.test.tsx`
- [x] Mỗi màn vẫn đủ loading · error · empty; không tràn ngang ở 375px
- [x] Chụp màn hình từng màn ở 375, 1366, 1920
- [x] Commit `feat(portal): các màn quản trị theo khung mới (WEBSITE-016)`
- [ ] 🧑 **Cổng mắt S1**

## 9. Session S2: Editor rộng

Bắt đầu **sau khi WEBSITE-013 merge**: nhánh đó đang sửa fixtures, mà ảnh xem trước chụp từ fixtures.

### T5: Editor toàn màn hình
Tách `editor-shell.tsx` (529 dòng): `editor-topbar.tsx`, `editor-panel.tsx` (hai tab), `inspector-panel.tsx`. Bỏ dải "Soạn trang" ở route; khung dùng
`h-dvh` (P1). Trạng thái đóng/mở là `useState` trong phiên, không lưu lại.
- [x] Test trước: `-editor-layout.test.tsx` — mở trang thì cả hai bảng đóng; "Cài đặt" mở tab Thuộc tính, "Giao diện" mở tab màu; đóng bảng
      khi theme chưa lưu vẫn nhắc như khi đổi tab; dưới 1024px hiện lời báo và **không** GET draft
- [x] Lỗi phải tự hiện dù bảng đang đóng: bấm "Chọn khối" ở lỗi xuất bản, hoặc bấm lỗi 422 ở `ValidationBanner` → chọn khối và mở bảng
- [x] Thêm hàm `openPanel()` vào `src/test/editor-helpers.ts`, dùng ở các test editor đang coi bảng luôn mở. Không nới lỏng ca nào
- [x] Nút khổ máy tính/điện thoại: bó khung trang còn 390px (xem R7)
- [x] Commit `feat(portal): editor toàn màn hình, bảng thuộc tính mở khi cần (WEBSITE-016)`

### T6: Ảnh xem trước (#137)
`apps/lab/scripts/shoot-previews.mjs` (dùng lại phần dựng server và chờ ảnh của `shoot.mjs`): fixture `default`, theme `a`, khung 1440 → WebP rộng 480px, cắt cao
tối đa 360px, ghi `packages/builder-components/previews/{variant.preview}`. Lệnh gốc: `pnpm lab:previews [--only Hero]`.
- [x] Test trước: `packages/builder-components/tests/previews.test.ts` — mọi `variant.preview` có file, ≤ 40 KB, không có file thừa
- [x] `scripts/new-block.ts` in thêm bước "chụp ảnh xem trước"; `packages/builder-components/CLAUDE.md` mục 14 ghi lệnh
- [x] Mở cả 23 ảnh ra xem: đọc được khối là gì ở cỡ nhỏ
- [x] Commit `feat(builder): ảnh xem trước cho mọi kiểu khối (WEBSITE-016, #137)`

### T7: Thư viện trượt ra
`component-palette.tsx` → ngăn trượt đè lên trang. Vị trí chèn: `AddTarget` tường minh khi mở từ dấu +, không có thì `resolveAddTarget` như cũ.
Ảnh nạp bằng `import.meta.glob(…/previews/**/*.webp, { query: '?url' })` ở `apps/portal/src/lib/block-previews.ts`.
- [x] Test trước: mở/đóng (nút, Escape, bấm ra ngoài); rê chuột **và** focus bàn phím đều hiện ảnh + mô tả; mở từ dấu + giữa khối 1 và 2 → khối vào vị trí 1,
      kể cả khi đang chọn khối khác; thêm xong thì đóng và khối mới được chọn; dấu + trong Section chèn vào Section
- [x] Các ca ở `-editor-structure.test.tsx` vẫn đủ: khối bị chặn kèm lý do, trang hệ thống không có thư viện và không có dấu +
- [x] Bắt đầu kéo → ngăn thu lại nhưng phần tử đang kéo không bị gỡ khỏi DOM (gỡ là dnd-kit huỷ kéo)
- [x] Commit `feat(portal): thư viện khối trượt ra, ảnh khi rê chuột, chèn đúng chỗ (WEBSITE-016)`

### T8: Khung chọn + header/footer
`apps/portal/src/components/website/canvas-overlay.tsx`: lớp phủ **ngoài** cây render, đo vị trí theo `data-node-id` (ResizeObserver + cuộn), để thanh nổi không thừa hưởng phông
và màu của shop. Kéo chỉ từ tay cầm (P6). `apps/portal/src/hooks/use-site-chrome.ts` rút từ `site-preview.tsx:71` và dùng chung cho hai nơi.
- [x] Test trước: thanh nổi hiện đúng tên khối theo nhãn manifest; Lên/Xuống/Xoá chạy đúng op; nút "Chọn khối ngoài" chọn Section cha (R6); kéo trên thân khối
      không bắt đầu kéo; trang hệ thống chỉ có Cài đặt
- [x] Header/footer: hiện tên shop và menu; bấm vào hiện lời dẫn, không điều hướng; API menu lỗi → vẫn sửa được nội dung; không có `data-node-id`
      nên không chọn, không xoá được
- [x] Commit `feat(portal): khung chọn, thanh nổi, header/footer quanh trang (WEBSITE-016)`
- [ ] 🧑 **Cổng mắt S2**

## 10. Session S3: Sửa tại chỗ

### T9: Khối tự khai chỗ sửa được (#136)
- `packages/builder-components/src/context.tsx`: thêm `inlineEdit: boolean`, mặc định `false`. Chỉ `EditorCanvas` bật. `SitePreview` và `apps/web` không bật.
- `packages/builder-components/src/shared/editable.tsx`: `<EditableText path value placeholder />` (tắt → trả đúng chuỗi, bật → `<span data-vs-edit>` có **một** con là chuỗi) và
  `useEditAttrs()` cho phần tử có sẵn.
- `RichText`, `Media`, `Button`/`ButtonGroup` nhận thêm `edit?: string`. `ButtonGroup` lấy đường dẫn trước khi lọc nút trống.
- Khối có danh sách: đổi `visible` thành cặp `{ item, index }` với `index` là vị trí gốc (P5): Gallery, LogoStrip, FeatureGrid, Stats, Steps, Faq, Testimonials.
- Ô trống: tiêu đề và ảnh dùng chỗ giữ sẵn mà khối đã vẽ; Hero thiếu tiêu đề và FeatureGrid01 thiếu icon vẽ thêm **chỉ khi** `inlineEdit`. Ảnh thẻ của FeatureGrid02/03 thêm từ Cài đặt.
- [x] Test trước: `packages/builder-components/src/inline-edit.node.test.tsx`
  - mọi key `registryMap` × fixture `default`: tập `data-vs-edit` = tập prop text/richText/image/icon/nút trong `usesProps` của manifest có giá trị. Ngoại lệ nằm trong một
    danh sách có lý do (vd. `alt`, tên logo khi đã có ảnh)
  - cờ tắt → không có `data-vs-edit` và HTML trùng từng ký tự với trước T9 (so **một lần** lúc làm T9, 422 ca, không thành test; máy chỉ giữ "không có `data-vs-edit`")
  - Gallery `[ảnh, trống, ảnh]` → `items.0.image`, `items.2.image` (R4)
- [x] Snapshot SSR ở `builder-renderer` không đổi
- [x] `packages/builder-components/CLAUDE.md`: thêm luật "khối mới phải khai chỗ sửa", ghi test đang giữ
- [x] Commit `feat(builder): khối khai chỗ sửa trực tiếp (WEBSITE-016, #136)`

### T10: Sửa chữ thường
`apps/portal/src/lib/inline-edit/edit-target.ts` (thuần: phần tử → `{ nodeId, path, field }` theo `propertyPanel`; prop không sửa được ở trang hệ thống → không có đích) và `text-session.ts`
(bật `contenteditable` trên chính phần tử, chốt bằng **một** `dispatch`, huỷ thì trả chữ cũ). Không gửi op khi đang gõ: React vẽ lại giữa chừng sẽ làm nhảy con trỏ.
- [x] Test trước: Enter và bấm ra ngoài → một op, một bước hoàn tác; Esc → không op; không đổi chữ → không op; Enter lúc `isComposing` không chốt (R1); dán HTML chỉ còn
      chữ, xuống dòng thành dấu cách (R5); quá `maxLength` thì cắt lúc dán, chặn lúc gõ; ô `multiline` cho Shift+Enter; Delete và Ctrl+Z khi đang gõ không chạm cây (R3)
- [x] R2: `commitActiveEdit()` gọi trước Xuất bản, Xem trước, và trong `hasUnsaved` của `useBlocker` — test cả ba
- [x] FAQ: khi `inlineEdit`, khối đang chọn mở hết câu trả lời; phím cách trong câu hỏi gõ ra dấu cách, không đóng mở (P3)
- [x] Op bị Engine từ chối → trả chữ cũ, hiện lý do cạnh ô
- [x] Commit `feat(portal): sửa chữ ngay trên trang (WEBSITE-016)`

### T11: Sửa chữ có định dạng
`RichTextEditor` thêm `appearance: 'panel' | 'inline'` (inline: không viền, thừa hưởng phông, thanh định dạng nổi). `Inspector.tsx` export bản `lazy` đang có để Portal dùng chung.
Portal đặt trình soạn đè đúng chỗ phần tử gốc và gửi op khi gõ như Inspector hiện nay, nên khối cao lên theo chữ; các bước hoàn tác gộp theo nhịp 2 giây sẵn có.
- [x] Test trước: chỉ có nút định dạng mà `profile` cho phép; xoá hết chữ → trình soạn không biến mất giữa chừng; bấm ra ngoài thì đóng; Esc đóng và **giữ** phần đã gõ
- [x] `tests/lexical-isolation.test.ts` xanh; `pnpm --filter @vsite/web build` rồi tìm "lexical" trong output → không có
- [x] Commit `feat(portal): sửa chữ có định dạng ngay trên trang (WEBSITE-016)`

### T12: Icon, ảnh, nút
Một khung nổi, nội dung theo `field.kind`: `IconPicker`, `ImagePickerControl` (dùng nguyên, kể cả cắt theo preset và bản sao #71), form chữ + đường dẫn cho nút.
- [x] Test trước: đổi icon, đổi ảnh thẻ thứ 3 → đúng `path`; Gallery có ảnh trống ở giữa → đúng ảnh (R4); "Đổi ảnh nền" có ở Hero01 và CtaBand02, không có ở Hero02;
      đường dẫn không an toàn bị từ chối kèm lý do; bấm nút trên trang không điều hướng; mở dialog tải ảnh từ khung nổi → khung không tự đóng
- [x] ServiceGrid, ServiceHighlight: bấm tên hoặc giá → lời dẫn sang màn Dịch vụ (P7); tiêu đề khối vẫn sửa được
- [x] Commit `feat(portal): thay icon, ảnh, nút ngay trên trang (WEBSITE-016)`

### T13: Đóng task (trước Gate 2)
- [ ] Nghiệm thu trên app thật với BE, tắt MSW: Flow 1–4 ở 1366 và 1920, khung ở 375. Người thử **gõ tiếng Việt bằng Unikey/Telex** (máy không giả lập đủ)
- [ ] `pnpm build && pnpm test && pnpm lint && pnpm typecheck`
- [x] `change-reviewer` → [`review.md`](review.md) (kèm "Ma sát quy trình")
- [x] `changelog.md`; cập nhật `apps/portal/CLAUDE.md` (khung, sửa tại chỗ), `00-INDEX.md` §3–§4 (trả nợ focus của `Dialog`), trạng thái #136–#138
- [ ] 🧑 **Gate 2**

## 11. Giả định tôi đã tự đặt (cần đọc lại ở Gate 2)

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| A2 | Menu trái chỉ có mục đã làm xong, không để mục "Sắp có" | Bấm vào không có gì gây khó chịu | Thêm mục mờ ở T3 |
| A3 | Ảnh xem trước dùng một bộ màu mẫu, không theo màu của shop | Ảnh tĩnh nhanh và ổn định | Phải render sống, đổi #137 |
| A4 | Chưa vẽ chỗ cho chat AI, nhưng bảng bên phải làm dạng nhiều tab để thêm tab sau | A3 chưa làm | Không ảnh hưởng |
| A5 | Tab "Giao diện" (màu, phông) giữ nguyên chức năng, chỉ đổi vẻ ngoài | Ngoài yêu cầu | Tách task riêng |
| A6 | "Lịch sử xuất bản" thành màn riêng trong menu trái | Flow 1 | Giữ trong màn Website, bỏ một route ở T4 |
| A7 | Esc: chữ thường thì bỏ thay đổi, chữ có định dạng thì đóng và giữ | Chữ có định dạng được gửi ngay khi gõ, đã có Hoàn tác | Phải gom op ở T11 |
| A8 | S2 chờ WEBSITE-013 merge; WEBSITE-015 làm sau S3 và khai `data-vs-edit` cho ô mới của nó | Cùng sửa fixtures và Inspector | Phải gộp nhánh tay |

## 12. Verification tổng

`pnpm build && pnpm test && pnpm lint && pnpm typecheck`, rồi nghiệm thu bằng trình duyệt thật trên shop có dữ liệu: đi hết
Flow 1–4 ở 1366px và 1920px; khung Portal thêm khổ 375px.
