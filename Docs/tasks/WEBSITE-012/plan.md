# WEBSITE-012 — Làm giàu biến thể: quy trình tham chiếu, Header/Footer, Hero, Gallery, trang mẫu các ngành

> **Đã chốt 2026-12-22 — S0 xong, S1–S3 chưa code** (chờ `Docs/tasks/WEBSITE-011/gate-s1.md` "đạt")
>
> **Lane C.** Chạm Component Registry (biến thể mới), `builder-renderer` (Header/Footer), 3 package + lab, nhiều session.
> Cổng: duyệt spec + Registry (T9) → cổng mắt (T17) → Gate 2. Không Gate 1 (không đổi contract API).
> Phụ thuộc WEBSITE-011 S1 (nhánh `feature/WEBSITE-011-S1`): S0 làm ngay, S1–S3 chờ `gate-s1.md` "đạt".

**Mục tiêu:** Người duyệt thiết kế đưa agent một phiếu tham chiếu (ảnh + điểm thích/bỏ) và nhận lại component theo
quy trình tham chiếu → spec → code → duyệt. Lab có trang mẫu cho từng ngành, mỗi trang một thứ tự khối và kiểu
Header/Footer riêng, để thấy site không còn "một khuôn".

## 1. Yêu cầu (đã chốt với người — 2026-12-16)

- **Người dùng / vai trò:** người duyệt thiết kế của vsite + AI agent. Chủ shop **chưa** chạm ở task này.
- **Điểm chạm:**
  - Quy trình dựng component từ tham chiếu: phiếu tham chiếu (mẫu) + skill cho agent.
  - Header/Footer có biến thể: logo giữa, menu tách đôi, header trong suốt đè lên hero, footer nhiều cột.
  - Hero: chia đôi, căn giữa, ảnh tràn viền, slider nhiều ảnh.
  - Gallery: carousel (CSS scroll-snap, tự chạy nếu bật), coverflow (chỉ là một biến thể, không mặc định). Masonry + lightbox hoãn (§4).
  - Đưa Gallery + Testimonials lên primitive (kéo từ WEBSITE-011 S2) trước khi thêm biến thể cho chúng.
  - "Website demo template" = **trang mẫu trong lab** `#/p/{ngành}?style=…` cho các bộ ảnh đã có, mỗi ngành
    một thứ tự khối khác nhau. Không tạo shop/site thật, không chạm BE.
