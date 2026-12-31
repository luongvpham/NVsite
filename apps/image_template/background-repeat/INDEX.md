# Index: background-repeat (nền lặp)

> Đọc [`../INDEX.md`](../INDEX.md) trước. Mỗi dòng một ảnh; lặp ở **đúng cỡ gốc**, không kéo giãn.

Dòng: `đường dẫn` — mô tả · rộng×cao px (tỉ lệ) · dung lượng gốc · tông · độ rối · màu chính (nhiều → ít) · màu chữ.

- **Mọi ảnh lặp nối liền cả hai chiều**, trừ dòng ghi `lộ đường nối khi lặp` (đã ghép 2×2 để xem) ⇒ `background-repeat: repeat`, `background-size` = cỡ gốc.
- `sáng`/`vừa`/`tối` = độ sáng trung bình; `êm`/`hơi rối`/`rối` = mức chênh sáng tối.
- `chữ tối` (#1a1a1a) / `chữ trắng`: tương phản ≥ 4.5:1 trên ít nhất 95% diện tích. `+ lớp phủ` = chưa đạt, phải có lớp phủ màu hoặc đặt chữ trong thẻ.
  Đạt tương phản mà `rối` thì vẫn khó đọc ⇒ có chữ thì chọn `êm`.
- `trong suốt N%`: phần trăm diện tích nhìn xuyên xuống màu nền khối.

Sửa tay chỉ phần mô tả, tên nhóm, phong cách nhóm; số đo và số dòng do `pnpm images:index` ghi.

## Các nhóm

- **Trung tính sáng** (18, dòng 27–48) — trắng, xám nhạt, kem; xem nhóm này trước, chọn dòng `êm`
- **Chất liệu mịn: vải, giấy, tường** (50, dòng 50–103) — gần như một màu; chọn dòng `êm` khi có chữ
- **Gỗ, gạch, đá, kim loại, cỏ** (40, dòng 105–148) — ảnh chất liệu; hợp quán cà phê, nội thất, xây dựng
- **Hình học, nét mảnh** (51, dòng 150–204) — sao, tròn, lưới Ả Rập; hợp làm hoạ tiết phụ
- **Khối đậm, tương phản cao** (60, dòng 206–269) — 3D, ca rô, sọc; dễ rối mắt, chỉ dùng mảng nhỏ
- **Hoa lá, trang trí cổ điển** (21, dòng 271–295) — hợp làm đẹp, tiệm cưới; xem độ rối trước khi dùng
- **Thiên nhiên và động vật** (28, dòng 297–328) — theo chủ đề, dễ át nội dung
- **Theo ngành và hoạt động** (27, dòng 330–360) — chỉ dùng khi đúng ngành
- **Lễ hội, bầu trời, chủ đề riêng** (26, dòng 362–391) — không dùng làm nền mặc định

## Trung tính sáng

_trắng, xám nhạt, kem; xem nhóm này trước, chọn dòng `êm`_

- `background-repeat/1032.png` — lưới đa giác xám nhạt · 225×225px (1:1) · 14KB · sáng · hơi rối · màu #dbdbdb #939393 · chữ tối
- `background-repeat/1034.png` — nốt nhạc xám trên trắng · 200×200px (1:1) · 7KB · sáng · êm · màu #f5f5f5 #cfcfcf · chữ tối
- `background-repeat/5008.png` — giấy be · 125×125px (1:1) · 29KB · sáng · êm · màu #e5cab6 · chữ tối
- `background-repeat/10031.png` — gạch trắng nổi · 260×250px (1.04:1) · 68KB · sáng · rối · màu #f1f1f1 #989898 #d1d1d1 · chữ tối + lớp phủ
- `background-repeat/10081.png` — gạch men trắng ô vuông · 200×200px (1:1) · 5KB · sáng · rối · màu #f0f0f0 #b4b4b4 #6a6a6a · chữ tối + lớp phủ
- `background-repeat/10121.png` — bánh kem, quà, ly xám rất nhạt, tiệm bánh · 150×150px (1:1) · 4KB · sáng · êm · màu #e9e9e9 · chữ tối
- `background-repeat/10131.png` — khuông nhạc xám trên trắng · 500×500px (1:1) · 48KB · sáng · êm · màu #fdfdfd #d5d5d5 · chữ tối
- `background-repeat/10161.png` — mê cung trắng xám · 300×300px (1:1) · 6KB · sáng · êm · màu #f1f1f1 · chữ tối
- `background-repeat/10191.png` — mũi tên đan trắng xám · 266×266px (1:1) · 40KB · sáng · êm · màu #f0f0f0 · chữ tối
- `background-repeat/10192.png` — vòng cung kem trên trắng, rất nhẹ · 200×200px (1:1) · 26KB · sáng · êm · màu #fffaf3 · chữ tối
- `background-repeat/10201.png` — lưới chữ Y trắng xám · 250×289px (0.87:1) · 13KB · sáng · êm · màu #f9f9f9 · chữ tối
- `background-repeat/10221.png` — máy bay và xe cổ nét mảnh · 300×300px (1:1) · 21KB · sáng · hơi rối · màu #ffffff · chữ tối
- `background-repeat/10241.png` — ô hoa lá xám nhạt · 400×400px (1:1) · 36KB · sáng · êm · màu #f2f2f2 · chữ tối
- `background-repeat/10271.png` — ô chéo hoa sao trắng xám · 300×300px (1:1) · 7KB · sáng · êm · màu #f0f0f0 · chữ tối
- `background-repeat/50011.png` — tường sần kem · 250×250px (1:1) · 115KB · sáng · hơi rối · màu #fceab4 #dac791 · chữ tối
- `background-repeat/50171.png` — da/giấy be hồng · 150×150px (1:1) · 27KB · sáng · êm · màu #dcc4b5 · chữ tối
- `background-repeat/bgMultiColor.png` — ô vuông nhiều màu, nền trong suốt · 432×437px (1:1) · 4KB · trong suốt 80% · màu #20a19f #ffe3ca #ffd769 · chữ theo màu nền khối
- `background-repeat/template_bg1.png` — chấm chéo xám 6×6px trên nền trong suốt, lớp phủ kết cấu · 6×6px (1:1) · 1KB · trong suốt 78% · màu #cfcfcf · chữ theo màu nền khối

## Chất liệu mịn: vải, giấy, tường

_gần như một màu; chọn dòng `êm` khi có chữ_

- `background-repeat/1013_.png` — ô nổi xanh tím nhạt · 250×250px (1:1) · 15KB · sáng · hơi rối · màu #b4b4e5 #343442 · chữ tối + lớp phủ
- `background-repeat/5001_.png` — vân mịn xanh ngọc nhạt · 250×250px (1:1) · 51KB · sáng · êm · màu #98cbcc · chữ tối
- `background-repeat/5002.png` — vân sần xanh ngọc nhạt · 250×250px (1:1) · 82KB · sáng · hơi rối · màu #97c9ca #b5e8e9 #78aaab · chữ tối
- `background-repeat/5003_.png` — vải lưới xanh ngọc nhạt · 250×250px (1:1) · 23KB · sáng · êm · màu #97cacb · chữ tối
- `background-repeat/5004.png` — giấy xanh ngọc nhạt · 250×250px (1:1) · 43KB · sáng · êm · màu #97cacb · chữ tối
- `background-repeat/5005.png` — vải hồng phấn · 250×250px (1:1) · 48KB · sáng · êm · màu #eecce5 · chữ tối
- `background-repeat/5006_.png` — tường sần xanh ngọc · 250×250px (1:1) · 79KB · sáng · hơi rối · màu #96c9ca #b3e6e7 #79acad · chữ tối
- `background-repeat/5007_.png` — sọc dọc xanh tím nhạt · 250×250px (1:1) · 15KB · sáng · êm · màu #b1b1ff · chữ tối
- `background-repeat/5008_.png` — giấy xanh dương · 250×250px (1:1) · 16KB · vừa · êm · màu #5989b5 · chữ tối + lớp phủ
- `background-repeat/5009.png` — vải lanh hồng đất · 125×125px (1:1) · 20KB · vừa · êm · màu #c69788 · chữ tối
- `background-repeat/5010.png` — vải nỉ tím hồng · 250×250px (1:1) · 59KB · vừa · êm · màu #9a739a · chữ tối + lớp phủ
- `background-repeat/5011.png` — vải lanh xanh tím nhạt · 250×250px (1:1) · 19KB · vừa · êm · màu #98a7c6 · chữ tối
- `background-repeat/5011_.png` — vải lanh xanh tím nhạt (trùng 5011) · 250×250px (1:1) · 19KB · vừa · êm · màu #98a7c6 · chữ tối
- `background-repeat/5012.png` — vân len xám xanh · 250×250px (1:1) · 35KB · vừa · êm · màu #758592 #91a1af · chữ tối + lớp phủ
- `background-repeat/5013_.png` — vải lanh xanh xám · 250×250px (1:1) · 36KB · vừa · êm · màu #718aa4 · chữ tối + lớp phủ
- `background-repeat/5015.png` — vải dệt xám đen · 250×250px (1:1) · 16KB · vừa · rối · màu #565964 #363745 #737c8a · chữ trắng + lớp phủ
- `background-repeat/5016.png` — giấy tím nhạt · 250×250px (1:1) · 167KB · vừa · êm · màu #af8cd0 · chữ tối
- `background-repeat/5017.png` — vải lanh hồng · 250×250px (1:1) · 73KB · sáng · êm · màu #d8a4a4 · chữ tối
- `background-repeat/5017_.png` — vải bò xanh đậm · 250×250px (1:1) · 31KB · tối · hơi rối · màu #0c1d31 #597191 #263951 · chữ trắng + lớp phủ
- `background-repeat/5018.png` — vải bò xanh sẫm vân chéo · 250×250px (1:1) · 26KB · tối · rối · màu #09151c #1b5768 #12285a · chữ trắng + lớp phủ
- `background-repeat/5019.png` — vải bò xanh nhạt · 250×250px (1:1) · 57KB · vừa · hơi rối · màu #6e8fb3 #4e6f93 · chữ tối + lớp phủ
- `background-repeat/5020.png` — hạt nhám đen · 250×250px (1:1) · 39KB · tối · hơi rối · màu #080908 #625057 #2c3328 · chữ trắng
- `background-repeat/5020_.png` — vải dệt xanh dương · 250×250px (1:1) · 14KB · vừa · êm · màu #45779c · chữ trắng + lớp phủ
- `background-repeat/5021.png` — vải lanh đỏ hồng · 250×250px (1:1) · 79KB · vừa · êm · màu #b6798d · chữ tối
- `background-repeat/5021_.png` — cát vàng nâu · 250×250px (1:1) · 170KB · vừa · hơi rối · màu #b78d48 #986e2b #d3ad69 · chữ tối + lớp phủ
- `background-repeat/5022.png` — giấy tím · 250×250px (1:1) · 67KB · vừa · êm · màu #ae82da · chữ tối
- `background-repeat/5022_.png` — vải dệt xanh đậm · 250×250px (1:1) · 15KB · tối · hơi rối · màu #32496c #50678b · chữ trắng
- `background-repeat/5023.png` — giấy xanh nhạt · 250×250px (1:1) · 13KB · sáng · êm · màu #adb6de · chữ tối
- `background-repeat/5024.png` — giấy nhàu đen · 250×250px (1:1) · 54KB · tối · êm · màu #161616 · chữ trắng
- `background-repeat/5025.png` — da xanh dương · 250×250px (1:1) · 16KB · vừa · hơi rối · màu #3f6ca5 #7587db · chữ trắng + lớp phủ
- `background-repeat/5026.png` — giấy tím hồng · 250×250px (1:1) · 73KB · sáng · êm · màu #caa4d8 · chữ tối
- `background-repeat/5027.png` — giấy tím rất nhạt · 250×250px (1:1) · 167KB · sáng · êm · màu #cecaea · chữ tối
- `background-repeat/5028.png` — loang xanh dương đậm · 400×400px (1:1) · 305KB · tối · hơi rối · màu #293a93 #4752b5 · chữ trắng
- `background-repeat/5029.png` — loang tím nhạt · 125×125px (1:1) · 24KB · sáng · êm · màu #e7c8f6 · chữ tối
- `background-repeat/5030.png` — vải tím hồng nhạt · 125×125px (1:1) · 38KB · sáng · hơi rối · màu #f3cef9 #cea8da · chữ tối
- `background-repeat/5031.png` — vân hồng tím đậm · 250×250px (1:1) · 136KB · sáng · hơi rối · màu #d68be9 #f9a6fe · chữ tối
- `background-repeat/50021.png` — tường sần xanh lá nhạt · 250×250px (1:1) · 101KB · sáng · hơi rối · màu #98c997 #b4e7b3 #79a978 · chữ tối
- `background-repeat/50041.png` — vân cọ cam · 250×250px (1:1) · 118KB · vừa · hơi rối · màu #f76f37 #d24e17 · chữ tối + lớp phủ
- `background-repeat/50042.png` — giấy xanh lá nhạt · 250×250px (1:1) · 42KB · sáng · êm · màu #b5e8af · chữ tối
- `background-repeat/50091.png` — tường sần vàng · 250×250px (1:1) · 144KB · sáng · hơi rối · màu #e8af38 · chữ tối + lớp phủ
- `background-repeat/50092.png` — vải lanh vàng rơm · 250×250px (1:1) · 84KB · sáng · êm · màu #ceb75b · chữ tối
- `background-repeat/50101.png` — nỉ đỏ đậm · 250×250px (1:1) · 168KB · tối · êm · màu #911214 · chữ trắng
- `background-repeat/50121.png` — vải lanh đỏ san hô · 250×250px (1:1) · 75KB · vừa · êm · màu #ce5b5b · chữ tối + lớp phủ
- `background-repeat/50122.png` — giấy nhàu vàng cam · 250×250px (1:1) · 107KB · sáng · hơi rối · màu #fecb7c #d9906d · chữ tối
- `background-repeat/50131.png` — vải lanh đỏ nâu · 250×250px (1:1) · 66KB · vừa · êm · màu #a34646 · chữ trắng
- `background-repeat/50181.png` — nỉ xanh lá đậm · 250×250px (1:1) · 36KB · vừa · hơi rối · màu #339966 · chữ tối
- `background-repeat/50222.png` — hạt xanh lá nhạt · 250×250px (1:1) · 202KB · sáng · hơi rối · màu #99cc99 · chữ tối
- `background-repeat/50261.png` — vải dệt nâu đỏ · 200×200px (1:1) · 57KB · vừa · rối · màu #936a52 #cd9372 #6c2a10 · chữ tối + lớp phủ
- `background-repeat/50271.png` — vải dệt xanh lục · 212×212px (1:1) · 132KB · vừa · hơi rối · màu #50916b #33704e #6db289 · chữ trắng + lớp phủ
- `background-repeat/k7OdINha.gif` — xanh lục đậm, vân lá chìm rất nhẹ · 344×186px (1.85:1) · 16KB · tối · êm · màu #00564d · chữ trắng

## Gỗ, gạch, đá, kim loại, cỏ

_ảnh chất liệu; hợp quán cà phê, nội thất, xây dựng_

- `background-repeat/1022.png` — đá mài terrazzo nâu · 125×125px (1:1) · 25KB · vừa · rối · màu #c6b8aa #f6dbbc #71625b · chữ tối + lớp phủ
- `background-repeat/1027.png` — kim loại hồng đục lỗ · 200×200px (1:1) · 54KB · vừa · rối · màu #551e2e #ad4f8f #703250 · chữ trắng + lớp phủ
- `background-repeat/1030.png` — sỏi đen · 200×200px (1:1) · 47KB · tối · hơi rối · màu #0a0a0a #302f30 #4d4d4e · chữ trắng
- `background-repeat/1031.png` — tấm thép đinh tán · 200×200px (1:1) · 30KB · vừa · rối · màu #acacac #707070 #cfcfcf · chữ tối + lớp phủ
- `background-repeat/1035.png` — kính vỡ nhiều màu · 250×250px (1:1) · 160KB · vừa · rối · màu #93afb0 · chữ tối + lớp phủ
- `background-repeat/1036 (1).png` — đá xanh ngọc · 125×125px (1:1) · 34KB · vừa · rối · màu #50928d #2b524e #66b5b0 · chữ trắng + lớp phủ
- `background-repeat/1036.png` — lục giác thép · 150×172px (0.87:1) · 22KB · vừa · rối · màu #909090 #aeaeae #717171 · chữ tối + lớp phủ
- `background-repeat/1043.png` — tấm thép xước · 150×150px (1:1) · 21KB · vừa · rối · màu #8f8f8f #707070 #aeaeae · chữ tối + lớp phủ
- `background-repeat/1046.png` — mây đan · 249×250px (1:1) · 110KB · vừa · rối · màu #32342b #8d8c73 #6e6c53 · chữ trắng + lớp phủ
- `background-repeat/1047.png` — đá lát cổ · 125×125px (1:1) · 32KB · vừa · rối · màu #897075 #cfb3af #6b5354 · chữ trắng + lớp phủ
- `background-repeat/1048.png` — thân gỗ xếp ngang · 250×250px (1:1) · 154KB · vừa · rối · màu #372615 #b3a991 #8c6f54 · chữ trắng + lớp phủ
- `background-repeat/1061.png` — gỗ ghép ô vuông · 175×175px (1:1) · 40KB · vừa · hơi rối · màu #b66c48 #d4ac78 #984d2c · chữ tối + lớp phủ
- `background-repeat/1063.png` — gỗ ghép hình thoi sáng · 150×150px (1:1) · 40KB · sáng · hơi rối · màu #e4c695 #b76c47 · chữ tối + lớp phủ
- `background-repeat/1064.png` — gỗ ghép hình thoi đỏ · 150×150px (1:1) · 35KB · vừa · hơi rối · màu #b86d49 #d0a672 · chữ tối + lớp phủ
- `background-repeat/1099.png` — lưới thép trên đen · 150×150px (1:1) · 11KB · tối · rối · màu #020202 #afafaf #909090 · chữ trắng + lớp phủ
- `background-repeat/5007.png` — gạch đen · 250×250px (1:1) · 24KB · tối · hơi rối · màu #111111 #4a4a4a · chữ trắng
- `background-repeat/5013.png` — đá dăm xám · 250×250px (1:1) · 136KB · vừa · rối · màu #918f8e #b0afaf #726e6d · chữ tối + lớp phủ
- `background-repeat/10042.png` — tấm đồng vàng · 100×100px (1:1) · 10KB · sáng · rối · màu #f8eeb0 #e9c971 #2c2a29 · chữ tối + lớp phủ
- `background-repeat/10051.png` — ván gỗ dọc nâu cam · 125×125px (1:1) · 28KB · vừa · hơi rối · màu #ad7035 #c48c55 · chữ tối + lớp phủ
- `background-repeat/10071.png` — gạch kem · 125×125px (1:1) · 33KB · sáng · hơi rối · màu #f3ca97 · chữ tối
- `background-repeat/10082.png` — gạch vàng cát · 250×250px (1:1) · 132KB · sáng · rối · màu #fef0b4 #f3cb98 #b08f6b · chữ tối + lớp phủ
- `background-repeat/10101.png` — thép chống trượt đỏ nâu · 250×250px (1:1) · 181KB · vừa · hơi rối · màu #af776d #70514f · chữ tối + lớp phủ
- `background-repeat/10122.png` — gạch đỏ sẫm · 250×250px (1:1) · 154KB · tối · hơi rối · màu #731102 #2d0c00 · chữ trắng
- `background-repeat/10123.png` — sàn gỗ ghép vuông sáng · 300×300px (1:1) · 156KB · sáng · hơi rối · màu #e6b890 · chữ tối
- `background-repeat/10133.png` — ô gỗ sáng · 150×150px (1:1) · 13KB · sáng · êm · màu #e9c8a9 · chữ tối
- `background-repeat/10141.png` — tấm thép gỉ · 125×125px (1:1) · 37KB · tối · hơi rối · màu #4f382c #8a4c24 · chữ trắng
- `background-repeat/10151.png` — gạch đỏ mạch xanh · 250×250px (1:1) · 110KB · vừa · rối · màu #cf2b16 #92120e · chữ trắng + lớp phủ
- `background-repeat/10162.png` — ván gỗ đỏ mận · 250×250px (1:1) · 128KB · tối · êm · màu #884a48 · chữ trắng
- `background-repeat/10181.png` — tấm gỗ đỏ đinh tán · 125×125px (1:1) · 14KB · vừa · hơi rối · màu #9b2719 #b2534c #c8736c · chữ trắng + lớp phủ
- `background-repeat/10182.png` — ván gỗ có thanh ngang · 150×150px (1:1) · 36KB · vừa · hơi rối · màu #a98b74 #956d54 #c8b3a6 · chữ tối + lớp phủ
- `background-repeat/10242.png` — gỗ lục giác · 300×349px (0.86:1) · 202KB · sáng · hơi rối · màu #d2b08d #b9936c · chữ tối
- `background-repeat/10393.png` — sàn gỗ nhiều cỡ · 250×250px (1:1) · 102KB · vừa · hơi rối · màu #ad8b71 #c7a896 · chữ tối + lớp phủ
- `background-repeat/10431.png` — ván gỗ nâu dọc · 150×150px (1:1) · 26KB · vừa · hơi rối · màu #6b4c38 #a77957 · chữ trắng + lớp phủ
- `background-repeat/10501.png` — sàn gỗ sáng ghép vuông · 300×300px (1:1) · 77KB · sáng · êm · màu #d8b695 · chữ tối
- `background-repeat/10531.png` — gỗ khối lập phương · 225×260px (0.87:1) · 93KB · vừa · hơi rối · màu #b48878 #936758 · chữ tối + lớp phủ
- `background-repeat/50141.png` — sỏi nâu · 250×250px (1:1) · 168KB · vừa · rối · màu #af8d71 #cfad8f #906d52 · chữ tối + lớp phủ
- `background-repeat/50172.png` — cỏ xanh · 250×250px (1:1) · 168KB · vừa · hơi rối · màu #69b530 #8bd250 · chữ tối + lớp phủ
- `background-repeat/50221.png` — vỏ cây · 300×300px (1:1) · 246KB · vừa · hơi rối · màu #4b3730 #68564a #948872 · chữ trắng + lớp phủ
- `background-repeat/103612.png` — đá xanh ngọc (gần giống 1036 (1)) · 250×250px (1:1) · 135KB · vừa · rối · màu #50928d #2b514e #66b5b0 · chữ trắng + lớp phủ
- `background-repeat/104312.png` — thép chống trượt xanh xám · 150×150px (1:1) · 42KB · vừa · rối · màu #888e98 #4c5875 · chữ trắng + lớp phủ

## Hình học, nét mảnh

_sao, tròn, lưới Ả Rập; hợp làm hoạ tiết phụ_

- `background-repeat/1021.png` — bát giác mận · 150×150px (1:1) · 5KB · tối · hơi rối · màu #400e1c #6b3353 · chữ trắng
- `background-repeat/1029.png` — hoa nét cam · 150×150px (1:1) · 25KB · vừa · hơi rối · màu #e03d0b #ff6415 #fc8e4f · chữ tối + lớp phủ
- `background-repeat/1033.png` — vòng cong hồng nhạt · 100×100px (1:1) · 4KB · sáng · êm · màu #f2dded · chữ tối
- `background-repeat/1039.png` — khối chữ Y xám đen · 164×189px (0.87:1) · 30KB · tối · hơi rối · màu #393939 #696969 · chữ trắng
- `background-repeat/1041.png` — sao nét trắng trên xanh đậm · 150×150px (1:1) · 23KB · tối · hơi rối · màu #264d67 #4e748e · chữ trắng + lớp phủ
- `background-repeat/1050.png` — vòng cong xanh xám · 176×176px (1:1) · 9KB · vừa · hơi rối · màu #9cafb7 #4381a4 · chữ tối + lớp phủ
- `background-repeat/1062.png` — hoa văn Ma Rốc trên vải xanh · 150×150px (1:1) · 46KB · tối · hơi rối · màu #25445a · chữ trắng + lớp phủ
- `background-repeat/1063 (1).png` — nan đan xanh dương · 213×246px (0.87:1) · 41KB · tối · hơi rối · màu #3674a1 #1f425c · chữ trắng + lớp phủ
- `background-repeat/1109.png` — hoa sợi đỏ trên đen · 150×150px (1:1) · 25KB · tối · rối · màu #000000 #969595 #cc3101 · chữ trắng + lớp phủ
- `background-repeat/1123.png` — hoa sợi xanh ngọc trên xanh đêm · 150×150px (1:1) · 30KB · tối · rối · màu #0b3841 #91ed9b #24abc4 · chữ trắng + lớp phủ
- `background-repeat/10163.png` — hoa văn Ma Rốc nâu vàng · 150×150px (1:1) · 47KB · vừa · rối · màu #71584f #f3d18e · chữ trắng + lớp phủ
- `background-repeat/10205.png` — lưới đa giác xám ô liu · 225×225px (1:1) · 18KB · vừa · rối · màu #b2b299 #34341a · chữ tối + lớp phủ
- `background-repeat/10211.png` — vảy cá đỏ sẫm · 300×300px (1:1) · 146KB · tối · hơi rối · màu #731009 #8f3129 · chữ trắng
- `background-repeat/10212.png` — lưới đa giác cam đất · 225×225px (1:1) · 16KB · vừa · rối · màu #e6997f #671a01 · chữ tối + lớp phủ
- `background-repeat/10213.png` — vòng tròn vàng · 300×300px (1:1) · 20KB · sáng · êm · màu #e9c535 · chữ tối
- `background-repeat/10222.png` — vòng cung đỏ vàng · 200×200px (1:1) · 40KB · vừa · rối · màu #9c2000 #ee6b00 #f8b000 · chữ tối + lớp phủ
- `background-repeat/10231.png` — hình thoi cam san hô · 200×200px (1:1) · 8KB · sáng · hơi rối · màu #ffaf88 #f1725f · chữ tối
- `background-repeat/10243.png` — hoa văn Ma Rốc xanh lục · 200×200px (1:1) · 14KB · vừa · rối · màu #407f60 #204030 #74e5ad · chữ trắng + lớp phủ
- `background-repeat/10251.png` — nan đan đỏ · 125×125px (1:1) · 8KB · vừa · hơi rối · màu #9c343d #d66e77 · chữ trắng + lớp phủ
- `background-repeat/10275.png` — mê cung xanh ngọc · 180×180px (1:1) · 66KB · sáng · hơi rối · màu #98cdb7 #36ae98 · chữ tối
- `background-repeat/10282.png` — sao nét trên đỏ cam · 250×250px (1:1) · 38KB · vừa · êm · màu #cc3300 · chữ trắng + lớp phủ
- `background-repeat/10301.png` — mê cung đỏ · 300×300px (1:1) · 6KB · tối · hơi rối · màu #990000 #cc3300 · chữ trắng
- `background-repeat/10302.png` — ô chéo hoa sao nâu cam · 200×200px (1:1) · 20KB · tối · hơi rối · màu #963a05 #591b00 · chữ trắng + lớp phủ
- `background-repeat/10303.png` — khối chữ Y nâu · 328×378px (0.87:1) · 84KB · vừa · êm · màu #6f5a31 · chữ trắng + lớp phủ
- `background-repeat/10311.png` — hoa tuyết đỏ · 200×200px (1:1) · 41KB · tối · hơi rối · màu #990000 #c93000 · chữ trắng
- `background-repeat/10313.png` — thoi sọc xanh lá nhạt · 200×200px (1:1) · 10KB · sáng · hơi rối · màu #dbfd97 #b7bbb0 · chữ tối
- `background-repeat/10321.png` — ô chéo hoa sao đỏ sẫm · 400×400px (1:1) · 22KB · tối · hơi rối · màu #792522 · chữ trắng + lớp phủ
- `background-repeat/10322.png` — mũi tên đan cam · 133×133px (1:1) · 4KB · vừa · hơi rối · màu #f07659 #f9ae62 · chữ tối
- `background-repeat/10331.png` — sao nét trên xanh lục đậm · 250×250px (1:1) · 46KB · tối · hơi rối · màu #044d29 #2e9445 · chữ trắng + lớp phủ
- `background-repeat/10381.png` — hoa nét cam đào · 260×300px (0.87:1) · 22KB · sáng · êm · màu #f2955e · chữ tối
- `background-repeat/10391.png` — mê cung lục giác đỏ hồng · 250×289px (0.87:1) · 82KB · vừa · hơi rối · màu #ca4f49 #ffaca7 #f4635b · chữ tối + lớp phủ
- `background-repeat/10392.png` — vòng tròn nét cam · 150×173px (0.87:1) · 15KB · vừa · êm · màu #f0640c #f08c52 · chữ tối
- `background-repeat/10412.png` — hoa nét vàng · 260×300px (0.87:1) · 27KB · sáng · êm · màu #ffe166 · chữ tối
- `background-repeat/10422.png` — nút thắt nâu · 200×200px (1:1) · 14KB · vừa · hơi rối · màu #a65c3a #66402e #ca7854 · chữ trắng + lớp phủ
- `background-repeat/10432.png` — hoa nét xanh lá · 130×150px (0.87:1) · 10KB · sáng · êm · màu #99cc66 · chữ tối
- `background-repeat/10442.png` — sao nét vàng đất · 150×150px (1:1) · 18KB · sáng · êm · màu #cbae51 #e5ca76 · chữ tối
- `background-repeat/10462.png` — ô chéo hoa sao cam · 100×100px (1:1) · 5KB · vừa · hơi rối · màu #985504 #d97803 #d7ae5c · chữ trắng + lớp phủ
- `background-repeat/10463.png` — ô chéo hoa sao xanh lá · 150×150px (1:1) · 7KB · vừa · hơi rối · màu #55875f · chữ trắng + lớp phủ
- `background-repeat/10472.png` — sao nét trên xanh ngọc · 150×150px (1:1) · 24KB · vừa · hơi rối · màu #197d73 #59b1a8 · chữ trắng + lớp phủ
- `background-repeat/10511.png` — vảy sóng nâu cam · 300×240px (1.25:1) · 26KB · vừa · hơi rối · màu #95560e #d57b14 #e79e4c · chữ tối + lớp phủ
- `background-repeat/10552.png` — nan đan xanh lục · 225×260px (0.87:1) · 51KB · tối · hơi rối · màu #227e4e #114127 · chữ trắng + lớp phủ
- `background-repeat/10561.png` — vảy sóng vàng · 150×120px (1.25:1) · 20KB · sáng · êm · màu #edd054 #f3e293 · chữ tối
- `background-repeat/10571.png` — vảy sóng xanh lục · 300×240px (1.25:1) · 44KB · vừa · hơi rối · màu #198f56 #48b27f #76d0a5 · chữ tối + lớp phủ
- `background-repeat/10631.png` — nan đan xanh dương (trùng 1063 (1)) · 213×246px (0.87:1) · 41KB · tối · hơi rối · màu #3674a1 #1f425c · chữ trắng + lớp phủ
- `background-repeat/103012.png` — hoa văn bo tròn xanh xám · 125×125px (1:1) · 16KB · vừa · hơi rối · màu #94b3c5 #5b7889 · chữ tối + lớp phủ
- `background-repeat/103112.png` — gạch đan xanh xám · 100×100px (1:1) · 1KB · vừa · êm · màu #415569 #58738e · chữ trắng
- `background-repeat/103512.png` — hoa nét trên xanh dương · 200×200px (1:1) · 69KB · vừa · êm · màu #365ba6 #4f77c6 · chữ trắng
- `background-repeat/104212.png` — hoa nét xanh lục đậm · 150×150px (1:1) · 27KB · tối · hơi rối · màu #014039 #1d7272 #559392 · chữ trắng + lớp phủ
- `background-repeat/105312.png` — nút thắt xanh đêm · 150×150px (1:1) · 33KB · vừa · hơi rối · màu #394f69 #546b86 #1c314a · chữ trắng + lớp phủ
- `background-repeat/105612.png` — vòng tròn nét trên xanh đêm · 150×173px (0.87:1) · 16KB · tối · hơi rối · màu #304b61 #508f90 · chữ trắng + lớp phủ
- `background-repeat/pattern.jpg` — vạch cong vàng và đen trên xanh đậm, nhã · 625×625px (1:1) · 51KB · tối · êm · màu #2a4264 · chữ trắng

## Khối đậm, tương phản cao

_3D, ca rô, sọc; dễ rối mắt, chỉ dùng mảng nhỏ_

- `background-repeat/1003.png` — đan xanh dương · 125×125px (1:1) · 5KB · vừa · rối · màu #7594d0 #2d2c2c #586b91 · chữ tối + lớp phủ
- `background-repeat/1004.png` — ô đen vòng tròn nổi · 125×125px (1:1) · 8KB · tối · hơi rối · màu #303030 #141414 #4e4e4e · chữ trắng
- `background-repeat/1004_.png` — đan xanh nhạt · 125×125px (1:1) · 5KB · vừa · rối · màu #ccdcfe #2d2c2b #4a4c52 · chữ tối + lớp phủ
- `background-repeat/1005.png` — ca rô chéo tím · 125×125px (1:1) · 24KB · vừa · êm · màu #8a54b6 · chữ trắng + lớp phủ
- `background-repeat/1008.png` — chóp xám · 125×125px (1:1) · 5KB · vừa · rối · màu #6e6e6e #8d8d8d #010101 · chữ trắng + lớp phủ
- `background-repeat/1014_.png` — sợi rối xanh nhạt · 125×125px (1:1) · 6KB · sáng · êm · màu #a3bdc8 · chữ tối
- `background-repeat/1033.gif` — ô vuông đỏ · 300×300px (1:1) · 68KB · vừa · hơi rối · màu #c26666 #a41a1a · chữ trắng + lớp phủ
- `background-repeat/1038.png` — ô màu kiểu Mondrian · 125×125px (1:1) · 2KB · sáng · rối · màu #fefefe #000000 #ffff00 · chữ tối + lớp phủ
- `background-repeat/1040.png` — vạn hoa tím · 150×150px (1:1) · 26KB · vừa · rối · màu #7c7caf #010130 #58588a · chữ tối + lớp phủ
- `background-repeat/1044.png` — thoi xanh thép · 150×151px (1:1) · 34KB · vừa · rối · màu #8897ad #323846 #66758d · chữ trắng + lớp phủ
- `background-repeat/1053.png` — sọc chéo cam xanh · 180×180px (1:1) · 7KB · vừa · rối · màu #ffd393 #fe974f #9c9b7a · chữ tối + lớp phủ
- `background-repeat/1054.png` — sọc chéo nhiều màu · 180×180px (1:1) · 6KB · vừa · rối · màu #c24b47 #c4a073 #f2e053 · chữ tối + lớp phủ
- `background-repeat/1058.png` — ca rô chéo cam xanh · 180×180px (1:1) · 71KB · vừa · hơi rối · màu #f38e54 #96906f #95503a · chữ tối + lớp phủ
- `background-repeat/1059 (1).png` — ống đan xanh ngọc · 205×178px (1.15:1) · 44KB · vừa · rối · màu #b0e8ec #34767a #50bec6 · chữ tối + lớp phủ
- `background-repeat/1059.png` — ca rô chéo nhiều màu · 180×180px (1:1) · 54KB · vừa · hơi rối · màu #d49251 #8a777a #94a786 · chữ tối + lớp phủ
- `background-repeat/1087.png` — ô vuông đen trắng · 150×150px (1:1) · 4KB · vừa · rối · màu #fdfdfd #000000 · chữ tối + lớp phủ
- `background-repeat/1089.png` — chóp xám viền đỏ · 150×150px (1:1) · 20KB · tối · hơi rối · màu #4f4f4f #6d6d6d #960706 · chữ trắng + lớp phủ
- `background-repeat/1097.png` — xoáy lửa cam đen · 150×150px (1:1) · 26KB · tối · rối · màu #000000 #d75100 #eb8e00 · chữ trắng + lớp phủ
- `background-repeat/1100.png` — khối trắng đen · 125×144px (0.87:1) · 8KB · vừa · rối · màu #fefefe #000000 #818181 · chữ tối + lớp phủ
- `background-repeat/1103.png` — khối đen trắng rỗng · 250×287px (0.87:1) · 35KB · vừa · rối · màu #989898 #fefefe #010101 · chữ tối + lớp phủ
- `background-repeat/1106.png` — khối xám đục lỗ · 150×173px (0.87:1) · 23KB · vừa · rối · màu #151515 #707070 #8f8f8f · chữ trắng + lớp phủ
- `background-repeat/1113.png` — sọc cảnh báo vàng đen · 150×150px (1:1) · 33KB · vừa · rối · màu #322e2f #f0a431 · chữ trắng + lớp phủ
- `background-repeat/1115.png` — lục giác hồng tím · 100×115px (0.87:1) · 18KB · vừa · hơi rối · màu #74297e #ac3073 #d33b3b · chữ trắng + lớp phủ
- `background-repeat/1117.png` — ống đan xanh rêu · 150×173px (0.87:1) · 25KB · vừa · hơi rối · màu #4c6831 #aac8cd · chữ trắng + lớp phủ
- `background-repeat/1122.png` — gạch chéo xanh nâu · 150×150px (1:1) · 16KB · vừa · rối · màu #7d4a21 #374229 #328acc · chữ tối + lớp phủ
- `background-repeat/1124.png` — chữ X tím trên xanh lá · 125×125px (1:1) · 14KB · vừa · hơi rối · màu #8ab770 · chữ tối + lớp phủ
- `background-repeat/1125.png` — gạch chéo hồng tím · 150×150px (1:1) · 15KB · vừa · rối · màu #c094cb #836346 #374229 · chữ tối + lớp phủ
- `background-repeat/1128.png` — gạch chéo đỏ tím · 150×150px (1:1) · 15KB · vừa · rối · màu #cb9142 #602157 #992d3c · chữ tối + lớp phủ
- `background-repeat/1129.png` — chấm tròn đỏ trên xanh · 200×200px (1:1) · 42KB · vừa · rối · màu #7f2e39 #0b4a4c #d3818b · chữ trắng + lớp phủ
- `background-repeat/1131.png` — ô vuông lồng xanh · 150×150px (1:1) · 2KB · vừa · rối · màu #112436 #e9eec9 #287b42 · chữ trắng + lớp phủ
- `background-repeat/1135.png` — gạch so le xanh lá · 200×200px (1:1) · 3KB · vừa · hơi rối · màu #69cd6a #40bfbb #d9db94 · chữ tối
- `background-repeat/1136.png` — gạch chéo nâu · 150×150px (1:1) · 16KB · vừa · rối · màu #a7926b #c2e1af #4a3038 · chữ tối + lớp phủ
- `background-repeat/1141.png` — khối zigzag xanh tím · 130×113px (1.15:1) · 4KB · vừa · rối · màu #93d47d #2b7282 #612b82 · chữ trắng + lớp phủ
- `background-repeat/1148.png` — khối lập phương pastel · 260×225px (1.16:1) · 13KB · vừa · rối · màu #ffbaff #ffb9b0 #baffef · chữ tối + lớp phủ
- `background-repeat/10021.png` — bàn cờ nâu kem · 250×250px (1:1) · 4KB · vừa · rối · màu #663333 #f8ecc4 · chữ tối + lớp phủ
- `background-repeat/10032.png` — đan cam · 125×125px (1:1) · 5KB · vừa · rối · màu #fd9833 #2c2b29 #6e4c2b · chữ tối + lớp phủ
- `background-repeat/10041.png` — đan cam nhạt · 125×125px (1:1) · 5KB · vừa · rối · màu #fecc99 #2c2b2a #af8f6e · chữ tối + lớp phủ
- `background-repeat/10071_.png` — ô vuông xanh lồng nhau · 125×125px (1:1) · 10KB · vừa · hơi rối · màu #8fa9d4 #dce5fa #6e8bb3 · chữ tối + lớp phủ
- `background-repeat/10132.png` — sọc chéo cam · 200×200px (1:1) · 5KB · sáng · hơi rối · màu #e68757 #ffb996 #cc6633 · chữ tối
- `background-repeat/10134.png` — khối xanh lá · 400×400px (1:1) · 175KB · vừa · rối · màu #cdfccd #666633 #98cb65 · chữ tối + lớp phủ
- `background-repeat/10142.png` — khối cam · 200×200px (1:1) · 15KB · sáng · hơi rối · màu #ff9933 #ff6633 #ffcc98 · chữ tối
- `background-repeat/10204.png` — ca rô vàng · 200×200px (1:1) · 2KB · sáng · hơi rối · màu #ffb319 #ffdc54 · chữ tối
- `background-repeat/10223.png` — chóp vàng kim · 125×125px (1:1) · 15KB · vừa · rối · màu #2d0900 #fef890 #cdb652 · chữ tối + lớp phủ
- `background-repeat/10261.png` — ca rô hồng · 100×100px (1:1) · 2KB · vừa · hơi rối · màu #ee7387 #cc4b56 · chữ tối + lớp phủ
- `background-repeat/10273.png` — vạn hoa cam · 150×150px (1:1) · 30KB · vừa · rối · màu #fdaf7c #823502 #d68957 · chữ tối + lớp phủ
- `background-repeat/10283.png` — ô vuông vàng · 300×300px (1:1) · 4KB · sáng · rối · màu #ffe744 #c88200 · chữ tối
- `background-repeat/10291.png` — chóp vàng đồng · 250×250px (1:1) · 43KB · vừa · rối · màu #d8a85a #b88847 · chữ tối + lớp phủ
- `background-repeat/10323.png` — khối nâu · 250×289px (0.87:1) · 22KB · vừa · rối · màu #b68a3b #77591b #332800 · chữ trắng + lớp phủ
- `background-repeat/10324.png` — vạn hoa xanh lá · 150×150px (1:1) · 30KB · vừa · rối · màu #7dca97 #004a12 · chữ tối + lớp phủ
- `background-repeat/10383.png` — khối rỗng xanh lá · 300×344px (0.87:1) · 42KB · vừa · rối · màu #669966 #99cc99 #ccffcc · chữ tối + lớp phủ
- `background-repeat/10411.png` — lục giác cam đen · 150×173px (0.87:1) · 13KB · vừa · rối · màu #f3c196 #000000 #854610 · chữ tối + lớp phủ
- `background-repeat/10424.png` — gạch so le ô liu · 200×200px (1:1) · 3KB · vừa · rối · màu #c7c7a1 #797952 #eeeec7 · chữ tối + lớp phủ
- `background-repeat/10471.png` — chấm tròn vàng · 200×200px (1:1) · 36KB · sáng · hơi rối · màu #ead239 #f6eba7 #d0b710 · chữ tối
- `background-repeat/10512.png` — khối zigzag nâu · 130×113px (1.15:1) · 4KB · vừa · rối · màu #ffeaa7 #c49761 #5f4b3a · chữ tối + lớp phủ
- `background-repeat/10532.png` — khối xanh lục · 160×138px (1.16:1) · 9KB · vừa · hơi rối · màu #34894d #255633 #40bf66 · chữ trắng + lớp phủ
- `background-repeat/10581.png` — khối rỗng xanh lá · 260×225px (1.16:1) · 24KB · vừa · rối · màu #8cb153 #b9df81 #4e711b · chữ tối + lớp phủ
- `background-repeat/10601.png` — khối kim loại xanh ngọc · 225×260px (0.87:1) · 91KB · vừa · hơi rối · màu #007572 #30b4ab #6ed3c9 · chữ tối + lớp phủ
- `background-repeat/10621.png` — vòng đan xanh · 185×214px (0.86:1) · 34KB · vừa · rối · màu #92acd2 #152337 #b8cae3 · chữ tối + lớp phủ
- `background-repeat/104612.png` — khối lục giác xanh sáng · 130×150px (0.87:1) · 11KB · vừa · hơi rối · màu #43a2f6 #43e4f6 #81ecc5 · chữ tối + lớp phủ
- `background-repeat/105812.png` — khối xanh xám · 320×277px (1.16:1) · 15KB · vừa · rối · màu #79a8b9 #3c6b7c #cbdbe1 · chữ tối + lớp phủ

## Hoa lá, trang trí cổ điển

_hợp làm đẹp, tiệm cưới; xem độ rối trước khi dùng_

- `background-repeat/1001.png` — hoa sắt uốn đen trên xám · 250×250px (1:1) · 21KB · tối · hơi rối · màu #5d5c5b #050505 · chữ trắng
- `background-repeat/1002.png` — dây uốn mảnh trên xám đen · 250×250px (1:1) · 46KB · tối · hơi rối · màu #383431 #707070 #52504f · chữ trắng
- `background-repeat/1008_.png` — ảnh hoa tím · 250×250px (1:1) · 56KB · vừa · rối · màu #b4ace7 #978ecc #756dac · chữ tối + lớp phủ
- `background-repeat/1013.png` — hoa sắt uốn trắng đen · 250×250px (1:1) · 70KB · vừa · rối · màu #b2b2b2 #919191 #717171 · chữ tối + lớp phủ
- `background-repeat/1023.png` — dây hoa đỏ xám · 125×125px (1:1) · 18KB · vừa · rối · màu #676767 #980202 #323232 · chữ trắng + lớp phủ
- `background-repeat/1024.png` — hoa văn damask tím cam · 125×125px (1:1) · 30KB · tối · hơi rối · màu #68196d #371569 #864955 · chữ trắng + lớp phủ
- `background-repeat/1026.png` — ren tròn trên đen · 200×200px (1:1) · 27KB · tối · hơi rối · màu #030303 #2d2d2d · chữ trắng
- `background-repeat/1055.png` — hoa sao xanh ngọc · 125×125px (1:1) · 20KB · vừa · hơi rối · màu #018a7c #24a89b #fd9605 · chữ tối + lớp phủ
- `background-repeat/1082.png` — thêu chữ thập · 200×200px (1:1) · 67KB · vừa · rối · màu #faedca #0c0d0d #b3ab8d · chữ tối + lớp phủ
- `background-repeat/1107.png` — dây hoa nâu trên xanh nhạt, nhã · 150×150px (1:1) · 25KB · sáng · rối · màu #d2e0e7 #6d575f · chữ tối + lớp phủ
- `background-repeat/1130.png` — cành lá hồng trên xanh nhạt · 150×150px (1:1) · 21KB · sáng · hơi rối · màu #bad3e1 #dd5e92 · chữ tối
- `background-repeat/5003.png` — loang vàng tím · 250×250px (1:1) · 130KB · sáng · êm · màu #cbafce #d5d7b0 · chữ tối
- `background-repeat/10052.png` — hoa tròn xanh ô liu · 125×125px (1:1) · 25KB · vừa · rối · màu #6c6e44 #e4e786 #bac200 · chữ trắng + lớp phủ
- `background-repeat/10092.png` — sóng xoáy xanh nâu · 125×125px (1:1) · 36KB · sáng · hơi rối · màu #969648 #bae8ae #a3b673 · chữ tối
- `background-repeat/10172.png` — damask trắng trên vàng · 150×150px (1:1) · 18KB · sáng · hơi rối · màu #fede57 #fffefc · chữ tối
- `background-repeat/10274.png` — hoa sen vàng nhạt · 300×300px (1:1) · 34KB · sáng · êm · màu #ffd452 #ffe492 · chữ tối
- `background-repeat/10312.png` — hoa đan cam · 150×150px (1:1) · 53KB · vừa · hơi rối · màu #b65012 #f77424 #f5904e · chữ tối + lớp phủ
- `background-repeat/10361.png` — hoa cổ điển hồng cam · 250×250px (1:1) · 43KB · sáng · hơi rối · màu #ffc894 #ff6936 #ff9967 · chữ tối
- `background-repeat/10382.png` — ô mặt trời vàng · 200×200px (1:1) · 24KB · sáng · hơi rối · màu #ffff98 #ffe167 #ffcd04 · chữ tối
- `background-repeat/10421.png` — ô hoa lá đỏ · 400×400px (1:1) · 51KB · tối · hơi rối · màu #cc3300 #990000 · chữ trắng
- `background-repeat/10441.png` — chấm hoa giấy hồng · 300×300px (1:1) · 129KB · sáng · êm · màu #f8b4af · chữ tối

## Thiên nhiên và động vật

_theo chủ đề, dễ át nội dung_

- `background-repeat/1006.png` — vỏ sò, sao biển · 125×125px (1:1) · 36KB · sáng · rối · màu #cdefea #cfc894 · chữ tối + lớp phủ
- `background-repeat/1007.png` — bông tuyết trên xanh · 125×125px (1:1) · 26KB · sáng · hơi rối · màu #84b9d2 #f0fdfe · chữ tối
- `background-repeat/1007_.png` — chim bay cam vàng · 250×250px (1:1) · 21KB · sáng · hơi rối · màu #f8c300 #e77844 #fffffe · chữ tối
- `background-repeat/1010.png` — chim trắng đen · 125×125px (1:1) · 10KB · vừa · rối · màu #fdfdfd #000000 #d1d1d1 · chữ tối + lớp phủ
- `background-repeat/1012.png` — côn trùng nhiều màu · 125×125px (1:1) · 16KB · vừa · hơi rối · màu #757575 · chữ trắng + lớp phủ
- `background-repeat/1014.png` — lá phong xám · 125×125px (1:1) · 5KB · tối · rối · màu #191919 #808080 · chữ trắng + lớp phủ
- `background-repeat/1015.png` — bướm · 125×125px (1:1) · 20KB · sáng · hơi rối · màu #efc988 #bae85c #f0a843 · chữ tối
- `background-repeat/1020.png` — dâu tây đỏ · 125×125px (1:1) · 10KB · tối · hơi rối · màu #d9242b #9a2621 · chữ trắng
- `background-repeat/1025.png` — lá phong nâu · 125×125px (1:1) · 16KB · tối · rối · màu #996633 #020201 #989865 · chữ trắng + lớp phủ
- `background-repeat/1025_.png` — bọt nước xanh · 300×300px (1:1) · 20KB · vừa · hơi rối · màu #008dd2 #67c1ee · chữ tối
- `background-repeat/1045.png` — ảnh dâu tây · 250×250px (1:1) · 184KB · vừa · rối · màu #cf1625 · chữ tối + lớp phủ
- `background-repeat/1056.png` — nấm · 125×125px (1:1) · 18KB · sáng · hơi rối · màu #a3c380 · chữ tối + lớp phủ
- `background-repeat/1057.png` — cá và rong · 125×125px (1:1) · 23KB · vừa · hơi rối · màu #7bc4a1 #96caee #1392d0 · chữ tối + lớp phủ
- `background-repeat/1065.png` — lá vàng · 200×199px (1:1) · 79KB · vừa · rối · màu #edce4f #d2b031 · chữ tối + lớp phủ
- `background-repeat/1067.png` — lá đỏ cam · 200×200px (1:1) · 83KB · vừa · rối · màu #f2b070 #cd332f #4d1411 · chữ tối + lớp phủ
- `background-repeat/5001.png` — vằn ngựa · 125×125px (1:1) · 37KB · vừa · rối · màu #111010 #d1d2cd #b2b2ae · chữ trắng + lớp phủ
- `background-repeat/10043.png` — hươu cao cổ · 125×125px (1:1) · 17KB · sáng · hơi rối · màu #cccd33 #99992d · chữ tối
- `background-repeat/10061.png` — ong và tổ ong · 250×250px (1:1) · 40KB · sáng · hơi rối · màu #ffd45e #f9b815 · chữ tối
- `background-repeat/10083.png` — chim trên dây · 250×250px (1:1) · 16KB · sáng · rối · màu #ffff3e #010100 · chữ tối + lớp phủ
- `background-repeat/10084.png` — bướm và cỏ ba lá · 125×125px (1:1) · 22KB · vừa · rối · màu #81b721 #fefefd #adca14 · chữ tối + lớp phủ
- `background-repeat/10091.png` — bướm cam vàng · 250×250px (1:1) · 64KB · sáng · rối · màu #ffee6a #ffd104 #e0642c · chữ tối + lớp phủ
- `background-repeat/10102.png` — voi xanh lá · 125×125px (1:1) · 16KB · vừa · hơi rối · màu #99cc33 #679931 · chữ tối
- `background-repeat/10202.png` — lá đỏ · 200×200px (1:1) · 82KB · vừa · hơi rối · màu #e85334 #0d0505 #b13130 · chữ trắng + lớp phủ
- `background-repeat/10341.png` — sinh vật biển cam · 300×300px (1:1) · 22KB · sáng · êm · màu #f2955e · chữ tối
- `background-repeat/10362.png` — chó săn nâu · 225×225px (1:1) · 32KB · vừa · hơi rối · màu #997e67 #684e37 · chữ tối + lớp phủ
- `background-repeat/10443.png` — giọt nước xanh ngọc · 300×300px (1:1) · 135KB · sáng · hơi rối · màu #7ad1c4 · chữ tối + lớp phủ
- `background-repeat/10491.png` — thể thao và cưỡi ngựa xanh nhạt · 150×150px (1:1) · 7KB · sáng · hơi rối · màu #99cccc #669999 · chữ tối
- `background-repeat/10551.png` — thú rừng vàng · 150×150px (1:1) · 8KB · sáng · êm · màu #e2b212 #f0c742 · chữ tối

## Theo ngành và hoạt động

_chỉ dùng khi đúng ngành_

- `background-repeat/1009.gif` — bánh răng xám · 250×250px (1:1) · 83KB · vừa · rối · màu #cecece #313131 · chữ tối + lớp phủ
- `background-repeat/1019_.png` — ống nước · 250×250px (1:1) · 14KB · tối · rối · màu #2b2a29 #95a4ce · chữ trắng + lớp phủ
- `background-repeat/1028.png` — kệ sách · 250×250px (1:1) · 54KB · vừa · hơi rối · màu #a7774a #cda06d · chữ trắng + lớp phủ
- `background-repeat/1036.gif` — bánh răng nhiều màu · 100×100px (1:1) · 50KB · vừa · rối · màu #322d2d #f66301 #f49c29 · chữ tối + lớp phủ
- `background-repeat/1037.png` — bi ve · 125×125px (1:1) · 36KB · vừa · rối · màu #0d0d0a #29332d · chữ trắng + lớp phủ
- `background-repeat/1042.png` — vận động viên xám · 150×150px (1:1) · 8KB · tối · hơi rối · màu #4d4d4d #040404 · chữ trắng
- `background-repeat/1051.png` — biểu tượng kinh doanh xanh · 450×450px (1:1) · 41KB · vừa · êm · màu #31a0de · chữ tối
- `background-repeat/1073.png` — bóng đá · 150×150px (1:1) · 6KB · vừa · rối · màu #7aad47 #fefefe #010100 · chữ tối + lớp phủ
- `background-repeat/1074.png` — bóng rổ · 150×150px (1:1) · 9KB · vừa · hơi rối · màu #6699ff #fe9933 · chữ tối + lớp phủ
- `background-repeat/1075.png` — bóng bầu dục · 125×125px (1:1) · 18KB · vừa · rối · màu #82b0ff #970000 #fcfcfc · chữ tối + lớp phủ
- `background-repeat/1076.png` — cuộn phim · 125×125px (1:1) · 8KB · vừa · rối · màu #0d0d0d #fcfcfc #b0b0b0 · chữ trắng + lớp phủ
- `background-repeat/1105.png` — vận động viên đen trắng · 200×200px (1:1) · 15KB · sáng · rối · màu #fefefe #010101 · chữ tối + lớp phủ
- `background-repeat/10152.png` — bánh kem, quà, ly vàng kem, tiệm bánh · 150×150px (1:1) · 8KB · sáng · êm · màu #e8cb90 #f4e5c8 · chữ tối
- `background-repeat/10171.png` — khán giả đỏ vàng · 250×250px (1:1) · 11KB · vừa · rối · màu #cc3300 #ffcc00 · chữ tối + lớp phủ
- `background-repeat/10193.png` — sân bóng đá · 300×300px (1:1) · 200KB · vừa · hơi rối · màu #8eb76d #aed188 #6faf33 · chữ tối
- `background-repeat/10224.png` — cầu thủ xanh lá · 200×200px (1:1) · 10KB · vừa · hơi rối · màu #669933 #99cc66 · chữ tối
- `background-repeat/10262.png` — nốt nhạc xanh lá · 200×200px (1:1) · 11KB · sáng · hơi rối · màu #b3e6b3 #6c886c · chữ tối
- `background-repeat/10272.png` — tạ đỏ sẫm, phòng gym · 100×100px (1:1) · 14KB · tối · êm · màu #6c1212 · chữ trắng
- `background-repeat/10352.png` — xe tải xanh ngọc, giao hàng · 125×125px (1:1) · 3KB · vừa · êm · màu #0a9e7c · chữ tối
- `background-repeat/10371.png` — nhạc cụ · 250×250px (1:1) · 23KB · sáng · hơi rối · màu #f2d185 #b37841 · chữ tối
- `background-repeat/10402.png` — biểu tượng kinh doanh cam · 450×450px (1:1) · 39KB · sáng · êm · màu #e39e78 · chữ tối
- `background-repeat/10403.png` — thể thao xanh lá · 300×300px (1:1) · 27KB · sáng · hơi rối · màu #71ed9b #34cc66 · chữ tối
- `background-repeat/10423.png` — đồ ăn nhanh nâu · 200×200px (1:1) · 15KB · sáng · êm · màu #d2a684 #e4cc9d · chữ tối
- `background-repeat/103212.png` — bóng rổ xanh nhạt · 200×200px (1:1) · 17KB · sáng · êm · màu #b4dced · chữ tối
- `background-repeat/103312.png` — nốt nhạc tím · 200×200px (1:1) · 11KB · sáng · hơi rối · màu #b3b3ff · chữ tối + lớp phủ
- `background-repeat/104712.png` — môn thể thao xanh xám · 200×200px (1:1) · 14KB · sáng · hơi rối · màu #99cccc #6599b3 · chữ tối
- `background-repeat/105512.png` — đồ ăn nhanh xanh · 200×200px (1:1) · 15KB · sáng · êm · màu #6ab9f1 #a6d5f7 · chữ tối

## Lễ hội, bầu trời, chủ đề riêng

_không dùng làm nền mặc định_

- `background-repeat/1009.png` — sao nét trên đen · 250×250px (1:1) · 17KB · tối · hơi rối · màu #000001 · chữ trắng
- `background-repeat/1011.png` — trăng khuyết xanh · 125×125px (1:1) · 2KB · tối · rối · màu #336699 #010101 #669999 · chữ trắng + lớp phủ
- `background-repeat/1011_.png` — trăng khuyết xanh (trùng 1011) · 125×125px (1:1) · 2KB · tối · rối · màu #336699 #010101 #669999 · chữ trắng + lớp phủ
- `background-repeat/1016.png` — đầu lâu · 125×125px (1:1) · 34KB · vừa · rối · màu #cb9934 #fafafa #070304 · chữ tối + lớp phủ
- `background-repeat/1017.png` — vũ trụ · 125×125px (1:1) · 17KB · tối · hơi rối · màu #070707 · chữ trắng + lớp phủ
- `background-repeat/1018.png` — dơi, Halloween · 125×125px (1:1) · 4KB · tối · êm · màu #1a1a1a #454545 · chữ trắng
- `background-repeat/1019.png` — bí ngô, Halloween tối · 125×125px (1:1) · 6KB · tối · hơi rối · màu #010101 #303030 · chữ trắng
- `background-repeat/1026.gif` — tuyết rơi, ảnh động · 300×300px (1:1) · 520KB · tối · hơi rối · màu #15223b · chữ trắng + lớp phủ
- `background-repeat/1027.gif` — mưa rơi, ảnh động · 200×200px (1:1) · 176KB · tối · hơi rối · màu #272f45 · chữ trắng + lớp phủ
- `background-repeat/1049.png` — không gian hoạt hình · 150×150px (1:1) · 25KB · vừa · hơi rối · màu #3066b0 #dc3024 #091a34 · chữ trắng + lớp phủ
- `background-repeat/1052.png` — rằn ri · 200×200px (1:1) · 53KB · tối · rối · màu #5e3929 #0a0806 #b1aa82 · chữ trắng + lớp phủ
- `background-repeat/1060.png` — bóng bay, sinh nhật · 150×150px (1:1) · 28KB · sáng · hơi rối · màu #3aebb1 #9df6d9 · chữ tối + lớp phủ
- `background-repeat/1079.png` — pháo hoa · 200×200px (1:1) · 41KB · tối · rối · màu #19191a · chữ trắng + lớp phủ
- `background-repeat/1110.png` — pháo hoa nhiều màu · 300×300px (1:1) · 71KB · tối · rối · màu #000000 · chữ trắng + lớp phủ
- `background-repeat/5006.png` — trời sao · 125×125px (1:1) · 17KB · tối · êm · màu #0a0a0e · chữ trắng
- `background-repeat/5014.png` — sao nhỏ trên đen · 250×250px (1:1) · 63KB · tối · hơi rối · màu #010404 · chữ trắng
- `background-repeat/10111.png` — bộ xương · 125×125px (1:1) · 19KB · sáng · hơi rối · màu #f0ab6c #fefaf7 · chữ tối
- `background-repeat/10203.png` — Halloween cam · 125×125px (1:1) · 10KB · sáng · hơi rối · màu #ff9933 #ffcb97 · chữ tối
- `background-repeat/10261.gif` — tuyết rơi, ảnh động · 150×150px (1:1) · 171KB · tối · hơi rối · màu #15223b · chữ trắng + lớp phủ
- `background-repeat/10281.png` — Giáng sinh nét vàng trên đỏ · 300×300px (1:1) · 44KB · tối · hơi rối · màu #990000 · chữ trắng
- `background-repeat/10342.png` — trứng Phục sinh nâu · 200×200px (1:1) · 34KB · vừa · hơi rối · màu #a15414 #eace2b · chữ trắng + lớp phủ
- `background-repeat/10351.png` — thỏ Phục sinh cam · 330×330px (1:1) · 53KB · sáng · hơi rối · màu #ffbf6b #bf641f · chữ tối + lớp phủ
- `background-repeat/10401.png` — thỏ Phục sinh hồng · 200×200px (1:1) · 38KB · sáng · hơi rối · màu #fca19e #b0706d #d68886 · chữ tối + lớp phủ
- `background-repeat/10461.png` — Giáng sinh đỏ · 300×300px (1:1) · 39KB · tối · hơi rối · màu #ab0112 #d9352a · chữ trắng
- `background-repeat/10481.png` — thỏ Phục sinh vàng · 200×200px (1:1) · 30KB · sáng · hơi rối · màu #ffff66 #ffd04e #ff9832 · chữ tối
- `background-repeat/102012.png` — sao Giáng sinh trên xanh đêm · 150×150px (1:1) · 15KB · tối · rối · màu #15293b · chữ trắng + lớp phủ
