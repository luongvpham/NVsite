# WEBSITE-010 — Review toàn nhánh (trước Gate 2)

> Reviewer: `change-reviewer` (độc lập, chỉ đọc), 2026-12-04. Phạm vi `991d73c..db7f207` (10 commit, 143 file — S0 T1–T3 +
> S1 T4–T8). Sau review: một đợt sửa của controller, xem mục cuối.

## Kết luận

**Code không có lỗi bảo mật hay lỗi ranh giới chặn Gate 2.** Có 1 Critical về tài liệu (`07` lệch code mà banner chưa
cập nhật) và 5 Warning về test/theo dõi việc còn mở.

Những gì đã kiểm:

- **Tenant (#21):** không chạm. Diff BE chỉ thêm ca vào `PropsSchemaEquivalenceTests.cs`, không chạm `backend/src`, không
  chạm OpenAPI.
- **Registry:** additive. `section.manifest.ts` chỉ thêm option và bỏ `default` (lock không chụp `default`/`group`);
  `shell-props.test.ts` buộc tập giá trị manifest khớp `shell-values.ts`.
- **Isomorphic (#23):** lint `no-restricted-globals` phủ `builder-components/src/**` và `builder-renderer/src/**`; không
  primitive nào dùng `window`/`document`; `ShellContext` chỉ là React context; `SiteLayout` vẫn render trong
  `ssr-hydrate.node.test.tsx`.
- **Ranh giới import:** renderer chỉ import `@vsite/builder-components` (đã có từ trước), không `builder-core`; `packages/`
  không import `apps/`; block lint `apps/lab/**` cấm `builder-core`/`api-sdk`; không sửa tay `generated/`.
- **Fixtures:** `src/index.ts` không export `fixtures`; lab import theo đường dẫn file (A14 đúng, nhưng không có test giữ — S1).
- **Sanitize:** primitive `RichText` sanitize theo `profile` trước `dangerouslySetInnerHTML`; Hero/FeatureGrid dùng
  `inline` khớp manifest; khối cũ chỉ bọc vỏ, giữ nguyên `sanitizeRichText` + profile.
- **R3:** `asBackground`/`asPaddingY`/`asMaxWidth` dùng `Object.hasOwn` + `themeColorKeys`; test phủ `__proto__`,
  `constructor`, `'red;position:fixed'`, số, null.
- **R1:** `EditorOnlyShell` trả `null` trên site; `shell-coverage` khẳng định HTML `''` cho mọi variant rỗng được.
- **R2:** `block-shell.node.test.tsx` và `shell-nesting.node.test.tsx` (qua `RenderTree`) đếm đúng 1 lớp gutter, con không
  `padding-block`.
- **#127:** không Radix/Motion — chỉ thêm `class-variance-authority`, `clsx`.
- **`new-block.ts`:** regex `^[A-Z][a-zA-Z]*$` loại mọi ký tự đường dẫn; ghi `wx`; test chạy trên `mkdtemp`.

## Critical

**C1. `DesignIdeal/07-component-manifest-schema.md` §8.2 lệch code, banner chưa cập nhật.** Ví dụ `section.manifest.ts`
(dòng 515–529) vẫn ghi `background` có `default: 'background'`, `paddingY` chỉ `sm|lg`, `maxWidth` chỉ `lg|xl`, group
`'Hiển thị'` — T3 (#124) đã đổi cả bốn. Banner `Tasks:` không có WEBSITE-010. Agent thêm khối mới đọc §8.2 sẽ viết tay 3 prop
với tập giá trị cũ, hoặc tưởng Section trống thì tô nền. Sửa: banner + §8.2 + `pnpm gen:doc-index`.

## Warning

| # | Phát hiện | Kịch bản lỗi / cần làm |
|---|---|---|
| W1 | Test "bỏ padding/bề rộng gốc cũ" (`shell-coverage.node.test.tsx:73-76`) chỉ kiểm thẻ mở đầu tiên — luôn là thẻ của `BlockShell`, nên không bao giờ thấy `px-6`. Bằng chứng: `cta-band-block.tsx:45` có `px-6 py-12` mà ca CtaBand xanh | Dựng lại khối mà để `<div className="px-6">` ngay trong `Container` ⇒ lệch mép 24px, test vẫn xanh. Kiểm phần tử con của `[data-vs-container]` |
| W2 | `overlayOpacity` của Hero đổi nghĩa mà Registry không đổi: `overlay.tsx:14` thêm scrim cố định **cộng** lên lớp `opacity`; manifest "Độ mờ lớp phủ" 0–80 mặc định 35 vẫn ngụ ý 0 = không phủ | Hero đã publish với ảnh tối + 35 sẽ tối hẳn sau deploy; kéo về 0 không lấy lại ảnh gốc. Người duyệt hình (A12) chứ chưa duyệt việc prop đổi nghĩa — cần một dòng quyết định. Eyebrow ở overlay 0 chỉ 3.65:1 (chữ nhỏ) cũng cần người chấp nhận |
| W3 | Việc còn mở không có nơi theo dõi (00-INDEX §4 không có WEBSITE-010): sanitize-html → postcss; font theme chưa nạp (A13); `BlockShell` không đổi màu chữ theo `background`; `VIEWPORT_DEBT`; 10 khối chưa dựng lại; Gallery/ServiceGrid `grid-cols-3` cứng | Hết task chỉ còn trong changelog. Thêm dòng 00-INDEX §4 |
| W4 | Changelog thiếu phần đóng task (§11): DOCKER-TEST-DEBT, smoke chưa chạy + lý do, kết quả typecheck/lint/test lần cuối | Gate 2 không phân biệt "smoke xanh" với "smoke chưa chạy". Riêng `@container` (`container-type: inline-size`) chưa từng xem trong canvas portal thật (khối co về 0 nếu cha co theo nội dung) |
| W5 | DECISIONS #124–#127 vẫn ghi "chưa code", chưa liệt kê test giữ | Sai sự thật — đổi thành "đã code (WEBSITE-010, chờ Gate 2)" kèm test giữ |

## Suggestion

| # | Gợi ý |
|---|---|
| S1 | A14 chỉ giữ bằng comment — thêm ca vào `tests/public-exports.test.ts`: không có `FIXTURES`/`fixturesFor`/`FIXTURE_BINDING_DATA` |
| S2 | `shell-coverage.node.test.tsx:70` kiểm `max-w-(--vs-content-md)` trên toàn HTML; `BlockHeader align=center` và Hero01 center cũng sinh class đó ⇒ có thể xanh giả. Kiểm trên `[data-vs-container]` |
| S3 | `shoot.mjs --only Hreo` (gõ sai) ra 0 ảnh, thoát 0 — xanh giả |
| S4 | `Media` luôn `loading="lazy"`; Hero01 thường là khối đầu trang (trước dùng `background-image` tải ngay) ⇒ chậm LCP. Thêm `priority` |
| S5 | Hero02 mất `min-h-[400px]` cũ — changelog T6 chưa ghi |
| S6 | `--vs-gutter: clamp(1rem, 4vw, 2rem)` theo viewport trong khi layout khối theo container — không sai (header dùng cùng gutter), nên ghi là có chủ đích |
| S7 | `packages/builder-renderer/CLAUDE.md` chưa có luật T7 (header/footer qua `ChromeShell`, không `px-*` riêng) |
| S8 | Đầu `plan.md` vẫn "chưa code", ô §11 chưa tick |
| S9 | `new-block.ts` ghi 4 file tuần tự — file thứ 2+ lỗi thì file 1 còn lại, trái "không ghi file nào" |
| S10 | `BlockHeader` sanitize `intro` hai lần — không sai, tốn công |

## Ma sát quy trình

| Chỗ vướng | Ảnh hưởng |
|---|---|
| Guard/auto-mode chặn lệnh shell đọc `DesignIdeal/0[1-7]*.md` kể cả khi chỉ cần dòng banner | Kiểm "banner còn đúng" là bước bắt buộc của review mà không có cách đọc banner rẻ. Đề xuất: `check:docs` in sẵn bảng banner |
| `check:docs` coi có `brief.md` là đã qua Gate 1, buộc mở changelog ngay lúc lập plan | Changelog có mục "Lập plan" trước khi có code |
| Manifest có import chạy thật (`../meta/shell-props`) làm gãy test đột biến chép `registry/` ra thư mục tạm (15 ca đỏ ở T3) | Mỗi test bản sao phải tự biết chép `meta/` — nên có helper `copyRegistrySandbox()` dùng chung (đang có 4 bản) |
| Test spawn `npx tsx` 2–7 s/lần; `new-block.test.ts` phải đặt timeout 60 s | Suite builder-components chậm, dễ timeout khi chạy song song |
| Test portal editor timeout khi chạy song song | Phải chạy riêng `-editor-*` |
| Smoke app thật cần Redis/Docker daemon, portal cần đăng nhập | §11 smoke chưa chạy được; lab `narrow` chỉ thay thế một phần |
| Git Bash biến `#/c/…` thành đường dẫn Windows | `contrast.mjs` phải chạy với `MSYS_NO_PATHCONV=1` |
| Worktree tạm để chạy thử `new:block` trọn vòng chạm MAX_PATH Windows (`node_modules` lồng sâu) | Vitest không khởi động được trong worktree ở scratchpad; phải mượn vitest của repo chính, trộn bản cài gây nhiễu |
| Vite in cảnh báo "externalized for browser compatibility" (`sanitize-html` → `postcss`) | `shoot.mjs` phải lọc `KNOWN_LOAD_WARNING` thay vì sửa gốc (W3) |

## Giả định của reviewer

- W5 xếp Warning (không Critical) vì plan §11 hẹn cập nhật sau Gate 2.
- Không mở trọn `07` — chỉ grep banner và 3 prop khung; có thể còn chỗ lệch khác với #124.
- Không chạy lại test; W1 có bằng chứng trực tiếp (`cta-band-block.tsx:45`).

## Xử lý sau review (controller)

- **Code:** W1 + S2 (test khung kiểm phần tử trong `[data-vs-container]`, ngoại lệ CtaBand có ca chứng minh), S1 (A14 có test),
  S3 (`shoot.mjs --only` kiểm tên, `--only SiteLayout`), S4 (`Media priority` cho Hero — snapshot SSR đổi có chủ đích, giải
  thích ở changelog), S9 (`new:block` tất cả hoặc không).
- **Tài liệu:** C1 (`07` §8.2 viết đè + banner + `gen:doc-index`), W3 (00-INDEX §4), W4 (changelog §11), W5 (DECISIONS
  #124–#127 "đã code, chờ Gate 2"), S5, S6, S7 (`builder-renderer/CLAUDE.md`), S8 (đầu plan + tick §11).
- **Không sửa:** S10 (sanitize hai lần — đúng, chỉ tốn công). **W2 chờ người** (nghĩa của `overlayOpacity`) — changelog
  "Chưa làm xong" #2 có ba hướng.
- Sau sửa: builder-components 1189 + 2 skipped, renderer 51, lab 23, web 282, portal 466; typecheck + lint các package chạm
  xanh; `check:docs` OK.
