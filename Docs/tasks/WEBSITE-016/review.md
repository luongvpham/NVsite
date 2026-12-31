# WEBSITE-016 — Review toàn nhánh

> Reviewer: `change-reviewer` (ngữ cảnh mới, chỉ đọc), 2026-12-31. Phạm vi `8035df1..ac9bc69`. Có chạy Portal trên Chromium 1366px với API giả.

## Kết luận

**Lúc review: chưa nên qua Gate 2** — 3 lỗi hành vi nặng, 1 lỗi tài liệu. Đã sửa trong đợt ngay sau đó; bản sửa có test và đã chạy lại trên trình duyệt thật
với BE thật, **chưa** qua vòng review thứ hai.

## Critical

| # | Lỗi | Xử lý |
|---|---|---|
| C1 | Shop-1 → shop-2 → shop-1 bằng ô chuyển: form Hồ sơ còn dữ liệu shop-2, bấm Lưu gửi `PATCH` shop-1 với dữ liệu đó | Đã sửa: `key={shopId}` ở layout shop, áp cho mọi màn. Test ở `-shell.test.tsx` |
| C2 | Bôi đen chữ quá mép ô: `click` rơi vào tổ tiên chung nên ô đóng; Delete kế tiếp xoá khối | Đã sửa: nhớ chỗ nhấn chuột xuống (`InlineEdit.owns`). Test + trình duyệt thật |
| C3 | Ô liên kết: gõ một ký tự rồi xoá làm mất link nội bộ của nút | Đã sửa: chỉ bỏ khi link đang lưu là đường dẫn ngoài; thêm nút "bỏ liên kết" |
| C4 | `DECISIONS`, `00-INDEX`, banner `07` chưa theo diff | Đã cập nhật |

## Warning

| # | Lỗi | Xử lý |
|---|---|---|
| W1 | Kéo-thả chữ trong ô đang sửa làm mất chữ | Đã sửa (chặn `dragstart`, `deleteByDrag`) |
| W2 | Header/footer tải xong giữa lúc gõ thì trang dựng lại, mất focus | Đã sửa: đợi sửa xong mới hiện khung |
| W3 | Delete sau Enter hoặc khi thư viện mở xoá khối; focus rơi về `body` | Phím tắt tắt khi thư viện mở, focus về khung khối. Delete sau Enter: giữ, xem changelog mục theo dõi 5 |
| W4 | Không mở được sửa tại chỗ bằng bàn phím | Chưa làm, ghi ở changelog mục theo dõi 3 |
| W5 | Hoàn tác khi thư viện mở làm lệch vị trí chèn | Đã hết nhờ W3 |
| W6 | `https:`, `tel:` được lưu là link | Đã sửa |
| W7 | Test yếu: HTML trước/sau T9 không có máy giữ; vế Ctrl+Z rỗng; `toBeVisible` trên chữ `sr-only` | Sửa hai ca sau; plan T9 ghi lại cho đúng sự thật |
| W8 | File tạm `.tanstack/tmp` bị commit | Gỡ file mới, thêm `.gitignore`. Ba file cũ trên `master` còn nguyên |
| W9 | Việc chưa kiểm không có nơi theo dõi | Thêm dòng ở `00-INDEX` §4 |

## Ma sát quy trình

(nháp, chốt lại sau Gate 2)

- Test sửa tại chỗ chạy trên jsdom với `fireEvent.click` thẳng vào ô, nên C2, W1, W2 lọt dù bộ test xanh. Cần vài ca trình duyệt thật (bôi đen, kéo, phím sau
  khi đóng ô); `apps/lab` đã có Playwright.
- T4 ghi "chỉ đổi bố cục", nhưng ô chuyển shop ở T3 tạo đường điều hướng mới làm lộ giả định cũ của form (C1). Plan nên có câu hỏi "có đường đi mới nào giữa
  các màn cũ?".
- Ô `[x]` ở T9 về snapshot không trỏ tới test cụ thể nên người review phải tự dò. CATALOG-001 đã gặp đúng ma sát này.
- Cập nhật `DECISIONS.md`/`00-INDEX.md` dồn vào task cuối nên tới lúc review vẫn lệch, dù code đã xong.
- Commit `wip:` gom nhiều task, khó đối chiếu commit với task trong plan.
