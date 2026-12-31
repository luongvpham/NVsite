# apps/portal — vsite

> **Cần nền thiết kế?** Vào `DesignIdeal/00-INDEX.md` trước (§2 nói file nào còn tin được), đừng mở
> thẳng file `0*.md`. Quyết định `#N` → `DesignIdeal/DECISIONS.md`.
> Phạm vi này hay cần: `01` §5.2 (quản trị shop) · `05` (builder, Phase 2) · `03` §7 (phân giải role
> theo domain). Task chỉ sửa UI/CSS thì **không cần đọc gì**.
>
> ⚠️ **Màn "Khách hàng" của shop:** Portal **không bao giờ** serialize thẳng entity `User` ra
> response — phải có DTO riêng cho góc nhìn shop. Đọc bảng hai cột ở `03` §3.3 trước khi làm màn đó.

**CSR thuần** — Vite + TanStack Router (Quyết định #22, #23). Portal luôn sau login, không cần SEO:
**không** cài TanStack Start, không viết code phòng hờ cho SSR.

Domain: `admin.vsite.vn/*` (Quyết định #25) — origin riêng biệt hoàn toàn với `apps/web`.

---

## Phạm vi theo Phase

| Phase 1 | Phase 2 |
|---|---|
| Quản lý **tin đăng** (`Listing`) | Dịch vụ (`Service`) |
| Xem **lead** và thống kê cơ bản | Hàng hoá (`Product`) |
| **Phản hồi đánh giá** (`Review`) | **Website Builder** — route `/website` |
| Hồ sơ shop | Thư viện media (`MediaAsset`) |

**Website Builder không phải app riêng** — nó là một route bên trong portal, vì bản chất cũng là công cụ quản trị (Quyết định #22). Phần *output* của builder (website khách xem) nằm ở `apps/web`.

Website Builder đã bắt đầu (WEBSITE-002, Bước 5b): route `/shops/$shopId/website…` có từ F1. Vẫn chỉ cài thư viện đúng lúc task cần (`dnd-kit` ở F7, `Lexical` ở F10); `immer`/`zundo` nằm ở `packages/builder-core`, **không** cài thẳng vào portal.

---

## Quyền và phản hồi đánh giá

Shop **phản hồi** đánh giá qua portal, cần audience `vsite-portal` + role `Owner`/`Manager` tại shop đó. Đây là thao tác quản trị.

Shop **không** viết được `Review` (việc đó cần audience `vsite-main`) và **không** có quyền gỡ đánh giá — chỉ báo cáo vi phạm.

---

## API

```
contracts/openapi/*.json  ──pnpm gen:api (Orval)──→  packages/api-sdk/
```

- **Không sửa tay `packages/api-sdk/src/generated/`.**
- Mọi API dưới `/api` (Quyết định #91), dev proxy một mục `/api` ở `vite.config.ts`. **Đừng** thêm proxy
  theo tên route (`/shops`, `/auth`…) — đè lên route SPA cùng tên của Portal.
- Tên hàm/hook lấy từ `operationId` của contract (`useListShops`, `useGetShop`, `useUploadToLibrary`…),
  không theo path. MSW handler trong test dùng URL `/api/...`.
- Contract sai hoặc thiếu → **DỪNG và báo**.
- Code với **MSW mock trước**, bật API thật ở bước integration.
- Access token giữ **trong memory**, không dùng `localStorage` (Quyết định #3). Refresh qua Axios interceptor tự viết.

---

## State (Quyết định #20)

| Loại | Sở hữu bởi |
|---|---|
| Server state (listing, lead, review, hồ sơ shop) | **TanStack Query** |
| Client / UI state (modal, bước wizard, filter chưa submit) | **Zustand** |
| *(Phase 2)* Component Tree draft, selection trong builder | **Zustand** + `zundo` cho undo |

**KHÔNG copy dữ liệu từ Query vào Zustand.** Thấy cần làm vậy nghĩa là thiết kế đang sai.

---

## Khung màn hình (WEBSITE-016)

- Mọi màn sau đăng nhập nằm trong `src/components/shell/app-shell.tsx`. Route khai `staticData.crumbs` (đường dẫn ở thanh trên);
  màn tự chiếm cả cửa sổ (editor) khai `staticData.fullscreen: true`.
- Thân màn dùng `PageLayout` (tiêu đề, nút chính, độ rộng) — đừng tự dựng `<main>` + `<h1>`. Màn mới trong shop thì thêm mục ở
  `shop-sidebar.tsx`; màn chỉ Owner vẫn phải bọc `OwnerOnlyGate`.
- Màu và phông của Portal ở `src/styles/app.css` (`@theme`), không sửa `packages/theme-engine/src/tokens.ts` (dùng chung `apps/web`).
  Nút, thẻ, menu, popover, dialog lấy từ `@vsite/ui`; không import `radix-ui` thẳng vào portal (#138).

## Editor và sửa trực tiếp trên trang (WEBSITE-016)

- `editor-shell.tsx` giữ trạng thái phiên; canvas là `builder-renderer` thật; mọi công cụ vẽ ở `canvas-overlay.tsx`, **ngoài** cây render để không
  thừa hưởng phông/màu của shop. Đừng đặt nút hay nhãn của Portal vào trong khối.
- Sửa tại chỗ đi qua `InlineEdit` (`src/lib/inline-edit/`): khối khai chỗ sửa bằng `data-vs-edit` (#136, luật 15 ở `packages/builder-components/CLAUDE.md`),
  loại control lấy từ `propertyPanel`. Khối mới khai đúng là sửa được ngay, **không** viết code riêng theo loại khối ở portal.
- Thêm/xoá mục của danh sách ngay trên trang: khối khai gốc từng mục bằng `data-vs-item`; nội dung mẫu ở `src/lib/new-list-item.ts` (khối mới có danh sách
  mà quên khai ⇒ test đỏ).
- Code nào cần cây mới nhất (xuất bản, xem trước, rời trang) phải gọi `inlineEdit.commit()` trước — chữ đang gõ chưa nằm trong cây.
- Không `dispatch` khi đang gõ chữ thường: React vẽ lại sẽ làm nhảy con trỏ.
- **Máy giữ:** `-editor-layout`, `-editor-inline`, `src/lib/inline-edit/*.test.ts`. Con trỏ, focus và Lexical thì jsdom không kiểm được — mở trình duyệt thật.

## Quy ước

- TypeScript **strict**. Enum dùng `const object + union type`, không dùng `enum` của TS (#19).
- Bảng dữ liệu dùng TanStack Table.
- Validation dùng Zod schema **sinh từ contract**.
- Error message map từ `error_code` trong ProblemDetails.
- Mọi màn hình có dữ liệu: **loading · error · empty** đủ cả ba.

---

## Phạm vi ghi

| | |
|---|---|
| ✅ Được ghi | `apps/portal/**` · `packages/ui` · `packages/shared` · `packages/theme-engine` |
| ❌ Cấm ghi | `packages/api-sdk/**` (generated) · `backend/**` · `contracts/**` · `config/**` · `DesignIdeal/**` |

*(Website Builder mở thêm: `packages/builder-core` (state + Operations Engine — **đã tạo**, WEBSITE-002 F4, xem
`packages/builder-core/CLAUDE.md`), `packages/builder-components`, `packages/ai-agent` (prompt, tool schema — chưa tạo).
`builder-core` và `ai-agent` **chỉ** dùng bởi portal, không phải `apps/web`; ESLint chặn `builder-renderer`/
`builder-components`/`apps/web` import `builder-core`. Xem `DesignIdeal/ai-agent-development-workflow.md` §11.)*

## Reserved routes

Import `config/reserved-routes.json` build-time. Nguồn duy nhất, không viết tay danh sách thứ hai (Quyết định #24).
