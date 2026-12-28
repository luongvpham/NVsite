# Phiếu tham chiếu → component (WEBSITE-012, #135)

Khi bạn thấy một bố cục đẹp ở web khác và muốn vsite có khối tương tự, bạn điền một **phiếu**; agent đọc phiếu, viết spec,
chờ bạn duyệt rồi mới code. Quyết định gốc: #135 ([plan §4](../tasks/WEBSITE-012/plan.md)).

## Quy tắc

- **Làm lại theo ý tưởng, không chép** code, ảnh hay thương hiệu của nguồn.
- Ảnh chụp của bên thứ ba để **ngoài repo**: `C:\WorkSpace\MyProject\References\{tên}\`. Không commit.
- Phiếu thiếu mục "thích / bỏ" thì agent **hỏi lại**, không đoán.
- Khối cần prop mới mà spec chưa được duyệt thì agent **dừng**.
- Đổi Registry (thêm variant/prop) thì spec kèm `registry-diff.md` để bạn duyệt. Registry chỉ thêm, không sửa/xoá.

## Quy trình 6 bước

| # | Ai | Việc |
|---|---|---|
| 1 | Bạn | Sao chép [`_template.md`](_template.md) thành `Docs/component-refs/{tên}.md`; thả ảnh desktop/mobile vào thư mục tham chiếu; điền phần "Người điền" |
| 2 | Agent | Đọc phiếu, xem ảnh. Chỉ có link thì chụp bằng `node apps/lab/scripts/shoot-url.mjs <url> --name <tên>` (ảnh ra thư mục tham chiếu); banner che khối thì thêm `--hide <selector>` |
| 3 | Agent | Viết mục "Spec" ngay trong phiếu (biến thể, prop, primitive, hành vi, a11y, ca fixture) |
| 4 | Bạn | Duyệt spec: thay `CHƯA DUYỆT` ở cuối phiếu bằng đạt/sửa + ngày (hoặc nói trong chat, agent chép nguyên văn). **Chưa duyệt thì agent không code**; spec đổi sau khi đạt thì duyệt lại |
| 5 | Agent | Code theo TDD, chụp lab 2 phong cách x 1440/375 (`apps/lab/scripts/shoot.mjs`), đặt cạnh ảnh tham chiếu |
| 6 | Bạn | Duyệt bằng mắt (cổng mắt như WEBSITE-011) |

## Gọi agent

Gọi skill `component-from-reference` với phiếu `Docs/component-refs/{tên}.md`. Skill chạy bước 2–5 và dừng ở bước 4.

## Tra cứu cho người viết spec

- Tên prop kind, preset ảnh, primitive: xem các mục trong `_template.md`.
- Quy ước mô tả variant: #122 ở [`DesignIdeal/DECISIONS.md`](../../DesignIdeal/DECISIONS.md).
- Bất biến của khối: [`packages/builder-components/CLAUDE.md`](../../packages/builder-components/CLAUDE.md).
