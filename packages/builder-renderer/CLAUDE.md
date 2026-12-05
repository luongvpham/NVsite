# builder-renderer — vsite

> **Cần nền thiết kế?** `05` §6 (shape Component Tree), §11 (Operations Engine) · `07` (manifest,
> ⚠️ đã code — đọc `Docs/tasks/BOOTSTRAP-002/changelog.md` kèm).
> Quyết định `#N` → `DesignIdeal/DECISIONS.md`. Trạng thái tài liệu: `DesignIdeal/00-INDEX.md` §2.

## Invariant — vi phạm là bug, không phải lựa chọn phong cách

1. KHÔNG hardcode `href`. Luôn `ctx.resolveUrl(link)`. (#11)
2. KHÔNG nối chuỗi URL ảnh. Luôn `ctx.resolveImage(imageId, preset)`. (#53)
3. KHÔNG dùng `window`/`document` trong logic render chính — chỉ trong effect sau hydrate. Renderer phải chạy được server-side. (#23)

Sửa manifest, prop kind, binding source (kể cả cấm `"Review"`) → luật nằm ở
`packages/builder-components/CLAUDE.md`.

## API (WEBSITE-003, #103)

- `RenderTree({ tree, decorateNode?, basePath?, locale?, defaultLocale?, pages? })` — có `pages` (`SitePageRef[]`) thì
  bọc context với `resolveUrl` thật (`createResolveUrl` ở `builder-components/src/site-url.ts`); không có thì giữ context bên ngoài.
  URL = `basePath` + (`/{locale}` khi ≠ `defaultLocale`) + `/{slug}`; trang chủ `…/`; `NotFound`/trang đã xoá → `#`.
  `basePath = ''` trên site thật; khác `''` chỉ ở preview Portal. `matchSiteUrl` là nghịch đảo (preview tra href → trang).
- `SiteLayout` (Header/Footer) nằm **ngoài** Component Tree, không có manifest. Năm © truyền qua props — không đọc đồng hồ khi render (R3).
  Header/footer bọc `ChromeShell` (WEBSITE-010 T7, #124) — cùng `Container` mặc định với `BlockShell` ⇒ thẳng mép khối; **không**
  thêm `px-*` riêng (`src/site-layout.test.tsx` so class với `BlockShell` và chặn `px-*` khác gutter). `NAV_CSS` + `@media` menu là viewport thật, giữ.
- **Anchor `#nodeId` (WEBSITE-005, G3):** `decorateWithAnchor` (`src/anchor.tsx`) truyền vào `decorateNode` bọc node bằng wrapper `id={nodeId}` (`display: contents`); `useAnchorScroll()` cuộn tới nội dung của node khớp `location.hash` sau hydrate và mỗi lần `hashchange` (hash hỏng → dùng giá trị thô; wrapper không có `firstElementChild` → no-op). `window`/`document` chỉ nằm trong effect của hook, không trong render (#23). `apps/web` dùng cặp này; Portal (xem trước — `apps/portal/src/components/website/site-preview.tsx`) cũng dùng `decorateWithAnchor` (WEBSITE-006).
- Test: `tests/ssr-hydrate.node.test.tsx` (snapshot SSR ở Node) + `tests/ssr-hydrate.test.tsx` (hydrate không lệch).

## Ranh giới kiến trúc

- `builder-renderer` **không** import `builder-core` — phải chạy được ở `apps/web` (chỉ render, không có Operations Engine).
- `packages/` không import từ `apps/` — ESLint chặn (WEBSITE-003 T3).
