# builder-components — vsite

> **Cần nền thiết kế?** `DesignIdeal/07-component-manifest-schema.md` là tài liệu của package này —
> ⚠️ **đã code, có lệch có chủ đích**, đọc `Docs/tasks/BOOTSTRAP-002/changelog.md` kèm.
> Quyết định `#N` → `DesignIdeal/DECISIONS.md` (#43, #59–#67 thuộc phạm vi này).
> Trạng thái mọi tài liệu: `DesignIdeal/00-INDEX.md` §2.

## Invariant — vi phạm là bug, không phải lựa chọn phong cách

1. KHÔNG sửa file trong `generated/`. Sửa `registry/*.manifest.ts` rồi chạy `pnpm gen:registry`. (#17)
2. KHÔNG thêm/xoá/đổi kiểu prop đã phát hành trong một manifest đang tồn tại. Đổi phá vỡ →
   variant hoặc type mới. `check-additive` (chạy trong `gen:registry`, pre-commit hook và CI) sẽ fail
   build khi vi phạm rule ở `DesignIdeal/07-component-manifest-schema.md` §5. (#43, #62)
   **Thêm type/variant/prop mới → `pnpm registry:lock` rồi commit `registry.lock.json` cùng manifest.**
   `gen:registry` KHÔNG tự cập nhật lock (chỉ cảnh báo); CI/pre-commit fail khi lock thiếu hoặc chưa phủ
   phần mới. `registry:lock` từ chối ghi khi đang vi phạm — không sửa lock để lách (TOOLING-001).
   Lock giờ bảo vệ thêm: `acceptsChildren`, `allowedChildTypes`, `link.allowKinds`, `binding.sources`.
   Test đột biến của `gen-registry` chạy trên bản sao tạm (`VSITE_REGISTRY_DIR`…, `scripts/lib/paths.ts`)
   — **không bao giờ** sửa `registry/` thật trong test.
3. KHÔNG thêm `PropKind` thứ 13 vào `meta/prop-kinds.ts` khi viết component thường. 12 kind (text,
   richText, number, boolean, select, color, image, icon, link, list, group, binding) là tập đóng —
   thêm kind mới là quyết định tầng framework, cần review riêng, không tự quyết trong lúc thêm
   component. (#63)
4. `list` không được lồng `list` trực tiếp — `ListPropDef.itemProps` chỉ nhận `NonListPropDef`
   (enforce trong `meta/manifest-schema.ts`, không phải quy ước tự nhớ).
5. KHÔNG khai `binding.sources` chứa `"Review"`. Không tồn tại trong `config/binding-sources.json`
   và bị hard-fail riêng trong `gen-registry.ts` (`checkPropInvariants`) — tách biệt khỏi việc check
   whitelist, nên thêm `"Review"` vào chính whitelist đó cũng không né được. (#65, 01 §7)
6. KHÔNG khai `image.preset` ngoài `config/image-presets.json`, `richText.profile` ngoài
   `config/sanitize-profiles.json` — cả hai bị check chéo (§6.1) và fail cứng nếu không khớp.
7. Preset ảnh (`ctx.resolveImage(imageId, preset)`) và profile sanitize
   (`sanitizeRichText(html, profile)`) trong component (`src/*/​*.tsx`) là **hardcode riêng biệt**
   với giá trị khai trong manifest tương ứng — codegen KHÔNG buộc hai nơi này khớp nhau (nợ kỹ
   thuật đã biết, xem `Docs/tasks/BOOTSTRAP-002/review.md`). Khi đổi preset/profile trong manifest,
   phải tự đổi cả trong component, không có gì báo lỗi nếu quên.
8. KHÔNG import `resolveImage`/`resolveUrl` từ đâu khác ngoài `useRenderContext()` — không hardcode
   nối chuỗi URL ảnh hay `href`. (#11, #53)
9. KHÔNG tạo migration/entity trong package này — package thuần build-time, không đụng database.

10. Lexical (`lexical`, `@lexical/*`) chỉ nằm trong `src/rich-text-editor/` và chỉ vào bundle qua `import()` động của
    `Inspector` — `apps/web` import package này để render nên một import tĩnh lọt vào là kéo cả Lexical vào bundle khách xem.
    `tests/lexical-isolation.test.ts` giữ ranh giới; toolbar của editor suy ra từ `config/sanitize-profiles.json`
    (`toolbarCapabilities`), không viết tay danh sách thẻ. `<fieldset disabled>` không khoá `contenteditable` — control tự tắt qua prop `disabled`.

**Khung giao diện (WEBSITE-010, #124–#126).** Primitives ở `src/primitives/` — dùng lại, đừng viết bản thứ hai.

11. Mọi variant có gốc là `BlockShell` (3 prop khung `background`/`paddingY`/`maxWidth` qua `shellOf(props)`, manifest
    spread `...shellProps(...)`). Rỗng: site trả `null` (không vỏ), editor bọc gợi ý bằng `EditorOnlyShell`.
    **Máy giữ:** `src/shell-coverage.node.test.tsx` quét mọi key `registryMap` × fixture (gốc `data-vs-shell`, 3 prop có hiệu
    lực, R1); `meta/shell-props.test.ts` buộc tập giá trị manifest khớp `shell-values.ts`.
12. Style chỉ qua primitives / class `vs-*` (`bg-vs-primary`, `text-vs-h2`, `rounded-vs`…) — không hardcode màu, cỡ chữ,
    khoảng cách; giá trị động theo prop (màu nền) mới dùng `colorVar()` inline. HTML profile `basic` (h2–h4, ul/ol, blockquote) chèn
    qua primitive `RichText` hoặc bọc `{...PROSE}` — preflight xoá kiểu các thẻ đó (**máy giữ:** `src/rich-prose.test.tsx`). **Máy giữ một phần:**
    `src/theme-vars.node.test.tsx` cấm class màu chrome tĩnh và đòi đọc biến `--vs-*` ở mọi variant. Cỡ chữ/khoảng cách
    cứng (`text-2xl`, `p-6`) **chưa** có test chặn — khối cũ (Faq, Stats, Gallery…) còn dùng; dựng lại khối thì bỏ.
13. Layout trong khối dùng container query (`@xl:`/`@3xl:`/`@5xl:` — `Grid` của primitives), **không** `sm:`/`md:`/`lg:`:
    canvas editor hẹp hơn cửa sổ (R5). Media query chỉ cho thứ thuộc viewport thật (menu `SiteLayout`).
    **Máy giữ:** `shell-coverage.node.test.tsx` "invariant 13" quét class mọi variant × fixture × site/editor; khối cũ nằm
    trong `VIEWPORT_DEBT` — danh sách chỉ được co (sửa xong mà không gỡ tên ⇒ đỏ), **không thêm tên mới vào đó**.
14. Khối mới bắt đầu bằng `pnpm new:block <Type>` (`scripts/new-block.ts`: manifest có `shellProps`, `<Type>01.tsx` gốc
    `BlockShell` + `BlockHeader` + `EmptyBlockHint`, fixtures, test) rồi làm theo các bước nó in ra; xem/chụp trong `apps/lab`
    (`#/c/<Type>/<Type>01/<fixture>`, `node apps/lab/scripts/shoot.mjs --only <Type>`) — **mở ảnh ra xem**, report không
    bắt được chữ xấu. Fixture nằm cạnh component, gom ở `src/fixtures.ts` (không export từ `index.ts`).
    Ảnh xem trước của mỗi variant (#137): `pnpm lab:previews --only <Type>` ⇒ `previews/{variant.preview}`, mở ra xem rồi commit.
    **Máy giữ:** `FIXTURES: Record<ComponentType, …>` (thiếu fixture ⇒ lỗi typecheck); test 11–13 tự phủ khối mới;
    `scripts/new-block.test.ts`; `tests/previews.test.ts` (variant nào cũng có ảnh ≤ 40 KB, không file thừa). Thêm type vào Registry vẫn là đổi contract — người duyệt (Gate 1).
15. Khối phải khai chỗ sửa trực tiếp (#136): mọi prop text/richText/image/icon/nút đang hiện gắn `data-vs-edit="<đường dẫn>"`
    bằng `EditableText` (`src/shared/editable.tsx`), prop `edit` của primitives (`RichText`, `Media`, `ButtonGroup`, `Icon`,
    `Eyebrow`, `BlockHeader`) hoặc `useEditAttrs()`. Số trong `items.N.x` là vị trí gốc (lọc rồi `map` thì giữ cặp
    `{ item, index }`). Khối có danh sách: prop tên `items`, gốc mỗi mục gắn `{...useItemAttrs()(index)}` (`Card` có sẵn
    `itemIndex`), và mục trống `{}` vẫn phải vẽ ra chỗ bấm. Tắt `inlineEdit` ⇒ HTML không đổi; dữ liệu bind (dịch vụ) không gắn.
    **Máy giữ:** `src/inline-edit.node.test.tsx` quét mọi key `registryMap` so với manifest; chỗ cố ý lệch ghi vào
    `EXCEPTIONS` kèm lý do.

**Ảnh cho fixture và demo:** kho icon màu, nền có mô tả từng ảnh ở [`apps/image_template/INDEX.md`](../../apps/image_template/INDEX.md)
— đọc để chọn, nhập vào lab theo lệnh trong đó, fixture dùng `imageId: 'template/…'`. Component **không** import hay trỏ thẳng tới thư mục đó.

## Ranh giới kiến trúc

- `packages/` không import từ `apps/`.
- `RenderContextValue`/`RenderContextProvider`/`useRenderContext` **sống ở package này**
  (`src/context.tsx`), KHÔNG ở `builder-renderer` như bản vẽ thư mục ở `07` §3 — lệch có chủ đích để
  tránh vòng phụ thuộc thật: component lá (`src/hero/Hero01.tsx`...) cần gọi `ctx.resolveImage`, còn
  `builder-renderer` lại cần import component từ package này để render qua `registry-map.ts`. Nếu
  context sống ở `builder-renderer`, package này phải import ngược lại → vòng lặp thật, không phải
  giả định. `packages/builder-renderer/src/context.tsx` chỉ re-export lại để giữ đúng bề mặt API tài
  liệu mô tả. Xem thêm `Docs/tasks/BOOTSTRAP-002/review.md`.
- Zod (`generated/props-schemas.ts`) và JSON Schema (`generated/props-schemas.json`) sinh **độc lập
  trực tiếp** từ manifest trong `gen-registry.ts` — không convert từ cái này sang cái kia. (#60)
- `props-schemas` (cả hai) chỉ validate **shape** — mọi prop optional ở tầng type-schema.
  `requiresProps` là ràng buộc theo **variant**, không enforce được tĩnh ở tầng này; BE enforce lúc **publish**
  (`RequiredPropsChecker`, đọc `generated/tree-rules.json` → `requiresProps`, Bước 8b / WEBSITE-004). Đừng "sửa cho chặt hơn" ở đây khi thấy field bắt buộc thiếu.
