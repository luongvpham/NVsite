# image_template — ảnh mẫu dùng chung cho template, demo, component

> **Agent đọc file này trước.** Rồi mở đúng một index con, đừng quét cả thư mục và đừng đoán theo tên file (tên chỉ là số).
> Đây là kho ảnh, không phải app. Người đã xác nhận được phép dùng bộ ảnh (2026-12-29).

| Cần gì | Mở | Có |
|---|---|---|
| Hình minh hoạ màu cho thẻ, bước, điểm nổi bật, chân dung mẫu | [`icon/INDEX.md`](icon/INDEX.md) (dài: đọc 65 dòng đầu, rồi đọc đúng nhóm theo số dòng ghi ở đó) | 742 |
| Ảnh nền lớn cho Hero, dải kêu gọi | [`background-full/INDEX.md`](background-full/INDEX.md) | 74 |
| Hoạ tiết lặp | [`background-repeat/INDEX.md`](background-repeat/INDEX.md) | 321 |

Tìm nhanh: `grep -i "giao hàng" apps/image_template/icon/INDEX.md` · nền dễ đọc chữ:
`grep "sáng · êm" apps/image_template/background-*/INDEX.md`.

## Cách chọn

1. **Icon: chọn bộ trước, hình sau.** Mỗi mục trong index là một bộ cùng phong cách. Icon trong một khối phải cùng bộ;
   cả trang nên dùng một, tối đa hai bộ.
2. **Icon nét đơn đổi màu theo theme** (trang tối giản, sang trọng) ⇒ dùng prop `icon` lucide (`config/icon-set.json`, #123),
   không dùng ảnh ở đây.
3. **Nền có chữ đè lên:** ưu tiên `êm`, tránh `rối`.
4. **Hero01 và CtaBand02 phủ lớp tối, chữ trắng** ⇒ chọn ảnh nhóm "Tối" hoặc "Rực". Ảnh sáng đặt vào đó sẽ xỉn màu.
5. **Không dùng mục "⛔ Logo và dấu xác nhận"** của icon (ngân hàng, Zalo, Facebook, Bộ Công Thương…) để trang trí hay làm demo.
6. Có ảnh chụp thật đúng ngành ở `apps/lab/src/sample-images.json` (vd `spa/…`) thì Hero, Gallery, ImageText dùng ảnh đó trước.
7. **Đọc index là đủ để dùng, không cần mở ảnh hay đo lại**: mỗi dòng đã có cỡ px, tỉ lệ, dung lượng, nền trong suốt, màu chính (hex),
   nền còn có màu chữ và chỗ đặt chữ. Chỉ mở ảnh khi phân vân giữa hai ảnh gần giống nhau.
8. **Khớp màu với theme:** so mã hex ở `màu …` với màu của trang.

Một dòng đọc thế nào: `icon/441_1.png` ⇒ id trong lab `template/icon/441_1` (bỏ đuôi file); đường dẫn tính từ `apps/image_template/`.

Gợi ý nhanh theo ngành:

| Ngành | Icon | Nền lớn |
|---|---|---|
| Phòng khám, nha khoa | "Nghề nghiệp, nền tròn" (`441_1` bác sĩ, `441_26`, `441_27` y tá) | `12734`, `11127`, `17973908` |
| Spa, salon | ít hình hợp; `441_23`, `441_47`, hoặc lucide | `5333978` lá xanh, `5449076` trắng vàng, `42` |
| Bán hàng, giao hàng | "Giao hàng tận nơi", "Mua sắm và khuyến mãi" | `5291450`, `1245` |
| Giáo dục | "Trường học", "Học trực tuyến" | `7`, `5291450` |
| Bất động sản, xây dựng | "Nhà cao tầng 3D", "Xây dựng" | `bg_building`, `bgcity` |

Nền lớn trong bảng này phần nhiều là ảnh sáng: hợp khi làm nền khối chữ tối, không hợp Hero01 (xem mục 4).

## Đưa ảnh vào apps/lab

Lab không đọc thẳng thư mục này. Chỉ nhập **đúng những ảnh sẽ dùng**: lệnh dưới (Git Bash) đổi sang WebP ở
`apps/lab/public/samples/template/…` và ghi id vào `src/sample-images.json`.

```bash
cd apps/lab
node -e '
const sharp=require("sharp"),fs=require("fs"),path=require("path"),J="src/sample-images.json";
(async()=>{const ids=new Set(JSON.parse(fs.readFileSync(J,"utf8")));
for(const f of process.argv.slice(1)){const id="template/"+f.replace(/\.\w+$/,""),out="public/samples/"+id+".webp";
fs.mkdirSync(path.dirname(out),{recursive:true});let s=sharp("../image_template/"+f);
const pad=+(process.env.PAD??44);
s=f.startsWith("icon/")?s.resize(200,200,{fit:"contain",background:"#0000"}).extend({top:pad,bottom:pad,left:pad,right:pad,background:"#0000"}):s.resize(1600,1600,{fit:"inside",withoutEnlargement:true});
await s.webp({quality:82}).toFile(out);ids.add(id);console.log(id,fs.statSync(out).size)}
fs.writeFileSync(J,JSON.stringify([...ids].sort(),null,2)+"\n")})()' icon/441_1.png background-full/19690.jpg
```

Sau đó dùng như mọi ảnh mẫu: `image: { imageId: 'template/icon/441_1', alt: 'Bác sĩ' }`.

- **Icon** đã được chừa lề để không bị cắt trong khung tròn ⇒ hợp nhất với `FeatureGrid03`. Ảnh gốc chỉ ~200px, đừng phóng to.
- **Ảnh đại diện** (`Testimonials`, bộ "Chân dung nhân vật, nền tròn") ⇒ chạy lệnh trên với `PAD=0 node -e …`: hình đã có nền tròn sẵn,
  chừa lề nữa thì mặt bị nhỏ.
- **Nền lớn** ⇒ prop `image` của `Hero01`, `CtaBand02`.
- **Nền lặp chưa dùng được trong khối nào**: khung chung chưa có prop ảnh nền (đang lập plan ở
  [`WEBSITE-015`](../../Docs/tasks/WEBSITE-015/plan.md)). Đừng tự chèn CSS `background-image` vào component để lách.
- Chỉ dùng cho lab, demo. Website thật của shop chưa chọn được ảnh từ kho này (cũng là việc của WEBSITE-015).
- Commit WebP + `sample-images.json`; mỗi file ≤ 250 KB (test của lab chặn).

## Thêm, đổi, xoá ảnh

1. Chép ảnh vào đúng thư mục con (`icon`, `background-repeat`, `background-full`), hoặc xoá file không dùng nữa.
2. Ở gốc repo, chạy `pnpm images:index`. Ảnh mới được Claude xem, viết mô tả, xếp nhóm; ảnh đã xoá thì bỏ dòng; mọi số đo cập nhật lại.
3. Đọc lại các dòng `+` script in ra. Mô tả hay nhóm chưa đúng ⇒ sửa thẳng trong index con rồi chạy lại.

Mô tả đã có không bị viết lại; muốn viết lại một ảnh thì xoá dòng của nó rồi chạy. Cần `claude` CLI đã đăng nhập (ảnh mới được gửi
cho Claude). Không có thì tự viết dòng `` - `icon/ten.png` — mô tả `` vào nhóm hợp phong cách và chạy `pnpm images:index --no-ai`.
`--check` chỉ kiểm, lệch thì thoát mã 1 (chưa gắn vào CI).
