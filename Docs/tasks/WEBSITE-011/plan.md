# WEBSITE-011 — Nền Component UI Library: Style Profile + test thị giác trong lab

> **Đã chốt 2026-12-09 — chưa code**
>
> **Lane C.** Không chạm contract API, Registry hay `config/`; khái niệm mới (Style Profile), 3 package + 2 app, nhiều session.
> Cổng: cổng mắt người sau S1 → Gate 2 (không có Gate 1 — không có contract đổi). Tuần tự S1 → S2 → S3.
>
> **Người thực thi dùng skill:** `superpowers:subagent-driven-development` hoặc
> `superpowers:executing-plans`. Mỗi bước có checkbox `- [ ]`.

**Mục tiêu:** Developer và người duyệt thiết kế có một Component UI Library với 8 phong cách chính cho shop
dịch vụ: đổi phong cách thì **mọi** khối trên trang đổi theo, và từng variant × phong cách được kiểm tự động
(tuân thủ phong cách, tương phản, ảnh baseline, a11y) cùng duyệt bằng mắt trong `apps/lab`, trước khi chủ shop
dùng thật.
**Nhu cầu dữ liệu:** [`data-needs.md`](data-needs.md) · **Spec:** `DesignIdeal/WebFlowType/website-design-styles-catalog.md` §2, §5, §6
· **Quyết định liên quan:** #97, #122, #123, #124, #125, #126, #127

## 1. Yêu cầu (đã chốt với người — 2026-12-06)

- **Người dùng / vai trò:** developer + người duyệt thiết kế của vsite. Chủ shop **chưa** chạm ở task này.
- **Bộ phong cách đợt đầu (8):** `elegant`, `modern`, `minimalist`, `organic`, `luxury`, `friendly`, `corporate`,
  `japanese_minimal` — chọn từ catalog §6, hợp spa / salon / nail / phòng khám.
- **Phạm vi:** thư viện (`packages/theme-engine`, `packages/builder-components`) + `apps/lab` + test. Ngoại lệ duy
  nhất ngoài lab: **nạp font tiếng Việt ở `apps/web`** (lỗi đang có trên site thật).
- **Chia task:** WEBSITE-011 = phần nền (font, Style Engine, đưa 13 type lên primitive, lab ma trận + test).
  WEBSITE-012 = làm giàu variant + Header/Footer có variant (theo quy trình tham chiếu → spec → code → duyệt).
- **Điểm chạm:** `apps/lab` (ô chọn phong cách, trang ma trận, trang mẫu), `packages/theme-engine`, primitive +
  13 type ở `packages/builder-components`, nạp font ở `apps/web`.
- **Xong nghĩa là:**
  1. Chữ tiếng Việt hiển thị đúng ở cả 8 phong cách, trong lab và trên `apps/web`.
  2. Lab có ô chọn phong cách; đổi phong cách thì cả 13 type / 21 variant đổi theo. Không khối nào còn cỡ chữ,
     khoảng cách hay màu viết cứng — **máy kiểm**, không phải tài liệu dặn.
  3. Lab có trang ma trận variant × phong cách và **3 trang mẫu đầy đủ** — `spa`, `realestate`, `repair` (người chốt
     2026-12-09) — mỗi trang xem được ở cả 8 phong cách (mặc định = phong cách gắn với bộ ảnh); ảnh mẫu là ảnh thật
     theo ngành (thư viện ảnh — xem dưới), thay hình núi SVG. Trang mẫu các ngành còn lại → WEBSITE-012.
  4. Một lệnh chạy hết test tự động: luật phong cách, tương phản, tuân thủ phong cách trên từng khối, phong cách
     không trùng nhau, ảnh baseline, a11y.
  5. Người duyệt ký "đạt" cho từng phong cách dựa trên trang mẫu; chưa ký thì phong cách ở trạng thái `draft`.
- **Thư viện ảnh mẫu (người chốt 2026-12-06):** agent viết brief prompt cho mọi ảnh cần theo component × phong cách
  kèm tỉ lệ/cỡ → người tạo bằng công cụ ngoài (Nano Banana) → nộp theo quy ước tên file = nhãn → agent đưa vào lab.
  Brief: [`image-library.md`](image-library.md) (người đọc) · [`image-library.json`](image-library.json) (chạy batch).
  Tổ chức theo **ngành × phong cách** (người chốt 2026-12-06): 9 bộ ngành — spa & làm đẹp, bất động sản (môi giới cá
  nhân), nội thất, nhà hàng & cà phê, khách sạn/homestay/resort, phòng mạch & nha khoa, giáo dục/trông trẻ/đào tạo,
  doanh nghiệp & sản phẩm, sửa chữa điện lạnh/điện/nước — mỗi bộ gắn một trong 8 phong cách, phủ đủ 8. 241 ảnh
  (P1 = 143). Bộ ảnh dùng cả để dựng **website demo theo ngành** sau này. Người nộp **PNG** đặt tên `{bộ}/{vị-trí}.png`;
  task thực thi cần một script nhập ảnh: resize về cỡ khuyến nghị + đổi WebP (`labFile` trong JSON). Logo mẫu theo bộ agent tự vẽ SVG. Bộ ảnh này cũng là ứng viên trả lời câu "kho ảnh mẫu
  lấy từ đâu" của Bước 11 (`DesignIdeal/step.md` §11) — quyết ở Bước 11, không ở đây.
