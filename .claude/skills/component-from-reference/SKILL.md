---
name: component-from-reference
description: Từ một UI người thấy ở web khác tới khối builder của vsite — đọc phiếu tham chiếu Docs/component-refs/{tên}.md, xem ảnh (hoặc chụp link), đối chiếu biến thể đã có, viết mục Spec ngay trong phiếu, DỪNG chờ người duyệt, rồi mới code TDD và chụp lab đặt cạnh ảnh tham chiếu. Dùng skill này khi người nói "làm component giống cái này", "làm khối như trang này", "tham chiếu", "phiếu tham chiếu", hoặc gửi link/ảnh một bố cục muốn vsite có — kể cả khi chưa có phiếu. Quyết định #135.
---

# component-from-reference — phiếu tham chiếu → spec → khối builder

Người duyệt **nhìn ra cái đẹp nhưng không đọc code khối**. Giá trị của bạn: biến "tôi thích cái này" thành một spec họ
đọc được và gật/sửa được, rồi làm đúng spec đó — **làm lại theo ý tưởng**, không chép. Quy trình 6 bước và quy tắc gốc:
[`Docs/component-refs/README.md`](../../../Docs/component-refs/README.md); khuôn phiếu: [`_template.md`](../../../Docs/component-refs/_template.md).
Skill chạy bước 2–5 của README, **dừng ở bước 4** (duyệt spec) và cuối bước 5 (chờ cổng mắt).

## Ranh giới

- **Pháp lý — tuyệt đối:** không chép mã nguồn, CSS, ảnh, font, logo, tên thương hiệu hay câu chữ của trang tham chiếu.
  Spec tả *cấu trúc và cảm giác* bằng lời của bạn; fixture dùng nội dung vsite tự viết và ảnh mẫu của lab.
- **Cần icon màu hay ảnh nền cho fixture, demo** ⇒ chọn từ [`apps/image_template/INDEX.md`](../../../apps/image_template/INDEX.md)
  (mô tả từng ảnh + lệnh nhập vào lab), không lấy ảnh của trang tham chiếu.
