# apps/lab — vsite

> Lab dựng/xem/chụp UI của component builder (#126, WEBSITE-010). Luật của component: `packages/builder-components/CLAUDE.md`.
> Quyết định `#N` → `DesignIdeal/DECISIONS.md`. Không mở `DesignIdeal/0*.md` cho việc ở đây.

Vite nhỏ, **không** router, **không** API. Render qua `RenderTree` thật của `builder-renderer` + fixtures + `RenderContext`
mock — cùng đường render với `apps/web`, nên khối đúng ở lab là đúng trên site.

## Chạy

```bash
pnpm --filter @vsite/lab dev                                  # http://localhost:5180
node apps/lab/scripts/shoot.mjs --only Hero,FeatureGrid       # chụp ⇒ apps/lab/.shots/
node apps/lab/scripts/shoot.mjs --frames 375,narrow --themes a --editing --nested --site
node apps/lab/scripts/shoot.mjs --only SiteLayout --frames 375,1440       # chỉ #/site; --only tên lạ ⇒ lỗi
node apps/lab/scripts/shoot.mjs --pages spa --styles elegant,modern --frames 1440,375   # chỉ trang mẫu × phong cách
node apps/lab/scripts/shoot.mjs --only Hero --out hero-theme  # ⇒ .shots/hero-theme/, không xoá ảnh lượt khác
pnpm lab:previews [--only Hero]                               # ảnh xem trước (#137) ⇒ packages/builder-components/previews/
pnpm --filter @vsite/lab exec playwright install chromium     # một lần trên máy mới
```

**Người review component:** mở `http://localhost:5180` ⇒ mục lục `#/` (mọi component) ⇒ `#/t/{Type}/{fixture}`: mọi variant
xếp dọc, mỗi variant có mô tả manifest + chip "Thành phần" (mờ = bộ dữ liệu đang chọn để trống) + khối thật. Đổi
"Bộ dữ liệu"/"Theme"/"Khung"/"editing" ở toolbar. Ca `default` phải lấp đủ thành phần mọi variant (`fixtures.test.ts` giữ).

Hash route (`src/route.ts`): `#/` (mục lục), `#/t/{Type}/{fixture}` (mọi variant của một component), `#/c/{Type}/{Variant}/{fixture}?theme=a|b&frame=375|768|1440|narrow&editing=0|1&nested=0|1`,
`#/all` (mọi variant, ca `default`), `#/site` (SiteLayout + vài khối), `#/p/{page}` (trang mẫu nhiều khối trong SiteLayout, `src/pages/`; hiện có `spa`). `narrow` = cột 360px giữa trang 1440px — mô phỏng
khối trong cột hẹp / canvas editor hẹp hơn cửa sổ (container query đổi theo khối, không theo cửa sổ).

**Phong cách (WEBSITE-011):** `?style=none|elegant|modern` áp cho MỌI view; `resolveDesign` đặt style + `data-vs-*` trên cùng phần tử gốc trang (`src/styles.ts`). `none` (mặc định, cả khi thiếu/lạ) = theme a/b như cũ. Có phong cách ⇒ dùng bảng màu/phông của chính phong cách, ô Theme không có tác dụng. Link "Trang spa" ở toolbar dẫn vào với phong cách mặc định của trang (`defaultStyle`, `elegant`). Trang mẫu dùng `imageId` `spa/{vị-trí}` theo `Docs/tasks/WEBSITE-011/image-library.json`.

## Nhập ảnh mẫu

Ảnh thật theo bộ ngành (#132): PNG gốc nằm NGOÀI repo (`{thư-mục-gốc}/{bộ}/{vị-trí}.png`, tên theo `Docs/tasks/WEBSITE-011/image-library.json`).

```bash
pnpm lab:import-images C:/WorkSpace/MyProject/Images         # mặc định --kit spa
pnpm lab:import-images <gốc> --kit spa --quality 82 [--out dir] [--manifest file] [--library file]
```

- Mỗi ảnh CẮT giữa (cover) về đúng tỉ lệ đích rồi mới thu nhỏ: cạnh dài ≤ 1600 (16:9, 21:9) / ≤ 1000 (còn lại), không phóng to. WebP chất lượng 82, tự hạ đến khi ≤ 250 KB/file (`lab-context.test.ts` giữ).
- Ghi `public/samples/{bộ}/{vị-trí}.webp` + `src/sample-images.json` (id đã sắp xếp = mọi WebP đang có). `labResolveImage`: id có trong file đó ⇒ `/samples/{id}.webp`, không có ⇒ SVG theo tỉ lệ (R6).
- In: ảnh gốc lệch tỉ lệ > 3% (kèm %), cảnh báo riêng > 20% (cắt giữa có thể mất chủ thể — xem tay), P1 còn thiếu, tổng dung lượng.
- Tên file không có trong `image-library.json` ⇒ báo, **cả lần chạy dừng trước khi ghi gì**, thoát mã 1 (R6).
- Chỉ commit WebP + `sample-images.json`; **không bao giờ commit PNG gốc**.

## Chọn icon, ảnh nền có sẵn

Làm trang mẫu, demo hay fixture cần hình minh hoạ hoặc ảnh nền ⇒ đọc [`apps/image_template/INDEX.md`](../image_template/INDEX.md)
**trước khi** để ảnh giữ chỗ hoặc tự vẽ: mỗi ảnh có mô tả, cỡ px, dung lượng, màu, chỗ đặt chữ (không cần mở ảnh để đo), kèm luật chọn và lệnh nhập vào `public/samples/template/`.

## Thêm fixture

Fixture nằm **cạnh component**, không ở lab: `packages/builder-components/src/<comp>/<comp>.fixtures.ts`, gom ở
`src/fixtures.ts` (`FIXTURES`, `fixturesFor`). Bắt buộc có ca `default`; test `theme-vars`/`shell-coverage` cũng đọc từ đây.
`src/fixtures.ts` **không** export từ `src/index.ts` (fixture không được vào bundle `apps/web`) — lab import theo đường dẫn
`@vsite/builder-components/src/fixtures`. `imageId` chứa `light` ⇒ ảnh mẫu sáng (đo chữ trắng trên ảnh).

## Đọc report

`shoot.mjs` ghi `.shots/report.json` + `.shots/contact-sheet.html` (hàng = khối · fixture, cột = khung · theme). Ô **viền
đỏ** = tràn ngang (`scrollWidth > clientWidth` ở `<html>` hoặc một `[data-vs-shell]`) hoặc console error/warning. Thoát mã 1
khi có ô đỏ. **Mở ảnh ra xem** — report không bắt được chữ xấu, dấu bị cắt, tương phản kém.

## Đo tương phản chữ trên ảnh

`MSYS_NO_PATHCONV=1 node apps/lab/scripts/contrast.mjs "#/c/Hero/Hero01/lightImage" "#/c/Hero/Hero01/lightImage?frame=375"` —
ẩn chữ, chụp, báo tỉ lệ chữ trắng / điểm nền sáng nhất (p100) và p95 cho từng `h1/h2/p` (bỏ nút). WCAG: chữ lớn ≥ 3,
chữ thường ≥ 4.5. (`MSYS_NO_PATHCONV=1` chỉ cần trong Git Bash — nó biến `#/c/…` thành đường dẫn Windows.)

## Ranh giới

- Không import `@vsite/builder-core`, `@vsite/api-sdk` — ESLint chặn (block `apps/lab/**` ở `eslint.config.mjs`).
- Ảnh mẫu mặc định là SVG tự vẽ (`scripts/gen-samples.mjs` ⇒ `public/samples/*.svg`); ảnh thật theo bộ ngành là WebP ở `public/samples/{bộ}/` (mục "Nhập ảnh mẫu"). Không ảnh có bản quyền; không commit PNG gốc.
- Font của theme tự host qua `packages/theme-engine/src/fonts.css` (#130, WEBSITE-011 T1); `shoot.mjs` cảnh báo khi `document.fonts.check` = false.

## Chụp tham chiếu

`node apps/lab/scripts/shoot-url.mjs <url> --name <slug> [--out C:/WorkSpace/MyProject/References] [--hide <selector>]…` — chụp full page ở 1440 và 375
(Playwright, cùng cách dựng với `shoot.mjs`) ⇒ `{out}/{slug}/{slug}__1440.png` và `__375.png`. Chỉ nhận `http(s)://`; `--name` là slug
(chữ thường, số, gạch ngang). `--hide` (lặp lại được) ẩn banner cookie/quảng cáo che khối. Ảnh ở **ngoài repo** (mặc định `References\`; `--out` trong repo ⇒ lỗi), không commit. Quy trình tham chiếu → phiếu component:
[`Docs/component-refs/README.md`](../../Docs/component-refs/README.md). Test chạy offline (server `127.0.0.1` dựng trong test).
