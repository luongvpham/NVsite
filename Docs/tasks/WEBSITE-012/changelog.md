# WEBSITE-012 — Changelog

## S0 — Quy trình tham chiếu → component (2026-12-22, #135)

Nhánh `feature/WEBSITE-012-plan`, commit 21b5cf0..926b65e. Không chạm code sản phẩm, Registry, contract.

| Task | Commit | Kết quả |
|---|---|---|
| T1 | 21b5cf0 | [Docs/component-refs/README.md](../../component-refs/README.md) (quy trình 6 bước, ảnh ngoài repo) + [_template.md](../../component-refs/_template.md) (phiếu: người điền / agent viết Spec / người duyệt) |
| T3 | 9f72e1b, 4f3696a | `apps/lab/scripts/shoot-url.mjs` — chụp trang tham chiếu 1440 + 375 vào `C:/WorkSpace/MyProject/References/{tên}/`; chỉ http(s), tên slug an toàn, HTTP lỗi ⇒ mã 1, cuộn tối đa 20000px. Test offline 11/11; lab 60/60 |
| T2 | e056434, 19ab03c, 926b65e | Skill [`component-from-reference`](../../../.claude/skills/component-from-reference/SKILL.md) + checklist spec. Thử khô trên phiếu "Hero căn giữa" (không commit) → 11 chỗ sửa |
| plan | b9f203b, a60a720 | T9 chỉ ra `registry-diff.md` **đề xuất viết tay**; `gen:registry` + `registry:lock` chạy lúc code từng biến thể (T10–T13) |

**Lệch plan / quyết định khi làm**
- Thứ tự chạy T1 → T3 → T2: skill dùng lệnh chụp link của T3.
- Ảnh chụp lồng thư mục `{out}/{tên}/{tên}__1440.png` (khớp quy ước `References\{tên}\`).
- Không bao giờ tạo file biến thể tạm để `gen:registry` chạy trước khi duyệt (gen đòi có file component) ⇒ T9 đổi sang diff đề xuất.
- Phiếu thêm mục "Khác biến thể đã có ở đâu" và "Thiếu dữ liệu thì sao" (phát hiện ở thử khô).
- `shoot.mjs --styles` hiện chỉ chạy cùng `--pages` ⇒ sửa ở T10.

**Sửa sau review S0 (2026-12-28)**
- CI `fe-tests` cài Chromium trước `pnpm test` (test của `shoot-url` cần trình duyệt).
- `shoot-url.mjs`: chờ từng ảnh tải xong (trần 5 s), cuộn `instant`, thêm `--hide <selector>` cho banner che khối.
- `shoot.mjs`: thêm `--out <tên>` (`.shots/{tên}/`); chạy không `--out` giữ lại thư mục con.
- `shoot-url.mjs`: từ chối `--out` rỗng/trong repo; đủ hai khung mới ghi file, ghi đè thì cảnh báo; tài nguyên treo ⇒ cảnh báo và vẫn chụp.
- Skill, khuôn phiếu: `preview`/`since` trong diff đề xuất, trường trống của dữ liệu bind, lệnh chụp lab theo phong cách, danh sách file commit.
- Phiếu mặc định `CHƯA DUYỆT`; skill: Spec đổi thì duyệt lại, cách ghi khi duyệt qua chat, test viết tay nào được thêm key.

**Kiểm (lúc đóng S0, 2026-12-22):** `pnpm check:docs` xanh; `pnpm --filter @vsite/lab test` 60/60. S1–S3 chờ `Docs/tasks/WEBSITE-011/gate-s1.md` "đạt".