- **Ràng buộc người đặt:** renderer isomorphic (#23) — hiệu ứng động là lớp tăng cường sau hydrate, chưa có JS vẫn
  xem được (cuộn ngang); tôn trọng `prefers-reduced-motion`; điều khiển được bằng bàn phím; đổi Registry cần người duyệt.
- **Xong nghĩa là:**
  1. Người điền một phiếu tham chiếu, gọi skill `component-from-reference`, nhận spec để duyệt rồi biến thể chạy trong lab —
     quy trình được dùng thật ở S2 cho các biến thể của task này.
  2. `SiteLayout` có 4 kiểu header (cổ điển = hiện tại, logo giữa, menu tách đôi, trong suốt đè hero) và 2 kiểu footer
     (đơn giản = hiện tại, nhiều cột); đổi được trong lab; site thật không đổi.
  3. Gallery + Testimonials dựng bằng primitive, theo phong cách; Testimonials ra khỏi `VIEWPORT_DEBT`.
  4. Registry thêm (đã duyệt): Hero căn giữa, Hero slider nhiều ảnh, Gallery carousel (tự chạy nếu bật), Gallery coverflow.
     Khối tương tác xem được khi chưa có JS, tôn trọng giảm chuyển động, dùng được bằng bàn phím.
  5. Lab có trang mẫu cho 7 ngành có ảnh (spa + 6 ngành mới), **không có hai trang cùng thứ tự khối** — máy kiểm.
- **Không làm trong task này:**
  - 6 khối mới (bảng giá menu, so sánh trước/sau, đội ngũ, bản đồ + giờ mở cửa, dải logo, Testimonials dạng slide) → **WEBSITE-013**.
  - Gallery masonry + lightbox: cần ảnh không cắt / ảnh lớn ⇒ đổi preset + BE sinh lại ảnh cũ → task có BE (người chốt 2026-12-18).
  - 6 profile phong cách còn lại (WEBSITE-011 S2 T11); trang mẫu `business`, `repair` (chưa có ảnh).
  - Site demo chạy thật trên `apps/web` (shop giả + snapshot).
  - Portal: chọn biến thể Header/Footer; BE, contract API.

## 2. Hiện trạng (khảo sát 2026-12-16 — ✅ = đã đọc code xác nhận)

| Khả năng | Trạng thái | Ở đâu | Ghi chú bằng lời thường |
|---|---|---|---|
| Header/Footer | ✅ một dáng | [site-layout.tsx:32](../../../packages/builder-renderer/src/site-layout.tsx#L32) | Logo + tên bên trái, menu bên phải; footer = địa chỉ + ©. Nằm **ngoài Registry**, không có biến thể. Còn Tailwind cứng (`text-xl`, `py-4`) |
| Nơi lưu lựa chọn Header/Footer của site thật | ❌ | [envelope-schema.ts:252](../../../packages/builder-components/meta/envelope-schema.ts#L252) | `SiteSnapshot` không có trường nào cho chrome; thêm trường = đổi schema snapshot (contract, khoá ở `registry.lock.json`) |
| Hero chia đôi | ✅ có | [Hero02.tsx](../../../packages/builder-components/src/hero/Hero02.tsx) | Chữ trái, ảnh phải, xếp dọc khi hẹp (container query) |
| Hero ảnh tràn viền | ✅ có | [Hero01.tsx](../../../packages/builder-components/src/hero/Hero01.tsx) | Ảnh phủ + lớp tối, chữ trắng |
| Hero căn giữa / slider | ❌ | — | |
| Gallery lưới | 🟡 khối cũ | [Gallery01.tsx](../../../packages/builder-components/src/gallery/Gallery01.tsx) | `grid-cols-N` cứng, `text-2xl` — chưa lên primitive |
| Gallery cuộn ngang | 🟡 khối cũ | [Gallery02.tsx:19](../../../packages/builder-components/src/gallery/Gallery02.tsx#L19) | `overflow-x-auto` thuần, **không** scroll-snap, không JS |
| Gallery masonry / carousel / lightbox / coverflow | ❌ | — | |
| Testimonials | 🟡 khối cũ | [testimonials-block.tsx:51](../../../packages/builder-components/src/testimonials/testimonials-block.tsx#L51) | Lưới thẻ dùng `md:`/`lg:` (nằm trong `VIEWPORT_DEBT`), chưa lên primitive |
| Tương tác phía client trong khối | 🟡 tiền lệ | [anchor.tsx:37](../../../packages/builder-renderer/src/anchor.tsx#L37) | Chưa khối nào có `useEffect`. Tiền lệ duy nhất: hook cuộn tới anchor chạy **sau hydrate**, có comment miễn ESLint #23. Faq dùng `<details>` thuần HTML |
| Chặn `window`/`document` trong render (#23) | ✅ | [eslint.config.mjs:126](../../../eslint.config.mjs#L126) | Rule `no-restricted-globals` cho `builder-components/src`, `builder-renderer/src` |
| Thêm biến thể vào Registry | ✅ quy trình có | [check-additive.ts](../../../packages/builder-components/scripts/check-additive.ts) | Sửa manifest + file component → `pnpm gen:registry` (thiếu file component thì đỏ) → fixture → `pnpm registry:lock`. Thêm biến thể/prop tuỳ chọn = **additive** (không vỡ) |
| Trang mẫu lab | ✅ có `spa` | [spa.ts:155](../../../apps/lab/src/pages/spa.ts#L155) | Thêm trang = file `src/pages/{ngành}.ts` + một dòng `LAB_PAGES`; `shoot.mjs` tự thấy |
| Ảnh mẫu theo ngành | 🟡 | `C:\WorkSpace\MyProject\Images\` | Có đủ 7 bộ × 25 ảnh, tên khớp JSON: spa, realestate, interior, restaurant, stay, clinic, education. **Thiếu** business, repair. Lab mới nhập `spa` |
| Phong cách cho các ngành | 🟡 2/8 | [profile.ts:4](../../../packages/theme-engine/src/styles/profile.ts#L4) | Chỉ có `elegant`, `modern`. Bộ ảnh gắn: realestate=luxury, interior=japanese_minimal, restaurant=minimalist, stay=organic, clinic=corporate, education=friendly — **chưa có** profile |
| Quy trình tham chiếu → component | ❌ | — | Chỉ có [moodboard.md](../WEBSITE-011/moodboard.md) theo phong cách, không theo component; skill nằm ở `.claude/skills/{tên}/SKILL.md` |

### Phát hiện khi khảo sát

1. **"Hero chia đôi" và "ảnh tràn viền" đã có** (Hero02, Hero01) — phần Hero thật sự mới chỉ là căn giữa + slider.
2. Header/Footer ngoài Registry ⇒ `check-additive` không bảo vệ; muốn site thật chọn được biến thể thì phải thêm trường vào snapshot (contract + BE).
3. Trang mẫu các ngành khác cần phong cách chưa có (S2 T11 của WEBSITE-011).
4. Chưa có quy ước cho khối có tương tác (carousel tự chạy, lightbox) — chỉ có tiền lệ hook sau hydrate ở `anchor.tsx`.
5. **Preset ảnh của Gallery cố định `800x800,cover`** ([gallery.manifest.ts](../../../packages/builder-components/registry/gallery.manifest.ts) prop `items.image`) — ảnh luôn cắt vuông. Masonry (ảnh giữ tỉ lệ thật) và lightbox (ảnh lớn) cần bản ảnh không cắt / to hơn; preset quyết định BE sinh bản phái sinh nào (invariant 7 của `packages/builder-components/CLAUDE.md`). Người chốt 2026-12-18: hoãn masonry + lightbox sang task có BE ([UploadToSlotHandler.cs:19](../../../backend/src/Vsite.Application/Media/Commands/UploadToSlot/UploadToSlotHandler.cs#L19) cắt ảnh theo preset của prop lúc upload).
6. `VIEWPORT_DEBT` còn Testimonials01/02 ([shell-coverage.node.test.tsx:131](../../../packages/builder-components/src/shell-coverage.node.test.tsx#L131)) — đưa Testimonials lên primitive sẽ gỡ được.

## 3. Flow

### F1 — Người đưa tham chiếu, agent dựng biến thể
```text
1. Người thả ảnh chụp vào thư mục tham chiếu (ngoài repo) + điền phiếu      ❌ chưa có mẫu phiếu, chưa có chỗ
2. Agent đọc phiếu + xem ảnh (Playwright chụp link nếu chỉ có link)        🟡 shoot.mjs có Playwright, chưa có lệnh chụp URL ngoài
3. Agent viết spec: biến thể nào, prop mới, primitive, hành vi, a11y        ❌ chưa có khuôn spec
4. Người duyệt spec (đổi Registry ⇒ bắt buộc)                               🟡 tiền lệ registry-diff.md (WEBSITE-010)
5. Agent code TDD, chụp lab 2 phong cách × 1440/375, đặt cạnh tham chiếu    🟡 shoot.mjs có, chưa có trang "so với tham chiếu"
6. Người duyệt bằng mắt                                                      ✅ quy trình cổng mắt (WEBSITE-011)
```
Nhánh lỗi: phiếu thiếu mục "thích/bỏ" ⇒ agent hỏi lại, không đoán. Thứ cần prop mới mà spec chưa duyệt ⇒ dừng.

### F2 — Người xem trang mẫu một ngành
```text
1. Mở #/p/{ngành}?style=…                       ✅ route có (#/p/spa)
2. Trang có Header/Footer kiểu riêng của ngành  ❌ SiteLayout chưa có biến thể
3. Thứ tự khối khác các ngành khác              ❌ mới có trang spa
4. Ảnh thật của ngành                           🟡 ảnh có trên đĩa, chưa nhập (chỉ spa)
5. Phong cách: tạm elegant/modern (đã chốt)     ✅ có 2 profile
```

### F3 — Khách xem site thật (không đổi gì)
`SiteLayout` không truyền kiểu ⇒ ra đúng header/footer hiện tại (R1). Gallery/Testimonials lên primitive ⇒ đổi nhỏ có
lý do như ImageText/CtaBand ở WEBSITE-011 T5 (liệt kê từng ảnh khác, người ack).

### F4 — Khách dùng khối có tương tác
```text
1. Trang SSR: carousel = dải cuộn ngang có scroll-snap, xem được khi chưa có JS   ❌
2. Sau hydrate: nút trước/sau, chấm, phím ←/→, tự chạy nếu bật                    ❌
3. prefers-reduced-motion ⇒ không tự chạy, không hiệu ứng 3D                       ❌
```
Nhánh lỗi: 1 ảnh ⇒ không hiện điều hướng; 0 ảnh ⇒ khối rỗng như R1 hiện nay; tab ẩn ⇒ dừng tự chạy.

## 4. Đã chốt trong session lập plan

| # | Chốt | Ai chốt |
|---|---|---|
| — | Chia 2 task: WEBSITE-012 (quy trình + Header/Footer + Hero + Gallery + trang mẫu ngành), WEBSITE-013 (6 khối mới) | người (2026-12-16) |
| — | Website demo = trang mẫu trong lab, không site thật | người (2026-12-16) |
| — | Gallery + Testimonials lên primitive ở task này (kéo từ WEBSITE-011 S2 T10) | người (2026-12-16) |
| #133 | **Khối có tương tác:** HTML/CSS trước (scroll-snap, `<dialog>`), xem được khi chưa có JS; hành vi thêm (điều hướng, tự chạy, phím) là hook chạy **sau hydrate** trong một primitive dùng chung, lần render đầu = SSR. Không thư viện carousel ngoài. Tôn trọng `prefers-reduced-motion`, dùng được bằng bàn phím, dừng khi tab ẩn | người (2026-12-18) |
| #134 | **Biến thể Header/Footer:** prop của `SiteLayout` (kiểu header, kiểu footer), trống = dáng hiện tại. Task này chỉ lab truyền vào; lưu lựa chọn cho site thật (trường snapshot + Portal) là task sau | người (2026-12-18) |
| — | Trang mẫu các ngành tạm dùng `elegant`/`modern` (gần nhất), ghi phong cách đích của bộ ảnh; đổi khi có profile | người (2026-12-18) |
| #135 | **Quy trình tham chiếu → component:** người điền phiếu `Docs/component-refs/{tên}.md` (link + thích/bỏ + ngành + nội dung shop nhập), ảnh chụp để **ngoài repo** (`C:\WorkSpace\MyProject\References\{tên}\`, không commit ảnh của bên thứ ba); agent dùng skill `component-from-reference`: xem ảnh → viết mục Spec trong chính phiếu → **dừng chờ người duyệt** (đổi Registry thì kèm `registry-diff.md`) → code TDD → chụp lab 2 phong cách × 1440/375 → người duyệt bằng mắt. Làm lại theo ý tưởng, không chép code/ảnh/thương hiệu của nguồn | người (2026-12-18) |
| — | Khung session S0 quy trình → S1 nền → S2 biến thể Registry → S3 trang mẫu ngành | người (2026-12-18) |
| — | S0 làm ngay; S1–S3 chỉ bắt đầu khi `Docs/tasks/WEBSITE-011/gate-s1.md` ghi "đạt" | người (2026-12-18) |
| — | Hoãn Gallery masonry + lightbox (cần đổi preset ảnh + BE) | người (2026-12-18) |

## 5. Trình tự session

**S0 — Quy trình tham chiếu** (T1–T3) → **S1 — Nền** (T4–T8) → **S2 — Biến thể Registry** (T9–T14, cổng duyệt spec +
`registry-diff.md` giữa T9 và T10) → **S3 — Trang mẫu ngành** (T15–T17) → cổng mắt → Gate 2.

- S0 không chạm code sản phẩm ⇒ làm ngay. S1 chờ `gate-s1.md` của WEBSITE-011 "đạt": mọi khối và Header/Footer mới đọc
  recipe phong cách, đổi mô hình chiều ở cổng đó thì làm lại.
- S1 trước S2: biến thể mới dựng trên primitive carousel và Gallery đã lên primitive.
- S2 dùng chính skill S0 ⇒ quy trình được thử thật trước khi người dùng nó cho WEBSITE-013.
- S3 cuối: trang mẫu dùng đủ biến thể mới; làm sớm thì phải sửa lại.

## 6. Ràng buộc toàn cục

| Ràng buộc | Giữ bằng | Ở task |
|---|---|---|
| Site thật không đổi: `SiteLayout` không truyền kiểu = markup y như cũ | `site-layout.test.tsx` ca "không kiểu = dáng cũ"; snapshot `ssr-hydrate.node.test.tsx` không đổi | T7 |
| Gallery/Testimonials lên primitive: chỉ đổi nhỏ có lý do | `shoot.mjs` theme a/b so với mốc trước S1, liệt kê từng ảnh khác | T4, T5 |
| Isomorphic (#23): render không đụng `window`/`document`; lần render đầu = SSR | ESLint `no-restricted-globals` ([eslint.config.mjs:126](../../../eslint.config.mjs#L126)); `ssr-hydrate.test.tsx` thêm ca carousel không lệch hydrate | T6, T12–T14 |
| Hook tương tác chỉ nằm trong primitive, khối không tự viết `useEffect` | test mới ở `theme-vars.node.test.tsx`: không file `src/*/*.tsx` nào gọi `useEffect`/`useLayoutEffect` | T6 |
| Giảm chuyển động: không tự chạy, không 3D | `carousel.test.tsx` (mock `matchMedia`) | T6, T14 |
| Bàn phím: ←/→, focus thấy được, không bẫy focus | `carousel.test.tsx` | T6 |
| Registry chỉ thêm | `check-additive` xanh; `registry-diff.md` người duyệt | T9 |
| Khối không rẽ nhánh theo tên phong cách | `theme-vars.node.test.tsx` (đã có) | T4–T14 |
| Container query, không `sm:/md:/lg:` | `shell-coverage.node.test.tsx` invariant 13; `VIEWPORT_DEBT` chỉ co | T4, T5, T10–T14 |
| Không commit ảnh tham chiếu | `.gitignore` không cần — ảnh ở ngoài repo; review | T1 |
| Ảnh mẫu ≤ 250 KB/file | `lab-context.test.ts` (đã có, #132) | T15 |
| Enum TS = const object + union (#19) | review | T7 |

## 7. Review focus — lỗi dễ lọt khi spec im lặng

| # | Tình huống | Hành vi đúng | Test ở |
|---|---|---|---|
| R1 | Site thật, `SiteLayout` không nhận kiểu | Header/footer y như cũ, từng byte HTML | T7 |
| R2 | Carousel render lần đầu (SSR) rồi hydrate | Không lệch hydrate; nút điều hướng chỉ hiện sau hydrate; chưa JS vẫn cuộn ngang + scroll-snap | T6 |
| R3 | Khách bật giảm chuyển động / tab ẩn / di chuột hoặc focus vào carousel | Không tự chạy (giảm chuyển động), dừng (tab ẩn, hover, focus) | T6 |
| R4 | Carousel/slider có 0 hoặc 1 ảnh | 0 ⇒ khối rỗng như hiện nay; 1 ⇒ không có điều hướng, không tự chạy | T6, T11, T12 |
| R5 | Header trong suốt khi khối đầu trang không phải ảnh | Chữ header vẫn đọc được: có lớp nền mờ/gradient đảm bảo AA trên nền sáng; trên màn hẹp header thành nền đặc | T7 |
| R6 | Coverflow trên màn hẹp / giảm chuyển động | Thành carousel phẳng, không xoay 3D | T13 |
| R7 | Menu tách đôi với số mục lẻ hoặc nhiều mục | Chia trái/phải không vỡ; màn hẹp dùng menu di động như hiện tại | T7 |

## 8. Sơ đồ file

```
Docs/component-refs/README.md · _template.md                                   T1
.claude/skills/component-from-reference/SKILL.md (+ references/spec-checklist.md)  T2
apps/lab/scripts/shoot-url.mjs (+ shoot-url.test.mjs)                          T3
packages/builder-components/src/
  gallery/*  · testimonials/*                     ← lên primitive               T4, T5
  primitives/carousel.tsx (+ carousel.test.tsx, carousel.node.test.tsx)         T6
  primitives/index.ts                             ← export Carousel              T6
  theme-vars.node.test.tsx                        ← ca "khối không gọi useEffect" T6
  shell-coverage.node.test.tsx                    ← gỡ Testimonials khỏi VIEWPORT_DEBT  T5
  registry/hero.manifest.ts · gallery.manifest.ts ← Hero03, Hero04, Gallery03, Gallery04 + prop mới   T9
  hero/Hero03.tsx · Hero04.tsx · gallery/Gallery03.tsx · Gallery04.tsx          T10–T13
packages/builder-renderer/src/
  site-layout.tsx (+ site-layout.test.tsx)        ← kiểu header/footer           T7
  chrome-variants.ts                              ← const object kiểu header/footer  T7
apps/lab/src/
  route.ts (+ test) · toolbar.tsx · app.tsx       ← ?header=&footer=             T8
  pages/{realestate,interior,restaurant,stay,clinic,education}.ts               T16
  pages/pages.test.ts                             ← không hai trang cùng thứ tự khối  T16
  public/samples/{6 ngành}/*.webp · sample-images.json                          T15
Docs/component-refs/{hero-centered,hero-slider,gallery-carousel,gallery-coverflow}.md   T9
Docs/tasks/WEBSITE-012/registry-diff.md · gate.md · changelog.md                T9, T17
```

## 9. Session S0: Quy trình tham chiếu (làm ngay)

### T1: Phiếu tham chiếu + khuôn spec (#135)

- [x] `Docs/component-refs/README.md`: quy trình 6 bước (F1), chỗ để ảnh (`C:\WorkSpace\MyProject\References\{tên}\`), quy tắc
  "làm lại theo ý tưởng, không chép code/ảnh/thương hiệu", cách gọi skill.
- [x] `Docs/component-refs/_template.md`: phần **người điền** (tên, nguồn link, ảnh desktop/mobile — đường dẫn ngoài repo,
  thích điểm gì, bỏ gì, hiệu ứng tả bằng lời, ngành dùng, nội dung shop nhập) và phần **agent viết** (Spec: type + key biến thể,
  label, `description` theo #122, `usesProps`, prop mới với kind trong 12 PropKind + preset trong `config/image-presets.json`,
  primitive dùng, bố cục theo container query, hành vi khi chưa JS / sau hydrate / giảm chuyển động / bàn phím, a11y, ca fixture,
  ảnh hưởng site đang chạy) và phần **người duyệt** (đạt/sửa, ngày).
- [x] `pnpm check:docs` xanh.
- [x] Commit `docs(component-refs): phiếu tham chiếu + khuôn spec (WEBSITE-012 T1, #135)`

### T2: Skill `component-from-reference`

- [x] `.claude/skills/component-from-reference/SKILL.md` (frontmatter `name`, `description` tiếng Việt có câu kích hoạt: "làm
  component giống cái này", "tham chiếu", link/ảnh một UI muốn làm theo). Các pha: đọc phiếu (thiếu "thích/bỏ" ⇒ hỏi) → xem ảnh
  (Read) hoặc chụp link (`shoot-url.mjs`) → đối chiếu biến thể đã có (tránh trùng) → viết Spec vào phiếu → **dừng chờ duyệt**
  (đổi Registry ⇒ `registry-diff.md` đề xuất viết tay; `gen:registry` + `registry:lock` sau khi duyệt) → code theo invariant của
  `packages/builder-components/CLAUDE.md`, TDD → `shoot.mjs` 2 phong cách × 1440/375 → báo cáo đặt ảnh lab cạnh ảnh tham chiếu.
- [x] `references/spec-checklist.md`: checklist rà spec (isomorphic, giảm chuyển động, bàn phím, R1, preset, container query,
  không rẽ nhánh theo phong cách, chỉ primitive đọc recipe).
- [x] Thử khô: chạy skill trên một phiếu mẫu (vd Hero căn giữa) tới bước Spec, không code; sửa skill theo chỗ vấp.
- [x] Commit `feat(skills): component-from-reference (WEBSITE-012 T2, #135)`

### T3: Chụp link tham chiếu

- [x] Test trước `apps/lab/scripts/shoot-url.test.mjs`: chỉ nhận `http(s)://`; ra `{out}/{tên}/{tên}__1440.png`, `__375.png`; URL lỗi ⇒ thoát mã 1, báo rõ.
- [x] FAIL → `apps/lab/scripts/shoot-url.mjs <url> --name <tên> [--out C:/WorkSpace/MyProject/References]` (Playwright, full page) → PASS.
- [x] `apps/lab/CLAUDE.md`: mục "Chụp tham chiếu".
- [x] Commit `feat(lab): chụp trang tham chiếu cho quy trình component (WEBSITE-012 T3)`

## 10. Session S1: Nền (sau khi gate-s1 WEBSITE-011 "đạt")

### T4: Gallery lên primitive
- [ ] Mốc: `node apps/lab/scripts/shoot.mjs --frames 1440,375` lưu trước khi sửa.
- [ ] Test trước `gallery.test.tsx`: dùng `Heading`/`Media`/`Grid`; không `text-2xl`, `grid-cols-N` cứng; Gallery02 giữ cuộn ngang.
- [ ] FAIL → dựng lại `Gallery01`, `Gallery02`, `gallery-parts.tsx` → PASS. Props/preset/`usesProps` không đổi.
- [ ] So ảnh với mốc: liệt kê từng ảnh khác + lý do (như WEBSITE-011 T5).
- [ ] Commit `refactor(builder-components): Gallery dựng bằng primitive (WEBSITE-012 T4)`

### T5: Testimonials lên primitive
- [ ] Test trước: gỡ `Testimonials/Testimonials01`, `Testimonials/Testimonials02` khỏi `VIEWPORT_DEBT` (đỏ ngay).
- [ ] FAIL → dựng lại `testimonials-block.tsx` bằng `Card`/`Grid`/`Text`, container query → PASS.
- [ ] So ảnh với mốc như T4.
- [ ] Commit `refactor(builder-components): Testimonials dựng bằng primitive (WEBSITE-012 T5)`

### T6: Primitive `Carousel` (#133)
> ✅ Đã làm sớm ở WEBSITE-013 (2026-12-31) — xem [`changelog.md`](../WEBSITE-013/changelog.md). Không làm lại.

- [ ] Test trước `primitives/carousel.node.test.tsx` (SSR, không window): dải `role="region"` + `aria-roledescription="carousel"`,
  mỗi ô `role="group"`, class scroll-snap; **không** render nút điều hướng ở SSR (R2).
- [ ] Test trước `primitives/carousel.test.tsx` (jsdom): sau mount hiện nút trước/sau + chấm; phím ←/→ chuyển; `autoplay` chạy theo
  timer giả; dừng khi hover/focus/`visibilitychange` ẩn (R3); `prefers-reduced-motion` ⇒ không tự chạy; 1 ô ⇒ không điều hướng (R4).
- [ ] Test trước `theme-vars.node.test.tsx`: không file `src/*/*.tsx` nào gọi `useEffect`/`useLayoutEffect` (hook chỉ trong `primitives/`).
- [ ] FAIL → `primitives/carousel.tsx` (track scroll-snap + hook sau hydrate, `window` chỉ trong effect với comment miễn #23 như
  [anchor.tsx:37](../../../packages/builder-renderer/src/anchor.tsx#L37)) → PASS. `builder-renderer/tests/ssr-hydrate.test.tsx` thêm ca carousel.
- [ ] Commit `feat(builder-components): primitive Carousel, chạy được khi chưa có JS (WEBSITE-012 T6, #133)`

### T7: Biến thể Header/Footer (#134)
- [ ] `packages/builder-renderer/src/chrome-variants.ts`: `HEADER_VARIANTS = { classic, centered, split, overlay }`,
  `FOOTER_VARIANTS = { simple, columns }` (const object + union, #19), tên tiếng Việt.
- [ ] Test trước `site-layout.test.tsx`: không truyền kiểu ⇒ HTML y như hiện tại (R1, so chuỗi); mỗi kiểu header có bố cục đúng
  (logo giữa; menu chia hai bên logo với số mục lẻ — R7; overlay có lớp nền đảm bảo AA và thành nền đặc ở màn hẹp — R5); footer
  `columns` có cột tên/mô tả, menu, liên hệ; menu di động giữ nguyên ở mọi kiểu.
- [ ] FAIL → `site-layout.tsx` nhận `header?`, `footer?`; kiểu mới dùng primitive + `vs-*`, kiểu `classic`/`simple` giữ nguyên code cũ → PASS.
- [ ] `ssr-hydrate.node.test.tsx` snapshot không đổi.
- [ ] Commit `feat(builder-renderer): biến thể Header/Footer cho SiteLayout (WEBSITE-012 T7, #134)`

### T8: Lab chọn Header/Footer + kết thúc S1
- [ ] Test trước `route.test.ts`: `?header=centered&footer=columns` áp cho `#/site` và `#/p/…`; giá trị lạ ⇒ trống (dáng cũ); khứ hồi.
- [ ] FAIL → `route.ts`, `toolbar.tsx` (2 ô chọn), `app.tsx`; `LabPage` thêm `header?`, `footer?` → PASS.
- [ ] `pnpm build && pnpm test`; `shoot.mjs --site --frames 1440,375` mỗi kiểu header × footer → mở ảnh xem.
- [ ] `changelog.md` mục S0–S1.
- [ ] Commit `feat(lab): chọn kiểu Header/Footer (WEBSITE-012 T8)`

## 11. Session S2: Biến thể Registry (dùng skill `component-from-reference`)

### T9: Spec + Registry diff → **người duyệt**
- [ ] 4 phiếu `Docs/component-refs/{hero-centered,hero-slider,gallery-carousel,gallery-coverflow}.md` (người đưa tham chiếu nếu có;
  không có thì agent tìm 2–3 link, ghi rõ mức kiểm chứng như moodboard WEBSITE-011) + mục Spec.
- [ ] Manifest: `Hero03` (căn giữa), `Hero04` (slider — prop mới danh sách ảnh, preset `1600x900,cover`), `Gallery03` (carousel — prop
  mới `autoplay` boolean, mặc định tắt), `Gallery04` (coverflow). Mỗi biến thể có `description` theo #122.
- [ ] `Docs/tasks/WEBSITE-012/registry-diff.md`: diff manifest **đề xuất viết tay** (key, label, description, prop mới + kind/preset/mặc định, `usesProps`) + lý do "chỉ thêm". Chưa sửa manifest, chưa `gen:registry` — `gen:registry` đòi có file component, không tạo file giữ chỗ (ruling S0 T2, 2026-12-22).
- [ ] **DỪNG** — người duyệt spec + `registry-diff.md`.
- [ ] Commit `docs(component-refs): spec Hero03/04, Gallery03/04 + registry-diff đề xuất (WEBSITE-012 T9)`

### T10: Hero03 căn giữa · T11: Hero04 slider · T12: Gallery03 carousel · T13: Gallery04 coverflow
Mỗi task:
- [ ] Sửa manifest theo spec đã duyệt + file component cùng lúc → `pnpm gen:registry` (check-additive xanh) → `pnpm registry:lock`; ghi phần "đã sinh" vào `registry-diff.md`.
- [ ] Fixture `default` lấp đủ `usesProps` (`fixtures.test.ts`) + ca biên (1 ảnh, 0 ảnh, chữ dài).
- [ ] Test trước trong `{hero,gallery}.test.tsx` theo Spec đã duyệt: dùng primitive (Carousel cho T11–T13), container query,
  R4 (T11, T12), R6 (T13: màn hẹp / giảm chuyển động ⇒ phẳng).
- [ ] FAIL → component → PASS; `shell-coverage`, `theme-vars` xanh.
- [ ] (T10) cho `shoot.mjs --styles` chạy được cùng `--only` (hiện chỉ đi với `--pages` — phát hiện S0 T2).
- [ ] `shoot.mjs --only {Type} --frames 1440,375,narrow` + 2 phong cách trên trang mẫu → mở ảnh, đặt cạnh tham chiếu trong báo cáo.
- [ ] Commit `feat(builder-components): {Variant} {mô tả} (WEBSITE-012 T{n})`

### T14: Kết thúc S2
- [ ] `pnpm build && pnpm test`; `pnpm gen:registry` không đổi gì thêm; `changelog.md` mục S2.

## 12. Session S3: Trang mẫu ngành

### T15: Nhập 6 bộ ảnh
- [ ] `pnpm lab:import-images C:/WorkSpace/MyProject/Images --kit {realestate,interior,restaurant,stay,clinic,education}` (từng bộ);
  ghi ảnh lệch tỉ lệ > 20% vào `gate.md`; tổng dung lượng.
- [ ] `lab-context.test.ts` (≤ 250 KB) xanh. Commit `feat(lab): ảnh mẫu 6 ngành (WEBSITE-012 T15, #132)`

### T16: 6 trang mẫu, mỗi trang một khuôn
- [ ] Test trước `apps/lab/src/pages/pages.test.ts`: mọi trang render; mọi `imageId` có trong `image-library.json`; **không hai trang có
  cùng dãy `type/variant`**; mỗi trang ghi `targetStyle` (phong cách đích của bộ ảnh).
- [ ] FAIL → `pages/{realestate,interior,restaurant,stay,clinic,education}.ts`: thứ tự khối, kiểu header/footer, biến thể khác nhau theo
  ngành; nội dung tiếng Việt thật; `defaultStyle` tạm `elegant`/`modern` → PASS.
- [ ] Commit `feat(lab): trang mẫu 6 ngành (WEBSITE-012 T16)`

### T17: Kết thúc → cổng mắt
- [ ] `pnpm build && pnpm test`; `pnpm check:docs`.
- [ ] `shoot.mjs --pages spa,realestate,interior,restaurant,stay,clinic,education --styles elegant,modern --frames 1440,375` → mở ảnh xem.
- [ ] `Docs/tasks/WEBSITE-012/gate.md`: lệnh mở lab, đường dẫn từng trang, checklist (mỗi trang khác khuôn; khối tương tác chạy khi
  có/không JS, giảm chuyển động; header/footer), chỗ ghi kết luận. `changelog.md` mục S3.
- [ ] **DỪNG**, báo người.

## 13. Đóng task (trước Gate 2)

- [ ] `changelog.md` đủ S0–S3 · `change-reviewer` · `review.md` (kèm "Ma sát quy trình", nhất là về skill mới).
- [ ] #133–#135 ở `DesignIdeal/DECISIONS.md`: đổi trạng thái sang "đã code".
- [ ] `packages/builder-components/CLAUDE.md`: thêm invariant "hook tương tác chỉ trong primitive" (máy giữ: T6); `apps/lab/CLAUDE.md`: route `header/footer`, trang mẫu ngành, chụp tham chiếu.
- [ ] Không có Testcontainers ⇒ không cần `Docs/DOCKER-TEST-DEBT.md`.

## 14. Giả định tôi đã tự đặt (chưa hỏi, cần duyệt)

| # | Giả định | Vì sao | Nếu sai thì |
|---|---|---|---|
| A1 | Header có 4 kiểu, footer 2 kiểu (như danh sách người duyệt) | Theo đề xuất người đã đồng ý | Thêm kiểu = thêm khoá trong `chrome-variants.ts` |
| A2 | Hero slider = biến thể mới `Hero04` với prop danh sách ảnh mới, không sửa Hero01 | Registry chỉ thêm, không đổi hành vi biến thể đã phát hành | Gộp vào Hero01 = đổi hành vi site đang chạy |
| A3 | Gallery carousel và coverflow là 2 biến thể mới; Gallery02 (cuộn ngang) giữ nguyên | R1; Gallery02 đang dùng trên site | Thêm scroll-snap vào Gallery02 thì đổi cảm giác cuộn trên site thật |
| A4 | Testimonials dạng slide để WEBSITE-013 dù primitive Carousel đã có | Người xếp nó vào nhóm 6 khối mới | Kéo vào S2 rẻ (dùng lại Carousel) |
| A5 | `shoot-url.mjs` chụp trang công khai chỉ để xem, ảnh lưu ngoài repo | Tránh commit ảnh bản quyền | — |
| A6 | Không dùng Motion/Radix cho carousel (#127 cho phép nhưng không bắt buộc) | CSS scroll-snap + hook nhỏ đủ; bundle site nhẹ | Coverflow cần mượt hơn ⇒ cân nhắc Motion qua primitive (#127) |
| A7 | Nhánh: plan trên `feature/WEBSITE-012-plan` tách từ `feature/WEBSITE-011-S1` (code dựa trên S1 chưa merge) | S1 chưa vào master | Merge S1 trước thì rebase plan lên master |