- **Ảnh tham chiếu không bao giờ vào repo** — ở `C:\WorkSpace\MyProject\References\{tên}\`. Không copy vào `apps/`, `Docs/`,
  `.shots/`; báo cáo chỉ ghi đường dẫn.
- **Phiếu có 3 phần, mỗi phần một chủ:** phần 1 người điền (bạn chỉ được ghi đường dẫn ảnh vừa chụp), phần 2 bạn viết,
  phần 3 **người quyết**. Không tự điền "đạt", không tự nghĩ ra "thích / bỏ". Hai ngoại lệ, đều chỉ là **chép lời người**:
  - **Chưa có phiếu** ⇒ bạn tạo phiếu và chép phần 1 **nguyên văn** từ lời người đã nói (Pha 1), rồi xin xác nhận "thích / bỏ".
  - **Người duyệt qua chat** ⇒ ghi vào phần 3 `đạt · {ngày} (qua chat: "{nguyên văn}")`. Chỉ tính khi người trả lời đúng câu
    hỏi duyệt Spec của phiếu này, **sau** khi bạn đã dừng ở Pha 5. "ok", "tiếp đi" không rõ duyệt cái gì ⇒ hỏi lại.
- **Dòng Spec ở phần 3 còn `CHƯA DUYỆT`, trống, còn nguyên khuôn, hoặc là `sửa: …` ⇒ CHƯA duyệt.** Chỉ `đạt` kèm ngày mới tính.
- **Duyệt gắn với nội dung đã duyệt.** Sau "đạt" mà phần 2 hoặc `registry-diff.md` đề xuất phải đổi (kể cả khi đang code mới thấy)
  ⇒ dừng code, sửa Spec, đưa dòng Spec về `CHƯA DUYỆT`, nói rõ đổi gì, chờ duyệt lại. Sửa lỗi chính tả thì không cần.
- **Chưa có "Spec: đạt · ngày" ở phần 3 ⇒ không sửa manifest, không viết component, không chạy `gen:registry`/`registry:lock`,
  không commit.** Trước duyệt chỉ ghi phiếu và `registry-diff.md` đề xuất (viết tay). **Không bao giờ** tạo file biến thể tạm
  / re-export để "cho gen chạy". Không có ngoại lệ "nhỏ quá nên làm luôn".
- Registry là contract (`CLAUDE.md` root, bảng Contract): chỉ thêm; `generated/` không sửa tay; luật khối ở
  [`packages/builder-components/CLAUDE.md`](../../../packages/builder-components/CLAUDE.md) invariant 1–14. Không mở `DesignIdeal/0*.md`.

## Cách nói chuyện với người

- Nói bằng **cái nhìn thấy**, không bằng tên class: "chữ nằm giữa, nút bên dưới, ảnh mờ phía sau", không "`@3xl:grid-cols-2`".
- Mọi khẳng định về code kèm link `[file:dòng](đường/dẫn#Ldòng)` + một câu lời thường. ✅ đã đọc / ❓ suy đoán.
- Mỗi lượt hỏi **tối đa 3 câu**, mỗi câu có **đề xuất mặc định + lý do một dòng**. Lựa chọn rời rạc dùng `AskUserQuestion`.
- Cuối mỗi pha: tóm tắt cái đã chốt, hỏi "đúng chưa?" rồi mới sang pha sau.

## Các pha

### Pha 1 — Đọc phiếu

1. Có phiếu `Docs/component-refs/{tên}.md` ⇒ đọc. Chưa có (người chỉ gửi link/ảnh trong chat) ⇒ đề xuất `{tên}` (chữ thường,
   số, gạch ngang), chép `_template.md` sang, điền phần 1 **nguyên văn lời người đã nói**, chỗ trống để nguyên `{…}`; hỏi
   người xác nhận hai dòng "thích / bỏ" trước khi đi tiếp.
2. Hai mục **bắt buộc**: "Thích điểm gì", "Bỏ gì / không lấy". Thiếu hoặc mơ hồ ("đẹp", "hiện đại") ⇒ **hỏi**, không đoán.
   Hỏi kèm gợi ý cụ thể bạn thấy trong ảnh ("bạn thích chữ căn giữa hay ảnh nền mờ? bỏ dòng logo đối tác chứ?").
3. Hỏi thêm nếu thiếu: ngành dùng, nội dung shop sẽ nhập (bao nhiêu ảnh/mục, có nút không) — quyết định prop.
4. **Task ID** (cho `registry-diff.md`, `changelog.md`): người chưa nói thì hỏi; đề xuất task đang mở trên nhánh.

### Pha 2 — Xem ảnh

- Có ảnh ⇒ mở bằng `Read` (desktop và mobile). Chỉ có link ⇒ chụp:
  `node apps/lab/scripts/shoot-url.mjs <url> --name <tên>` ⇒ `References\{tên}\{tên}__1440.png`, `__375.png` (full page),
  rồi ghi hai đường dẫn đó vào dòng "Ảnh desktop/mobile" của phiếu. Chụp link của người thất bại (thoát mã 1: HTTP lỗi, chặn
  bot, mạng) ⇒ báo, xin người ảnh chụp tay; **không** tự tìm ảnh/trang khác thay cho link người đã chọn.
- Người **không đưa tham chiếu nào** (chỉ tả bằng lời) ⇒ được đề xuất 2–3 link công khai, mỗi link ghi rõ mức kiểm chứng
  (đã chụp và xem / chỉ đọc mô tả / chưa mở); **người chọn**, rồi mới chụp.
- **Banner cookie, quảng cáo dính, popup che hoặc đẩy lệch khối cần xem** ⇒ chụp lại với `--hide "<selector>"` (lặp lại được), rồi mở ảnh
  kiểm khối còn nguyên. Không tìm ra selector, hoặc ẩn xong bố cục vỡ ⇒ xin người ảnh chụp tay. Không viết Spec từ ảnh còn bị che.
- Ảnh full page dài: chỉ ra **đoạn nào** là khối cần làm (theo lời người); không chắc thì hỏi.
- Ghi lại bằng lời: thứ tự phần tử, tỉ lệ ảnh, căn lề, nhịp khoảng trắng, điều gì đổi giữa desktop và mobile, hiệu ứng.

### Pha 3 — Đối chiếu biến thể đã có (tránh trùng)

1. Tìm type gần nhất: `packages/builder-components/registry/*.manifest.ts` — đọc `variants[].description`, `usesProps`, `props`.
   Đọc component `src/{type-kebab}/{Variant}.tsx` (cả nhánh `ctx.editing` — editor có thể vẽ khác site khi thiếu dữ liệu) và
   ca fixture `src/{type-kebab}/{type-kebab}.fixtures.ts`. Cho người xem các biến thể đang có: lab `#/t/{Type}/default`.
2. Kết luận **một trong ba**, kèm link, cho người chọn:
   - **Đã có** — biến thể sẵn có + đổi prop/fixture là ra (vd chỉ khác `align`). ⇒ Không thêm gì; nói rõ chỉnh ô nào
     trong Inspector. Dừng skill ở đây nếu người đồng ý.
   - **Biến thể mới của type đã có** (`{Type}0{n+1}`) — dùng lại prop của type; prop mới chỉ khi thật cần.
   - **Type mới** — nặng hơn: `pnpm new:block <Type>` và các bước nó in ra (sửa test viết tay, Gate 1). Nói rõ vì sao không
     làm biến thể được.
3. Biến thể mới phải **khác rõ** biến thể đã có về bố cục — ra được bằng một tổ hợp giá trị prop đã có (`align`,
   `maxWidth`, bỏ ảnh…) thì là "Đã có". Thử tổ hợp đó trước khi kết luận.
4. Phiếu thuộc task có plan đã định sẵn biến thể (vd WEBSITE-012 T9: `Hero03`) ⇒ vẫn đối chiếu; kết quả lệch plan thì báo
   người, không tự đổi plan.

### Pha 4 — Viết Spec vào phiếu (phần 2)

Điền **đúng các mục của `_template.md`**, không thêm khuôn riêng. Lưu ý từng mục:

- **Khối và biến thể:** `description` theo #122 (`DesignIdeal/DECISIONS.md`): câu 1 "Dùng khi…", câu 2 "Không dùng khi…
  (chọn {biến thể khác})".
- **Khác biến thể đã có ở đâu:** kết quả Pha 3 — biến thể gần nhất (link), vì sao prop/tổ hợp prop đã có không đủ.
- **Thiếu dữ liệu thì sao:** với từng prop không bắt buộc bị trống — site đang chạy vẽ gì, editor (`ctx.editing`) vẽ gì.
- **Prop:** prop khai ở cấp **type**, biến thể chọn tập con qua `usesProps` — prop của type mà biến thể không cần (vd
  `align` khi luôn căn giữa) thì bỏ khỏi `usesProps`, không tạo prop mới. Prop mới: 1 trong 12 kind, preset ảnh có trong
  `config/image-presets.json`, **không** vào `requiresProps` của biến thể cũ, nullable/mặc định nói rõ. Không có kind hợp ⇒
  dừng, hỏi (kind thứ 13 là quyết định framework, invariant 3).
- **Primitive:** chỉ những thứ export ở `src/primitives/index.ts`; phần chữ chung thì dùng lại helper của type nếu có (vd
  Hero có `HeroContent` ở `src/hero/hero-content.tsx`). Thiếu primitive ⇒ nói vì sao, không tự viết bản thứ hai.
- **Hành vi / a11y / fixture / ảnh hưởng site:** theo [`references/spec-checklist.md`](references/spec-checklist.md).
  Rà **hết** checklist; mục không áp dụng thì ghi "không áp dụng — vì…", không bỏ trống.
- Mọi tên file, prop, primitive trong Spec phải **đã đọc xác nhận** (✅). Còn ❓ thì chưa xong pha này. Link trong phiếu
  tính từ `Docs/component-refs/` (`../../packages/…`).

### Pha 5 — Chuẩn bị duyệt, rồi DỪNG

1. Spec **không** đổi Registry (chỉ fixture/ghép khối) ⇒ sang bước 3.
2. Spec đổi Registry (variant/prop/type mới) ⇒ viết **tay** `Docs/tasks/{ID}/registry-diff.md`, mục **"Đề xuất (chưa sinh)"**,
   bố cục theo tiền lệ [`WEBSITE-010/registry-diff.md`](../../../Docs/tasks/WEBSITE-010/registry-diff.md):
   - đoạn manifest đề xuất: key biến thể, `label`, `description` (#122), `usesProps`, `requiresProps`, `preview`, `since` (schema bắt buộc
     cả hai; theo mẫu biến thể cũ cùng type); prop mới với kind,
     preset/profile, giá trị `select`, mặc định, nullable;
   - lý lẽ `check-additive` bằng lời: liệt kê từng thứ **chỉ thêm**, và khẳng định không sửa/xoá prop, kind, option,
     `requiresProps` của biến thể đã phát hành; không chạm OpenAPI.
   **Không** sửa manifest, không tạo file component, không chạy `gen:registry`/`registry:lock` ở bước này.
3. **DỪNG.** Không commit gì. Báo người: đường dẫn phiếu (+ `registry-diff.md`), 3–5 điểm cần họ nhìn kỹ (khác biến thể cũ
   ở đâu, prop mới, thiếu dữ liệu thì sao, giảm chuyển động), và cách duyệt: ghi `đạt · ngày` hoặc `sửa: …` vào dòng Spec ở phần 3, hoặc trả lời trong chat.
4. Người ghi "sửa" ⇒ sửa phiếu (+ diff đề xuất), đưa dòng Spec về `CHƯA DUYỆT`, dừng lại lần nữa. "đạt" ⇒ **đọc lại phần 3 từ file**, rồi Pha 6.

### Pha 6 — Sinh Registry và code theo TDD

0. Đổi Registry ⇒ làm **cùng lúc, chỉ sau khi duyệt**: sửa `registry/{type}.manifest.ts` đúng diff đã duyệt + tạo
   `src/{folder}/{Variant}.tsx` dạng **khung tối thiểu** — chỉ `<BlockShell {...shellOf(props)}>` rỗng, chưa có nội dung — để
   test ở bước 1 đỏ vì thiếu cấu trúc, không vì thiếu file (`gen:registry` đòi file này cho mỗi variant —
   `scripts/gen-registry.ts` check #7; type mới ⇒ `pnpm new:block <Type>`) ⇒ `pnpm gen:registry` (chạy `check-additive`) ⇒ `pnpm registry:lock`. Nối vào
   `registry-diff.md` mục **"Đã sinh"**: diff `registry.lock.json` theo type. Lệch đề xuất đã duyệt, hoặc `check-additive`
   đỏ ⇒ **dừng, báo người**, không tự chỉnh cho khớp.
1. Test **trước** trong `src/{folder}/{folder}.test.tsx` (ngoại lệ: ServiceGrid và ServiceHighlight chung `src/service-grid/service-blocks.test.tsx`;
   Section chưa có file riêng ⇒ tạo mới) theo Spec đã duyệt: cấu trúc (thứ tự phần tử, primitive), các ca
   biên của checklist, container query. Chạy ⇒ **đỏ** đúng lý do.
2. Fixture theo **type**, không theo biến thể: biến thể mới tự được vẽ với mọi ca sẵn có. Prop mới ⇒ thêm vào ca `default`
   của type (`src/fixtures.test.ts` đòi `default` lấp đủ `usesProps` của mọi biến thể); ca mới chỉ khi Spec cần.
3. Viết component ⇒ xanh. `pnpm --filter @vsite/builder-components test` (`shell-coverage`, `theme-vars`,
   `fixtures` xanh; **không** thêm tên vào `VIEWPORT_DEBT`) + `pnpm --filter @vsite/builder-renderer test`
   (`tests/ssr-hydrate*.test.tsx` — SSR↔hydrate không lệch, #23). Chưa commit — chụp lab trước (Pha 7).
4. **Test có sẵn sẽ đỏ khi thêm biến thể — phân biệt hai loại:**
   - *Danh sách viết tay, được thêm key mới sau khi Spec đã duyệt* (cố ý đỏ để có người xác nhận): `tests/gen-registry.test.ts`
     (`variants` của Hero, Gallery), `tests/public-exports.test.ts` (`variants` của Hero), `src/theme-vars.node.test.tsx` (số biến thể
     "khối C1"). Chỉ **thêm** key/đổi số đúng với diff đã duyệt; ghi vào `registry-diff.md` mục "Đã sinh".
   - *Test hành vi* (`shell-coverage`, `theme-vars` phần còn lại, SSR) ⇒ **sửa component, không nới test**. Hay vướng: `shell-coverage` cấm chuỗi
     `max-w-(--vs-content-` khi Hero/CtaBand để trống `maxWidth`. Hero01 căn giữa dùng class đó mà vẫn xanh chỉ vì ca `default` căn trái;
     biến thể **luôn** căn giữa sẽ đỏ ⇒ giới hạn bề rộng chữ bằng cách khác. Thấy test sai thật ⇒ dừng, hỏi người.

### Pha 7 — Chụp lab, đặt cạnh tham chiếu, chờ cổng mắt

**Mỗi lượt chụp một `--out` riêng.** Lượt không có `--out` xoá ảnh đang nằm thẳng trong `.shots/`, có thể là bộ ảnh một cổng mắt khác đang chờ duyệt.

1. Theme a/b (không phong cách — đây là dáng site đang chạy):
   `node apps/lab/scripts/shoot.mjs --only {Type} --frames 1440,375,narrow --out {tên}-theme` ⇒ `apps/lab/.shots/{tên}-theme/`.
2. Hai phong cách: `--styles` **chỉ đi cùng `--pages`** (`shoot.mjs` báo lỗi nếu thiếu — cho tới khi WEBSITE-012 T10 cho
   `--styles` chạy cùng `--only`). Khối có trên trang mẫu ⇒
   `node apps/lab/scripts/shoot.mjs --pages {trang} --styles elegant,modern --frames 1440,375 --out {tên}-style`. Chưa có ⇒ mở lab
   (`pnpm --filter @vsite/lab dev`, chạy nền, xong thì tắt) rồi với mỗi phong cách × khung (`elegant`/`modern` × `1440`/`375`):
   `node apps/lab/scripts/shoot-url.mjs "http://localhost:5180/#/c/{Type}/{Variant}/default?style=elegant&frame=375&shot=1" --name lab-elegant-375 --out C:/WorkSpace/MyProject/References/{tên}`.
   Lệnh luôn ra hai ảnh; chỉ dùng ảnh có đuôi **trùng** `frame` (`lab-elegant-375__375.png`), bỏ ảnh kia. Đừng thêm khối vào trang mẫu chỉ để chụp nếu task không có việc đó.
3. **Mở từng ảnh bằng `Read`** — report.json không bắt được chữ xấu, dấu bị cắt, tương phản kém. Ô đỏ (tràn ngang, console)
   ⇒ sửa trước khi báo.
4. Commit theo task (phiếu đã duyệt + `registry-diff.md` + manifest + `registry.lock.json` + component + test + fixture cùng một commit nếu
   task chưa tách; `generated/` nằm trong `.gitignore`, không commit) — sau khi
   ảnh lab đã xem, đúng thứ tự plan WEBSITE-012 T10–T13 (chụp rồi commit). Task chạm code cần `Docs/tasks/{ID}/changelog.md`
   mới tính là xong (`CLAUDE.md` root).
5. Báo cáo: bảng mỗi khung một hàng — ảnh tham chiếu (đường dẫn `References\…`) | lab elegant | lab modern | theme a — kèm
   một câu "giống ở…, khác có chủ đích ở… (theo mục Bỏ)". Rồi **dừng** chờ người ghi "Cổng mắt" ở phần 3.

## Giả định tôi đã tự đặt

Điều phải tự quyết mà không hỏi được (tên phiếu, chọn trang mẫu để chụp…) ⇒ liệt kê ở cuối báo cáo mỗi lần dừng.