- **Moodboard tham chiếu:** agent gom 3–5 **link** tham chiếu cho mỗi phong cách (không commit ảnh), người chọn/bỏ.
- **Không làm trong task này:**
  - Portal: ô chọn phong cách. BE, contract, schema `ThemeTokens`. AI chọn phong cách.
  - Variant mới, Header/Footer có variant → WEBSITE-012.
  - Kết hợp phong cách (chủ đạo + bổ trợ) — hoãn; kiến trúc theo chiều thiết kế chừa chỗ để thêm sau.

## 2. Hiện trạng (khảo sát 2026-12-09 — ✅ = đã đọc code xác nhận)

| Khả năng | Trạng thái | Ở đâu | Ghi chú bằng lời thường |
|---|---|---|---|
| Tập giá trị theme (màu, font, thang chữ, bo góc, bóng, khoảng section) | ✅ có | [config/theme-tokens.json](../../../config/theme-tokens.json) | 7 khoá màu, 6 font, 3 thang chữ, 5 bo góc, 4 bóng, 4 khoảng section. Chỉ là "lớp da" — chưa có chiều kiểu nút/thẻ/tiêu đề/ảnh/hoạ tiết/mật độ |
| Theme → biến CSS `--vs-*` | ✅ có | [css-vars.ts:95](../../../packages/theme-engine/src/css-vars.ts#L95) `tokensToCssVars`, [css-vars.ts:144](../../../packages/theme-engine/src/css-vars.ts#L144) `themeStyle` | Lọc theo whitelist, rơi về mặc định từng trường. `ThemeTokens` khai ở [css-vars.ts:11](../../../packages/theme-engine/src/css-vars.ts#L11) |
| Biến → utility Tailwind `vs-*` | ✅ có | [tailwind.css:12](../../../packages/theme-engine/src/tailwind.css#L12) | Thang chữ co theo bề rộng khối (`cqi`) × `--vs-font-scale` ([:29–40](../../../packages/theme-engine/src/tailwind.css#L29)); bề rộng/gutter/stack là hằng ([:45–51](../../../packages/theme-engine/src/tailwind.css#L45)) |
| **Style Profile / phong cách** | ❌ chưa có | — | Không có khái niệm phong cách; lab chỉ có 2 theme cứng A/B ([themes.ts:42](../../../apps/lab/src/themes.ts#L42)) |
| **Nạp font** | ❌ chưa có | [__root.tsx:15](../../../apps/web/src/routes/__root.tsx#L15) chỉ nạp `appCss`; [css-vars.ts:77](../../../packages/theme-engine/src/css-vars.ts#L77) font serif rơi về `Georgia` | Không `@font-face` ở `apps/web`/lab ⇒ site thật dùng font máy khách; Georgia trên Windows vỡ dấu tiếng Việt (ảnh `.shots/*__b.png`) |
| Primitive (BlockShell, Heading, Button, Card, Media, Grid…) | ✅ có | [primitives/](../../../packages/builder-components/src/primitives/) | cva + clsx (#127). Nút: [button.tsx:11](../../../packages/builder-components/src/primitives/button.tsx#L11) chữ trên nền primary = màu `background` — không có màu `on-primary` |
| Khối dựng trên primitive | 🟡 2/13 | Hero, FeatureGrid dùng Heading/Card/Grid…; 11 type còn lại chỉ lấy `BlockShell` (vd [testimonials-block.tsx:4](../../../packages/builder-components/src/testimonials/testimonials-block.tsx#L4)) | Khối cũ hardcode cỡ chữ + font inline, vd [Stats01.tsx:37](../../../packages/builder-components/src/stats/Stats01.tsx#L37), [:47](../../../packages/builder-components/src/stats/Stats01.tsx#L47); 12 file còn `text-sm…text-4xl` |
| Nền khối đổi màu chữ theo nền | ❌ | [block-shell.tsx:71](../../../packages/builder-components/src/primitives/block-shell.tsx#L71) | Chỉ đặt `backgroundColor`; chữ giữ màu cũ ⇒ nền primary ~2.7:1 (changelog WEBSITE-010) |
| Máy chặn style viết cứng | 🟡 một phần | [theme-vars.node.test.tsx:30](../../../packages/builder-components/src/theme-vars.node.test.tsx#L30) chặn màu tĩnh; [CLAUDE.md:51](../../../packages/builder-components/CLAUDE.md) invariant 12 | Cỡ chữ/khoảng cách cứng **chưa** có test chặn |
| Layout theo container query | 🟡 | [shell-coverage.node.test.tsx:133](../../../packages/builder-components/src/shell-coverage.node.test.tsx#L133) `VIEWPORT_DEBT` | 6 variant còn `md:`/`lg:` |
| Lab: mục lục, so variant, khung, theme, editing | ✅ có | [route.ts](../../../apps/lab/src/route.ts), [app.tsx](../../../apps/lab/src/app.tsx) | Chưa có: chọn phong cách, ma trận variant × phong cách, trang mẫu nhiều khối theo ngành |
| Ảnh mẫu lab | 🟡 | [lab-context.tsx:22](../../../apps/lab/src/lab-context.tsx#L22) `labResolveImage` | Chọn SVG theo tỉ lệ preset + hậu tố `light`; 10 SVG cùng một hình núi |
| Chụp ảnh lab + báo tràn/console | ✅ có (không trong CI) | [shoot.mjs](../../../apps/lab/scripts/shoot.mjs), [contrast.mjs](../../../apps/lab/scripts/contrast.mjs) | CI chỉ `pnpm test` ([ci.yml:119](../../../.github/workflows/ci.yml#L119)); không baseline ảnh, không axe |
| Fixture theo component | ✅ có | `src/<comp>/<comp>.fixtures.ts`, gom ở `src/fixtures.ts` | Ca `default` bắt buộc lấp đủ `usesProps` (`fixtures.test.ts`) |
| Header/Footer | ✅ một dáng | [site-layout.tsx:37](../../../packages/builder-renderer/src/site-layout.tsx#L37), [:67](../../../packages/builder-renderer/src/site-layout.tsx#L67) | Ngoài Registry, không variant (→ WEBSITE-012) |
| Theme áp ở site thật | ✅ | [site-view.tsx:33](../../../apps/web/src/components/site-view.tsx#L33) | Bọc `themeStyle(snapshot.theme.tokens)` — chỗ sẽ gắn phong cách ở task nối Portal/BE sau |

### Phát hiện khi khảo sát

1. **Font không được nạp ở đâu cả** — lỗi đang có trên site đã publish, không chỉ lab (xem bảng). Ưu tiên cao nhất.
2. **Đổi phong cách chỉ có tác dụng nửa vời cho tới khi 11 khối cũ lên primitive**: chúng không đọc token kiểu thẻ /
   tiêu đề / khoảng cách nào cả.
3. **`config/**` thuộc "chỉ khi plan duyệt"** với phạm vi FE (bảng "Phạm vi ghi" ở `apps/web/CLAUDE.md`). Phong cách
   để ở `config/` (như #97, cho BE đọc chung) hay trong `packages/theme-engine` (task này chưa có BE) → quyết ở pha 4.
4. Preset ảnh vẫn viết lại trong component (vd `IMAGE_PRESET` ở `cta-band-block.tsx:16`, `image-text-block.tsx:13`),
   không máy nào buộc khớp manifest (invariant 7) — không chặn task này, ghi lại.

> **Người tạm chấp nhận pha 2 (2026-12-09), nợ xác nhận thật:** "chưa thấy kết quả thật". Trả nợ bằng **lát cắt dọc S1**
> (§3): thứ đầu tiên code ra phải nhìn được bằng mắt, và người xem nó xong mới mở rộng sang phần còn lại.

## 3. Flow (pha 3 — phác 2026-12-09)

**Nguyên tắc thứ tự:** làm **lát cắt dọc** trước, rồi mới phủ rộng. S1 = font + Style Engine tối thiểu với **2 phong cách**
khác hẳn nhau (`elegant`, `modern`) + trang mẫu `spa` dựng từ các khối **đã** lên primitive (Hero, FeatureGrid) + ảnh P1
bộ spa đã nộp (chưa có thì ảnh tạm). **Cổng mắt người sau S1:** người mở lab, đổi qua lại 2 phong cách — thấy khác biệt
đủ rõ, đủ đẹp thì làm tiếp; không thì sửa mô hình chiều thiết kế trước khi đổ công đưa 11 khối lên primitive.

| # | Flow | Đã có | Thiếu | Cần làm |
|---|---|---|---|---|
| F1 | **Người duyệt xem trang mẫu, đổi phong cách, ký** — `#/p/spa?style=elegant` → đổi ô phong cách → cả trang đổi → ghi "đạt" | `RenderTree` thật trong lab, đổi khung/theme ([app.tsx](../../../apps/lab/src/app.tsx)) | Trang nhiều khối theo ngành, ô chọn phong cách, ảnh thật, chỗ ghi chữ ký | Route trang mẫu + 3 page fixture (`spa`, `realestate`, `repair`); trạng thái `draft`/`approved` + người ký + ngày nằm **trong dữ liệu phong cách**, không trong UI |
| F2 | **Dev xem một khối ở mọi phong cách** — `#/m/<Type>` → lưới variant × 8 phong cách | Trang so variant theo component | Style Profile, route ma trận | Route ma trận dùng lại trang so variant, thêm trục phong cách |
| F3 | **Dev sửa/thêm khối rồi chạy một lệnh** — `pnpm test:ui` → luật phong cách, tương phản, tuân thủ, không trùng, baseline, axe | Vitest, `shoot.mjs`, `contrast.mjs` (không CI) | Test Playwright có baseline, axe, test chặn cỡ chữ/khoảng cách cứng | Lệnh gộp + job CI; baseline chỉ sinh trên một hệ điều hành cố định |
| F4 | **Người nộp ảnh → nhập vào lab** — thả PNG vào thư mục → `pnpm lab:import-images <thư-mục>` → resize + WebP + báo thiếu/thừa/sai tên theo `image-library.json` | Brief + JSON | Script nhập, chỗ để ảnh | Script nhập; `labResolveImage` đọc ảnh theo bộ ngành, rơi về SVG khi thiếu |
| F5 | **Khách xem site thật thấy đúng font** — `apps/web` nạp font theo token `font` của theme | `themeStyle` ([site-view.tsx:33](../../../apps/web/src/components/site-view.tsx#L33)) | Nạp font (bất cứ đâu) | Nạp font có subset `vietnamese`; lab dùng chung cách nạp |

**Câu hỏi để pha 4:** (a) nguồn font — tự host (`@fontsource`) hay Google Fonts; (b) phong cách sống ở `config/` hay
`packages/theme-engine` (phát hiện 3); (c) baseline ảnh chụp trên máy nào — CI Linux hay Docker cố định; (d) ảnh mẫu
commit vào repo hay để ngoài (241 ảnh WebP ≈ vài chục MB).
→ đã trả lời ở §4 (#130, #128, #131, #132).

## 4. Đã chốt trong session lập plan

**Lane C** — không chạm contract API, không đổi Registry (Q5 ở [`data-needs.md`](data-needs.md)), không đổi `config/`;
nhưng tạo khái niệm mới (Style Profile), chạm 3 package + 2 app, nhiều session ⇒ plan đầy đủ. **Gate 1 không áp dụng**
(không có contract để duyệt); thay bằng **cổng mắt người sau S1** (§3). Gate 2 giữ nguyên.

| # | Chốt | Ai chốt |
|---|---|---|
| #128 | **Style Profile là dữ liệu**, sống ở `packages/theme-engine/src/styles/` (TS có kiểu), chưa vào `config/`. Một profile = giá trị cho **12 chiều đóng** (typography, heading, shape, depth, density, button, card, media, ornament, motion, colorMood, contrast) + trạng thái `draft`/`approved` (người ký, ngày). Hàm thuần `resolveDesign(profile, tokens)` → biến CSS `--vs-*` + thuộc tính `data-vs-*` (recipe). **Chỉ primitive đọc recipe**; khối không tự rẽ nhánh theo tên phong cách. Lý do chưa vào `config/`: mô hình còn có thể đổi sau cổng mắt S1, mà `config/` là nơi BE đọc chung (#97) — đổi ở đó đắt. Khi có task nối Portal/BE thì xuất **danh sách id** ra `config/` theo #97 | người (2026-12-09) |
| #129 | **Màu chữ theo nền:** `BlockShell` đặt nền theo key màu (như hiện tại) và **tự đặt màu chữ/màu phụ tương ứng** (`on-*`, suy ra bằng OKLCH để đạt AA); Registry không đổi. Test tương phản chạy trên mọi cặp nền × phong cách | người (2026-12-09) |
| #130 | **Font tự host** bằng `@fontsource-variable/*`, subset `latin` + `latin-ext` + `vietnamese`, một file CSS `@font-face` ở `theme-engine` dùng chung cho `apps/web` và lab (trình duyệt chỉ tải font khi trang dùng). Chỉ 6 font đã có trong `config/theme-tokens.json`; cần font mới thì quyết sau cổng mắt S1 (đổi `config/` = BE đọc chung). Không gọi Google Fonts: không phụ thuộc bên thứ ba lúc khách xem, và ảnh chụp baseline ổn định | người (2026-12-09) |
| #131 | **Baseline ảnh chỉ sinh và so trên Linux**, trong container Playwright cùng version với `apps/lab` (1.65.1), cả CI lẫn máy dev có Docker. Windows/máy không Docker: chạy axe + tuân thủ phong cách, **bỏ so pixel** và in rõ là đã bỏ. Baseline dùng ảnh giữ chỗ phẳng (không dùng ảnh thật) để PNG nhẹ và ổn định | người (2026-12-09) |
| #132 | **Ảnh mẫu:** commit WebP **cỡ-lab** (hero/cta ≤ 1600px cạnh dài, còn lại ≤ 1000px) vào `apps/lab/public/samples/{bộ}/{vị-trí}.webp`; PNG gốc người giữ ngoài repo; không Git LFS. Script nhập in tổng dung lượng, test chặn file > 250 KB | người (2026-12-09) |
| — | Thứ tự **lát cắt dọc trước, cổng mắt người sau S1** (§3) | người (2026-12-09) |

## 5. Trình tự session (người duyệt khung 2026-12-09)

**S1 — Lát cắt nhìn được** (T1–T9, chi tiết §9) → **cổng mắt người** → **S2 — Phủ rộng** → **S3 — Test tự động** (§10).
S2/S3 chỉ ghi khung: viết chi tiết **sau** cổng mắt, vì kết quả cổng có thể đổi mô hình chiều.

Vì sao thứ tự này: mọi việc đắt (11 khối lên primitive, 6 profile, baseline) đều dựa trên mô hình chiều của T2/T4. Sai mô
hình mà phát hiện sau S2 là làm lại 11 khối; phát hiện sau S1 chỉ là sửa 2 profile + 4 primitive.

**Cổng mắt (giữa S1 và S2):** agent dừng, đưa người [`gate-s1.md`](gate-s1.md) (T9). Người mở `#/p/spa?style=elegant` và
`?style=modern` ở 1440 và 375 → ghi "đạt / chưa đạt + lý do" vào chính file đó. Chưa đạt ⇒ sửa T2/T4, lặp lại cổng.

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| **Không có `data-vs-*` ⇒ giao diện y như trước** (site đang chạy không có phong cách) | `primitives.node.test.tsx` ca "không phong cách = class/var cũ"; `shoot.mjs` theme a/b so contact sheet trước–sau | T3, T4, T5 |
| `theme-engine` thuần, isomorphic (#23): `resolveDesign`, màu `on-*` không đụng `window`/`document` | `resolve-design.test.ts`, `color.test.ts` chạy môi trường `node` | T2, T3 |
| Giá trị phong cách chỉ từ tập đóng — chuỗi lạ không bao giờ thành CSS hay thuộc tính | `resolve-design.test.ts` ca "giá trị lạ ⇒ mặc định" | T2 |
| Mọi giá trị recipe có rule CSS, không rule thừa | `recipes-css.test.ts` | T4 |
| Khối không rẽ nhánh theo tên phong cách | `theme-vars.node.test.tsx` thêm ca: không file `src/*/*.tsx` nào chứa id phong cách | T4 |
| Mọi font trong `config/theme-tokens.json` có `@font-face` subset `vietnamese` | `fonts.test.ts` | T1 |
| Registry không đổi (A2) | `registry.lock.json` không có trong diff; `check-additive` xanh | T3–T6 |
| Không import `builder-core`/`api-sdk` trong lab; `packages/` không import `apps/` | ESLint (đã có) | T6, T7 |
| Ảnh mẫu ≤ 250 KB/file | `lab-context.test.ts` ca mới | T7 |
| Enum TS = `const` object + union (#19) | review | T2 |

## 7. Review focus — lỗi dễ lọt khi spec im lặng

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Site đã publish (không có phong cách) sau khi primitive đọc biến recipe | Trông y như trước: mọi `var(--vs-btn-*, …)` có fallback = giá trị cũ **ngay tại chỗ dùng** | T4 |
| R2 | Đặt mặc định biến recipe ở `:root` | Sai: `var()` tính tại nơi khai báo, `:root` chưa có `--vs-radius` của theme ⇒ fallback luôn thắng. Mặc định nằm ở chỗ dùng hoặc trên chính phần tử gốc trang | T4 |
| R3 | Khối nền `primary` chứa nút solid | Nút không "tàng hình": trong khung nền `primary`/`secondary`, `--vs-accent` = màu `on-*`, chữ nút = màu nền | T3 |
| R4 | Khung lồng: nền `primary` chứa Section nền `background` | Khung trong đặt lại đủ bộ biến màu của chính nó, không kế thừa màu chữ `on-primary` | T3 |
| R5 | Shop chọn primary sát màu nền | Chữ vẫn ≥ 4.5 (on-color chọn trong đen/trắng luôn đạt); nút có thể < 3:1 — chấp nhận, phong cách do vsite soạn thì test đòi ≥ 3 | T3 |
| R6 | Ảnh chưa nộp / tên file sai | Lab rơi về SVG theo tỉ lệ; script nhập báo tên lạ và thoát mã 1, không chép | T7 |
| R7 | `?style=` lạ hoặc không có | `none` = hành vi theme a/b cũ; `shoot.mjs` cũ chạy không đổi | T6 |

## 8. Sơ đồ file

```
packages/theme-engine/
  package.json                      ← thêm @fontsource(-variable)/* (6 font)
  src/fonts.css (+ fonts.test.ts)                  T1
  src/css-vars.ts                   ← fallback serif bỏ Georgia (T1); biến --vs-color-on-* (T3)
  src/color.ts (+ color.test.ts)                   T3
  src/styles/dimensions.ts · profile.ts · elegant.ts · modern.ts · index.ts       T2
  src/styles/resolve-design.ts (+ resolve-design.test.ts)                         T2
  src/recipes.css (+ recipes-css.test.ts)          T4
  src/index.ts                      ← export styles, color
packages/builder-components/src/
  primitives/block-shell.tsx · button.tsx           T3
  primitives/typography.tsx · block-header.tsx · button.tsx · card.tsx · media.tsx · stack.tsx   T4
  primitives/primitives.node.test.tsx · block-shell.node.test.tsx   (ca mới)
  theme-vars.node.test.tsx          ← ca "không rẽ nhánh theo tên phong cách"   T4
  image-text/* · cta-band/*         ← dựng lại bằng primitive                     T5
  shell-coverage.node.test.tsx      ← gỡ ImageText01/02 khỏi VIEWPORT_DEBT        T5
apps/web/src/styles/app.css · apps/portal/src/styles/app.css · apps/lab/src/styles/app.css  ← @import fonts.css, recipes.css   T1, T4
apps/lab/
  src/route.ts (+ route.test.ts)    ← view `page`, tham số `style`               T6
  src/styles.ts                     ← id phong cách → profile (đọc theme-engine)  T6
  src/pages/spa.ts                  ← page fixture                                 T6
  src/app.tsx · toolbar.tsx         ← PageView, ô chọn phong cách                  T6
  scripts/shoot.mjs                 ← --pages, --styles                            T6
  scripts/import-images.mjs (+ import-images.test.mjs)                            T7
  src/sample-images.json            ← sinh bởi import-images                       T7
  src/lab-context.tsx (+ test)      ← ảnh theo bộ ngành, rơi về SVG                T7
  public/samples/spa/*.webp                                                        T7
  CLAUDE.md                         ← route mới, nhập ảnh, bỏ dòng "font chưa nạp"  T6, T7
Docs/tasks/WEBSITE-011/moodboard.md · gate-s1.md                                   T8, T9
```

## 9. Session S1: Lát cắt nhìn được

### T1: Nạp font tiếng Việt (#130)

- [ ] Thêm dependency vào `packages/theme-engine/package.json`: bản `@fontsource-variable/<font>` khi có, không thì
  `@fontsource/<font>` (kiểm từng font trên npm — Be Vietnam Pro không có bản variable; khi đó import weight 300/400/500/600/700).
- [ ] Test trước: `packages/theme-engine/src/fonts.test.ts`
  - mỗi font trong `config/theme-tokens.json` `fonts` có một `@import` trong `fonts.css`;
  - file CSS được import (đọc trong `node_modules`) có `font-family: '<tên>'` và một `unicode-range` chứa `U+1EA0` (khối chữ Việt);
  - `fonts.css` không có `fonts.googleapis.com`.
- [ ] FAIL → viết `packages/theme-engine/src/fonts.css` → PASS.
- [ ] `css-vars.ts` `fontStack`: fallback serif `Georgia` → `'Times New Roman', serif` (Georgia vỡ dấu trên Windows).
  Sửa ca tương ứng trong `css-vars.test.ts`.
- [ ] `@import` `fonts.css` trong `apps/web/src/styles/app.css`, `apps/portal/src/styles/app.css`, `apps/lab/src/styles/app.css`
  (portal: canvas editor cũng hiển thị site — A5).
- [ ] Kiểm: `pnpm --filter @vsite/web build` ⇒ có file `.woff2` trong output; lab: `document.fonts.check('16px "Be Vietnam Pro"', 'Ặ')`
  sau `document.fonts.ready` = `true` (ghi vào `shoot.mjs` như một cảnh báo khi false).
- [ ] Commit `fix(theme-engine): tự host 6 font có subset tiếng Việt cho web, portal, lab (WEBSITE-011 T1, #130)`

### T2: Style Profile + `resolveDesign` (#128)

Khung (người thực thi được chỉnh tên trường, không được bỏ chiều):

```ts
// src/styles/dimensions.ts — tập đóng, const object + union (#19)
export const RECIPE_DIMENSIONS = {
  headingWeight: ['light', 'regular', 'semibold', 'bold'],
  headingCase: ['normal', 'uppercase'],
  tracking: ['tight', 'normal', 'wide'],
  heading: ['plain', 'eyebrow', 'rule'],
  button: ['solid', 'pill', 'outline', 'underline'],
  card: ['flat', 'bordered', 'elevated', 'filled'],
  media: ['plain', 'rounded', 'arch', 'framed'],
  density: ['compact', 'normal', 'airy'],
  ornament: ['none', 'line'],
  motion: ['none', 'subtle'],
  contrast: ['soft', 'normal', 'high'],
} as const;
// 12 chiều = 11 recipe trên (typography tách 3: weight/case/tracking) + colorMood/shape/depth nằm trong `tokens`.

// src/styles/profile.ts
export interface StyleProfile {
  id: StyleId;                     // 'elegant' | 'modern' (S2 thêm 6)
  name: string;                    // 'Thanh lịch'
  version: number;
  status: { state: 'draft' } | { state: 'approved'; by: string; date: string; note?: string };
  tokens: ThemeTokens;             // font, scale, radius, shadow, sectionGap, bảng màu mặc định
  recipe: { [K in keyof typeof RECIPE_DIMENSIONS]: (typeof RECIPE_DIMENSIONS)[K][number] };
}

// src/styles/resolve-design.ts — thuần, không ném lỗi
export function resolveDesign(profile: StyleProfile | undefined, shopTokens?: unknown): {
  style: Record<string, string>;            // = themeStyle(tokens đã gộp)
  attrs: Record<`data-vs-${string}`, string>;
};
```

- [ ] Test trước: `src/styles/resolve-design.test.ts`
  - không profile ⇒ `attrs` rỗng, `style` = `themeStyle(shopTokens)` (R1);
  - mọi giá trị `recipe` của mọi profile thuộc `RECIPE_DIMENSIONS`; mọi giá trị `tokens` nằm trong tập của config (không rơi về mặc định);
  - profile có giá trị lạ (ép kiểu) ⇒ thuộc tính đó = giá trị đầu của tập;
  - màu của shop (hợp lệ) đè bảng màu profile; màu sai ⇒ giữ màu profile;
  - deterministic: gọi 2 lần ra cùng kết quả;
  - `elegant` và `modern` khác nhau ở ≥ 6 chiều (chặn "hai phong cách na ná").
- [ ] FAIL → viết `dimensions.ts`, `profile.ts`, `elegant.ts`, `modern.ts` (cả hai `draft`), `resolve-design.ts`, `index.ts` → PASS.
- [ ] Export qua `packages/theme-engine/src/index.ts`.
- [ ] Commit `feat(theme-engine): Style Profile + resolveDesign, profile elegant/modern (WEBSITE-011 T2, #128)`

### T3: Màu chữ theo nền (#129)

- [ ] Test trước: `packages/theme-engine/src/color.test.ts`
  - `contrast()` khớp giá trị WCAG mẫu (đen/trắng = 21, xám trung tính (hex `777777`) so với trắng ≈ 4.48);
  - 500 màu ngẫu nhiên (seed cố định): `onColor(bg)` ≥ 4.5 và `onMuted(bg)` ≥ 4.5.
- [ ] Test trước: `css-vars.test.ts` thêm: mọi key màu có `--vs-color-on-{key}` và `--vs-color-on-{key}-muted`.
- [ ] Test trước: `block-shell.node.test.tsx` thêm: `background="primary"` ⇒ style khung đặt `--vs-color-text`, `--vs-color-text-muted`,
  `--vs-accent`, `--vs-on-accent` theo `on-primary`; khung lồng nền `background` đặt lại đủ bộ (R4); không `background` ⇒ không đặt gì (R1).
- [ ] Test trước: `resolve-design.test.ts` thêm: với mỗi profile × mỗi key nền: chữ ≥ 4.5, chữ phụ ≥ 4.5, nút solid so với nền ≥ 3,
  chữ nút so với nút ≥ 4.5 (R3, R5).
- [ ] FAIL → `src/color.ts` (hex ⇄ OKLCH, độ sáng tương đối, `contrast`, `onColor`, `onMuted`); `tokensToCssVars` thêm biến `on-*`;
  `block-shell.tsx` đặt biến màu cục bộ; `button.tsx` `solid` = `bg-[var(--vs-accent,var(--vs-color-primary))]` +
  `text-[var(--vs-on-accent,var(--vs-color-background))]` → PASS.
- [ ] `pnpm --filter @vsite/builder-components test` + `node apps/lab/scripts/shoot.mjs` (theme a/b): mở contact sheet, khối nền
  primary giờ đọc được; các khối khác không đổi.
- [ ] Commit `feat(theme-engine,builder-components): màu chữ tự theo nền khối, đạt AA (WEBSITE-011 T3, #129)`

### T4: Recipe trong primitive

- [ ] Test trước: `packages/theme-engine/src/recipes-css.test.ts` — mỗi giá trị của mỗi chiều trong `RECIPE_DIMENSIONS` có đúng một
  selector `[data-vs-{chiều}='{giá trị}']` trong `recipes.css` (giá trị đầu tập được phép không có rule = mặc định); không selector
  nào ngoài tập.
- [ ] Test trước: `primitives.node.test.tsx` thêm: Heading/Button/Card/Media/BlockHeader đọc biến recipe (`--vs-heading-weight`,
  `--vs-btn-radius`, `--vs-card-*`, `--vs-media-radius`…) **có fallback = giá trị cũ tại chỗ dùng** (R1, R2).
- [ ] Test trước: `theme-vars.node.test.tsx` thêm: không file `src/*/*.tsx` nào chứa id phong cách (`'elegant'`, `'modern'`…).
- [ ] FAIL → `src/recipes.css` (mỗi thuộc tính `data-vs-*` = một bộ biến CSS; `heading='rule'|'eyebrow'` bật phần tử trang trí
  `aria-hidden` mà `BlockHeader` luôn render nhưng mặc định ẩn) → sửa primitive → PASS.
- [ ] `@import` `recipes.css` trong 3 file `app.css` (như T1).
- [ ] Chụp theme a/b trước và sau (`shoot.mjs`) → hai contact sheet giống nhau (R1). Khác ⇒ sửa trước khi commit.
- [ ] Commit `feat(builder-components): primitive đọc recipe phong cách qua biến CSS (WEBSITE-011 T4)`

### T5: ImageText + CtaBand lên primitive

Trang mẫu cần chúng (khối nhiều ảnh, chiếm nhiều diện tích) để cổng mắt có ý nghĩa.

- [ ] Test trước: `shell-coverage.node.test.tsx` — gỡ `ImageText/ImageText01`, `ImageText/ImageText02` khỏi `VIEWPORT_DEBT` (đỏ ngay).
- [ ] Dựng lại `image-text/*` và `cta-band/*` bằng `Heading`/`Text`/`ButtonGroup`/`Media`/`Grid`: bỏ cỡ chữ, khoảng cách, `md:`/`lg:` viết
  cứng; giữ nguyên props, preset ảnh, `usesProps` (manifest **không** đổi — A2) → PASS.
- [ ] `pnpm gen:registry` không đổi `registry.lock.json`; `pnpm --filter @vsite/builder-components test` xanh.
- [ ] `shoot.mjs --only ImageText,CtaBand --frames 1440,375,narrow` → mở ảnh xem.
- [ ] Commit `refactor(builder-components): ImageText, CtaBand dựng bằng primitive (WEBSITE-011 T5)`

### T6: Lab — ô chọn phong cách + trang mẫu `spa`

- [ ] Test trước: `apps/lab/src/route.test.ts` — `#/p/spa?style=modern` ⇒ `{view:'page', page:'spa', style:'modern'}`; `style` lạ/thiếu ⇒
  `'none'` (R7); trang lạ ⇒ thông báo, không ném; `toHash(parseHash(x))` khứ hồi.
- [ ] Test trước: `apps/lab/src/app.test.tsx` — `PageView` spa render đủ khối; `style=elegant` ⇒ gốc trang có `data-vs-*` của elegant;
  `style=none` ⇒ không `data-vs-*`.
- [ ] FAIL → `route.ts` (view `page`, tham số `style` áp cho mọi view), `src/styles.ts`, `src/pages/spa.ts` (SiteLayout + Hero, FeatureGrid,
  ImageText, ServiceGrid, Testimonials, Gallery, Faq, CtaBand; nội dung tiếng Việt thật; `imageId` = `spa/{vị-trí}` theo
  `image-library.json`; trang mặc định = phong cách của bộ — `elegant`), `app.tsx` `PageView` gắn `resolveDesign` ở gốc,
  `toolbar.tsx` ô "Phong cách" → PASS.
- [ ] `shoot.mjs`: thêm `--pages spa` và `--styles elegant,modern` (mặc định không đổi — R7).
- [ ] Cập nhật `apps/lab/CLAUDE.md`: route `#/p/…`, `?style=`, bỏ dòng "Font chưa được nạp".
- [ ] Commit `feat(lab): ô chọn phong cách + trang mẫu spa (WEBSITE-011 T6)`

### T7: Nhập ảnh mẫu (#132)

- [ ] Thêm `sharp` vào devDependencies `apps/lab`; script `"import-images": "node scripts/import-images.mjs"`; ở root
  `"lab:import-images": "pnpm --filter @vsite/lab import-images"`.
- [ ] Test trước: `apps/lab/scripts/import-images.test.mjs` (thư mục tạm, PNG nhỏ sinh bằng sharp):
  - tên đúng ⇒ WebP ở `{out}/{bộ}/{vị-trí}.webp`, cạnh dài ≤ 1600 (16:9, 21:9) / ≤ 1000 (còn lại), tỉ lệ giữ nguyên;
  - tên không có trong `image-library.json` ⇒ báo, không chép, thoát mã 1 (R6);
  - in danh sách P1 còn thiếu + tổng dung lượng;
  - ghi `sample-images.json` (id đã sắp xếp).
- [ ] Test trước: `lab-context.test.ts` thêm — id có trong `sample-images.json` ⇒ `/samples/{id}.webp`; không có ⇒ SVG theo tỉ lệ (R6);
  mọi file trong `public/samples/**/*.webp` ≤ 250 KB.
- [ ] FAIL → `scripts/import-images.mjs`, `lab-context.tsx` → PASS.
- [ ] Ảnh spa người đã nộp: chạy nhập, commit WebP. Chưa nộp ⇒ ghi vào `gate-s1.md` là cổng mắt xem bằng ảnh tạm.
- [ ] `apps/lab/CLAUDE.md`: mục "Nhập ảnh mẫu".
- [ ] Commit `feat(lab): script nhập ảnh mẫu theo bộ ngành + ảnh spa (WEBSITE-011 T7, #132)`

### T8: Moodboard `elegant`, `modern`

- [ ] `Docs/tasks/WEBSITE-011/moodboard.md`: mỗi phong cách 3–5 link site thật (spa/salon/beauty), mỗi link một dòng "lấy gì từ đây"
  (chữ, nút, khoảng trắng, ảnh). Chỉ link, không commit ảnh.
- [ ] Đối chiếu `elegant.ts`/`modern.ts` với moodboard; chênh rõ ⇒ chỉnh profile trước cổng mắt.

### T9: Kết thúc S1 → cổng mắt

- [ ] `pnpm build && pnpm test` xanh; `pnpm check:docs` xanh.
- [ ] `node apps/lab/scripts/shoot.mjs --pages spa --styles elegant,modern --frames 1440,375` → **mở ảnh xem** trước khi đưa người.
- [ ] Viết `Docs/tasks/WEBSITE-011/gate-s1.md`: lệnh mở lab, 4 đường dẫn cần xem, checklist (chữ Việt đủ dấu; hai phong cách khác
  rõ ở chữ/nút/thẻ/ảnh/khoảng trắng; khối nền màu đọc được; khối cũ chưa theo phong cách là **dự kiến** — ghi tên), chỗ ghi kết luận.
- [ ] Changelog tạm: mục S1 trong `Docs/tasks/WEBSITE-011/changelog.md`.
- [ ] **DỪNG**, báo người. Không mở S2 khi `gate-s1.md` chưa ghi "đạt".

## 10. S2, S3 (khung — chi tiết viết sau cổng mắt)

- **S2:** T10 9 type còn lại lên primitive (chia nhóm), gỡ hết `VIEWPORT_DEBT`, test chặn cỡ chữ/khoảng cách viết cứng ·
  T11 6 profile còn lại + moodboard · T12 route ma trận `#/m/{Type}` · T13 trang mẫu `realestate`, `repair`.
- **S3:** T14 test tuân thủ phong cách (`getComputedStyle`) + phong cách không trùng nhau · T15 Playwright baseline + axe trong container
  Linux, lệnh `pnpm test:ui`, job CI (#131) · T16 người ký phong cách (trường `status`).

## 11. Đóng task (trước Gate 2)

- [ ] `changelog.md` đủ S1–S3 · `change-reviewer` · `review.md` (kèm "Ma sát quy trình").
- [ ] #128–#132 ở `DesignIdeal/DECISIONS.md`: đổi trạng thái sang "đã code".
- [ ] `packages/builder-components/CLAUDE.md` invariant 12: cập nhật "máy giữ" (cỡ chữ/khoảng cách giờ đã có test).
- [ ] Không cần `Docs/DOCKER-TEST-DEBT.md` (không Testcontainers); baseline Linux bỏ qua trên Windows thì ghi trong changelog.

## 12. Giả định tôi đã tự đặt (chưa hỏi, cần duyệt)

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| A1 | 6 font hiện có đủ để 8 phong cách khác nhau rõ ràng | Thêm font = đổi `config/` mà BE đọc chung | Cổng mắt S1 sẽ lộ ra; thêm font thành quyết định riêng |
| A2 | Không cần Gate 1 vì không có contract nào đổi | Gate 1 là duyệt contract | Nếu T3/T5/T10 buộc phải đổi manifest ⇒ dừng, báo, mở Gate 1 |
| A3 | Ký phong cách = sửa trường trong profile rồi commit, không có UI ghi | Lab không có backend, ký hiếm khi xảy ra | Cần UI thì thêm ở WEBSITE-012 |
| A4 | Baseline dùng ảnh giữ chỗ phẳng, ảnh thật chỉ để người xem | Ảnh thật làm PNG baseline nặng (vài trăm KB mỗi ảnh) | Muốn baseline có ảnh thật ⇒ repo nặng thêm hàng chục MB |
| A5 | (người duyệt 2026-12-09) Nạp font cả ở `apps/portal` (ngoài phạm vi §1 ghi "chỉ `apps/web`") | Canvas editor hiển thị site — thiếu font thì chủ shop thấy khác khách | Bỏ một dòng `@import` |
| A6 | (người duyệt 2026-12-09) Đưa ImageText + CtaBand lên primitive ngay S1 (không đợi S2) | Trang mẫu chỉ có Hero/FeatureGrid theo phong cách thì cổng mắt không đánh giá được cả trang | Dời về S2; cổng mắt chỉ xét 2 khối |
| A7 | (người duyệt 2026-12-09) Ảnh baseline / ảnh mẫu không cần `alt` thật trong fixture lab | `alt` lấy từ `image-library.json` cho trang mẫu | — |

## 13. Verification tổng

- S1: `pnpm build && pnpm test` xanh · `check-additive` xanh, `registry.lock.json` không đổi · contact sheet theme a/b trước = sau
  (trừ khối nền màu, giờ đọc được) · `gate-s1.md` người ghi "đạt".
- Cả task: thêm `pnpm test:ui` xanh trên Linux (baseline + axe 0 lỗi nghiêm trọng) · 8 profile, mỗi cái `approved` hoặc ghi rõ `draft` + lý do.
