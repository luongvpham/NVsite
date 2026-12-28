# WEBSITE-011 — Changelog (tạm)

**Task CHƯA xong.** Mới xong S1 (chờ cổng mắt `gate-s1.md`). Còn: S2, S3, Gate 2.

## S1 — Nền phong cách + khối mẫu (2026-12-10)

Nhánh `feature/WEBSITE-011-S1`, các commit `67eb9dc..HEAD`.

### Theo task

- **T1** — tự host 6 font có subset tiếng Việt cho web, portal, lab (#130): `a318296`; nạp weight 300 cho font có sẵn: `896df00`; sửa đường dẫn font khi dev trên Windows: `ce28bc3`.
- **T2** — Style Profile + `resolveDesign`, profile elegant/modern (#128): `d2189a7`.
- **T3** — màu chữ tự theo nền khối, đạt AA (#129): `309fa5e`.
- **T4** — primitive đọc recipe phong cách qua biến CSS: `8b98d7b`.
- **T5** — ImageText, CtaBand dựng bằng primitive: `9728b64`; khung màu trên ảnh cho Hero01, CtaBand02: `0fa99bc`.
- **T6** — ô chọn phong cách + trang mẫu spa trong lab: `efe76b6`.
- **T7** — script nhập ảnh mẫu theo bộ ngành + ảnh spa (#132): `507105f`.
- **T8** — moodboard elegant, modern: `b240288`, ghi rõ mức kiểm chứng `9847aca`.
- **Đợt sửa sau review toàn nhánh:** `37e85ae` (nút trên nền sáng giữ như cũ, nhãn outline đạt AA), `77bb123` (trang spa có khối nền primary), `b5b9680` (đường dẫn nhập ảnh, moodboard).

### Kiểm (2026-12-10)

- `pnpm build`: 5/5 task xanh.
- `pnpm test`: 11/11 task xanh. builder-components 1340 + 2 skipped (45 file), theme-engine 194, portal 466, web 282, builder-core 140, builder-renderer 51, lab 49, api-sdk 29, shared 10.
- `pnpm check:docs`: xanh (27 cảnh báo đường dẫn, không chặn; có sẵn, ngoài phạm vi).
- `shoot.mjs --pages spa --styles elegant,modern --frames 1440,375`: 4 ảnh, 0 lỗi; đã mở xem cả 4.

### Lệch plan

- T1: dùng `@fontsource` tĩnh thay `-variable` (tên family `Inter Variable` không khớp token, đổi `config/` bị cấm); file weight gồm mọi subset (unicode-range, trình duyệt chỉ tải subset cần); Playfair/Lora không có weight 300. Lỗi đường dẫn font khi `shoot.mjs` chạy từ cwd ổ chữ thường trên Windows sửa bằng `realpathSync.native` + chdir.
- T3: tên biến chữ phụ là `--vs-color-muted-on-{k}` (plan ghi `on-{k}-muted` trùng tên với key textMuted). Thêm accent-on / accent-text-on / ink-on.
- T5: thêm Media ratio auto/stretch, ButtonGroup align; `--vs-accent-ink` + `imageFrameColorVars` cho nút trên ảnh (Hero01, CtaBand02).
- T6: `#/p/spa` không có `?style` = `none` (R7); link toolbar mặc định elegant.
- T7: cắt về tỉ lệ đích (người bổ sung, đè "tỉ lệ giữ nguyên"); cạnh dài ≤ 1000 theo #132 thay preset 1200 trong JSON.
- T8: moodboard elegant 4 link, modern 3 link (kiểm HTTP 200 + title, không render); không chỉnh profile.
- Review toàn nhánh: F1 nút nền sáng giữ như cũ; F2 `ink-on-{k}`; F3 trang spa thêm CtaBand01 nền primary.

### Ghi chú quy trình

- Baseline ảnh Linux (#131) chưa áp dụng ở S1 (thuộc S3).
- Không có test Testcontainers, nên `Docs/DOCKER-TEST-DEBT.md` không áp dụng.
- Registry không đổi (A2), không cần Gate 1.

## Chưa làm xong

1. Cổng mắt S1 (`gate-s1.md`): chờ người, S2 chưa mở.
2. S2 (đưa các khối còn lại lên primitive), S3 (baseline Linux #131) và Gate 2.
