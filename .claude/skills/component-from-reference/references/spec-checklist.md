# Checklist rà Spec — `component-from-reference`

Rà **trước khi dừng chờ duyệt** (Pha 4–5). Mỗi dòng: đạt, hoặc "không áp dụng — vì…" ghi trong mục tương ứng của phiếu.
Luật gốc: [`packages/builder-components/CLAUDE.md`](../../../../packages/builder-components/CLAUDE.md) (invariant N),
quyết định `#N` ở `DesignIdeal/DECISIONS.md`. Cột "Máy giữ" = test sẽ đỏ nếu sai; không có thì chỉ review bắt được.

## 1. Pháp lý và nguồn

- [ ] Spec tả bằng lời của mình; không dán CSS/HTML/câu chữ của nguồn; không tên thương hiệu, logo, font riêng của nguồn.
- [ ] Fixture dùng nội dung vsite tự viết + ảnh mẫu lab (`imageId` có sẵn); không ảnh tham chiếu.
- [ ] Mục "Bỏ gì" của người đã phản ánh vào Spec (từng ý một).

## 2. Registry (contract)

- [ ] Chỉ thêm: không sửa/xoá prop, kind, option, `requiresProps` của biến thể đã phát hành (invariant 2, #43).
      Máy giữ: `check-additive` trong `pnpm gen:registry`.
- [ ] Prop mới dùng 1 trong 12 kind (`meta/prop-kinds.ts`, invariant 3); `list` không lồng `list` (invariant 4).
- [ ] Prop `image`: preset có trong `config/image-presets.json` (invariant 6), và cùng giá trị hardcode trong component
      (invariant 7 — **không máy nào giữ**, ghi rõ trong Spec).
- [ ] `richText`: profile có trong `config/sanitize-profiles.json`.
- [ ] `description` biến thể theo #122: "Dùng khi… Không dùng khi… (chọn {biến thể khác})". Sửa câu `description` biến thể cũ để
      trỏ sang biến thể mới là được (không vào lock) — nói rõ trong Spec nếu làm.
- [ ] `usesProps` có `background`, `paddingY`, `maxWidth` (khung chung, invariant 11).
- [ ] Đổi Registry ⇒ `registry-diff.md` mục "Đề xuất (chưa sinh)" viết tay đủ: key, label, description, `usesProps`,
      `requiresProps`, `preview`, `since`, prop mới (kind/preset/mặc định), và lý lẽ "chỉ thêm" bằng lời. **Chưa** sửa manifest, chưa chạy
      `gen:registry`/`registry:lock`, không file biến thể tạm — những việc đó chỉ sau duyệt (Pha 6).
- [ ] Thêm biến thể ⇒ mục "Ảnh hưởng site đang chạy" nêu test viết tay sẽ phải thêm key (danh sách ở `SKILL.md` Pha 6 bước 4).

## 3. Bố cục và style

- [ ] **Container query** (`@xl:` 36rem / `@3xl:` 48rem / `@5xl:` 64rem — `Grid` hoặc class literal), **không** `sm:/md:/lg:`
      (invariant 13). Tả 3 độ rộng: hẹp (375, cột `narrow` 360px) / vừa / rộng (1440). Máy giữ: `shell-coverage` invariant 13.
- [ ] Gốc là `BlockShell` qua `shellOf(props)`; rỗng ⇒ site trả `null`, editor có gợi ý (invariant 11).
- [ ] Mục **"Thiếu dữ liệu thì sao"** của phiếu: mỗi prop không bắt buộc (vd ảnh) tả **cả hai** — site (`Media` không
      render) và editor (`ctx.editing`: ô giữ chỗ, bố cục có thể khác site). Spec im lặng chỗ này là chỗ người duyệt bất ngờ nhất.
- [ ] Mục **"Khác biến thể đã có ở đâu"**: nêu biến thể gần nhất (link) và vì sao prop/tổ hợp prop đã có không đủ.
- [ ] Không hardcode màu/cỡ chữ/khoảng cách — chỉ primitive và class `vs-*`, token `--vs-*` (invariant 12).
      Máy giữ một phần: `theme-vars.node.test.tsx`.
- [ ] **Chỉ primitive đọc biến recipe phong cách** (`--vs-heading-*`, `--vs-btn-*`, `--vs-muted-color`…); khối không đọc
      recipe trực tiếp.
- [ ] **Không rẽ nhánh theo tên phong cách** — chuỗi `'elegant'`, `'modern'` không xuất hiện trong `src/*/*.tsx`.
      Khác biệt giữa phong cách đến từ biến CSS, không từ `if`. Máy giữ: `theme-vars.node.test.tsx`.
- [ ] **R1 — không phong cách thì y như cũ:** biến thể đã có không đổi markup; mọi `var(--vs-…, fallback)` mới có fallback
      bằng giá trị cũ tại chỗ dùng. Khối dùng chung helper với biến thể cũ (vd `HeroContent`) ⇒ sửa helper là đổi site đang chạy
      — tránh, hoặc ghi vào "Ảnh hưởng site đang chạy".

## 4. Hành vi (#23, #133)

- [ ] **Isomorphic:** render không đụng `window`/`document`/`matchMedia`; lần render đầu = HTML SSR.
      Máy giữ: ESLint `no-restricted-globals`, `packages/builder-renderer/tests/ssr-hydrate*.test.tsx`.
- [ ] **Chưa có JS** vẫn xem được: dải nhiều mục = cuộn ngang + `scroll-snap`, không ẩn nội dung chờ JS.
- [ ] **Sau hydrate** (nút, chấm, tự chạy, phím): hook chỉ nằm trong **một primitive dùng chung**; khối không tự gọi
      `useEffect`/`useLayoutEffect` (#133). Không thư viện carousel ngoài. Primitive chưa có ⇒ Spec nói rõ cần primitive nào.
- [ ] **Giảm chuyển động** (`prefers-reduced-motion`): không tự chạy, không 3D/parallax; chuyển cảnh thành tức thì.
- [ ] Tự chạy (nếu có): mặc định **tắt**; dừng khi tab ẩn, di chuột, focus vào khối.
- [ ] Khối tĩnh không có hiệu ứng ⇒ ghi "không áp dụng — khối tĩnh" cho cả mục Hành vi sau hydrate.

## 5. Bàn phím và a11y

- [ ] Mọi điều khiển là `<button>`/`<a>` thật, có nhãn; ←/→ khi có dải trượt; focus thấy được; không bẫy focus.
- [ ] Tiêu đề đúng cấp (Hero = `h1`, khối khác `h2`); thứ tự đọc DOM = thứ tự nhìn ở khung hẹp.
- [ ] Ảnh: `alt` từ dữ liệu shop; ảnh trang trí `alt=""`. Chữ trên ảnh: lớp phủ đủ tương phản (lab `scripts/contrast.mjs`,
      chữ lớn ≥ 3, chữ thường ≥ 4.5), ca ảnh sáng (`imageId` chứa `light`).
- [ ] Tương phản đạt trên **cả** `elegant` và `modern`, và theme a/b.

## 6. Ca fixture

- [ ] `default` lấp đủ `usesProps` (máy giữ: `src/fixtures.test.ts`).
- [ ] Ca biên tối thiểu: thiếu ảnh / tối thiểu (chỉ prop bắt buộc) / chữ dài (tiếng Việt có dấu, `diacritics`) / nội dung
      tối đa. Có danh sách ⇒ 0, 1, nhiều mục (1 mục ⇒ không điều hướng, không tự chạy).
- [ ] Tên ca dùng lại tên đã có của type khi cùng nghĩa (vd Hero: `default`, `centered`, `longText`, `noImage`, `lightImage`).
