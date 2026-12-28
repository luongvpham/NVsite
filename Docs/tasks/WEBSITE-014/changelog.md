# WEBSITE-014 — Changelog

## 2026-12-29 — `FeatureGrid03` "Thẻ ảnh tròn nổi"

Spec (đã duyệt): [`square-high-light.md`](../../component-refs/square-high-light.md) · Registry: [`registry-diff.md`](registry-diff.md).

- Biến thể mới: thẻ có ảnh tròn nhô nửa khỏi mép trên, tiêu đề giữa, đường kẻ, mô tả trái; đầu khối căn giữa. Không prop mới.
- Primitive: `Media ratio="circle"`, `Card elevate` (đổ bóng khi trỏ/focus). Mặc định tắt.
- `FeatureGridBlock` nhận `renderCard` + `headerAlign` thay cho `media`; tách `FeatureCard`/`FeatureTitle`/`FeatureDescription`.
  Markup FeatureGrid01/02 không đổi.
- Không chạm OpenAPI, BE, `contracts/`.

### Kiểm chứng

- `pnpm build`, `pnpm test`, `pnpm check:docs` xanh; typecheck + lint của `builder-components` xanh.
- Không chạy test BE: không đổi code BE.
- Lab `FeatureGrid` 1440/375/narrow × theme a/b: 144 ảnh, 0 ô lỗi. `FeatureGrid03` `default` thêm `elegant`/`modern` × 1440/375,
  và một ảnh trạng thái trỏ chuột (bóng chỉ hiện ở thẻ được trỏ).
- Lỗi bắt được khi chụp: chữ dài không dấu cách làm thẻ tràn ở cột 360px (ô bọc thiếu `grid-cols-1`) — đã sửa, có test.

### Còn lại

- **Cổng mắt** chờ người (phần 3 của phiếu).
- Cổng mắt S1 của WEBSITE-011 chưa "đạt": nếu đổi cách phong cách tác động lên thẻ/ảnh thì xem lại biến thể này.
