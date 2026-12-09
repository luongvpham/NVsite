# WEBSITE-011 — Brief thư viện ảnh mẫu (theo ngành × phong cách)

> Sinh bằng script, cùng nguồn với [`image-library.json`](image-library.json) (đọc được bằng máy, dùng chạy batch).
> **Tổng 241 ảnh** — P1 (làm trước): 143 · P2: 98.
> 9 bộ ngành × 25 ảnh + 8 hoạ tiết phong cách + 8 ảnh đại diện dùng chung.
>
> Dùng cho hai việc: (1) test 8 phong cách của Component Library trong lab; (2) dựng website demo theo ngành.
> Ảnh của một bộ mang tâm trạng của phong cách gắn với nó, nhưng lab vẫn ghép được bộ ảnh với phong cách khác
> (ví dụ ảnh `realestate` trên phong cách `modern`) — token giao diện và ảnh là hai thứ độc lập.

## 1. Quy ước bắt buộc (để agent dùng được ngay, không cần gắn nhãn tay)

| Mục | Quy ước |
|---|---|
| **Tên file = nhãn** | Lưu đúng cột **File**: `{bộ}/{vị-trí}.png`, ví dụ `realestate/hero-01-dark.png`, `_style/luxury.png`, `_shared/avatar-03.png`. Alt tiếng Việt, component, preset, phong cách đã có trong `image-library.json`. |
| Thư mục nộp | Một thư mục gốc chứa: `spa/` `realestate/` `interior/` `restaurant/` `stay/` `clinic/` `education/` `business/` `repair/` `_style/` `_shared/`. Agent chép vào lab ở task thực thi. |
| Định dạng | **PNG** như công cụ xuất ra (JPG cũng được). **Không cần tự đổi sang WebP:** bước nhập ảnh vào lab (task thực thi) sẽ resize về cỡ khuyến nghị và đổi sang WebP bằng script (`labFile` trong JSON). |
| Tỉ lệ & cỡ trong prompt | Cuối mỗi prompt đã có câu `Output: {tỉ lệ} aspect ratio, {cỡ} pixels`. Model ảnh không phải lúc nào cũng tuân theo câu này — **nếu công cụ có ô chọn tỉ lệ khung, chọn luôn cho khớp** (đáng tin hơn câu trong prompt). Không có 21:9 → chọn 16:9, agent sẽ crop. |
| Cỡ | **Khuyến nghị** 2K; **tối thiểu** = cột "Tối thiểu" (bằng preset lớn nhất ảnh đó phục vụ). Ảnh ~1K vẫn dùng được trong lab nhưng sẽ mờ ở hero. |
| Hậu tố `-dark` / `-light` | Giữ nguyên: lab dùng nó để đo tương phản chữ trắng/chữ tối trên ảnh. |
| Không chữ | Mọi prompt đã cấm chữ/logo/nhãn hiệu. Ảnh nào lỡ có chữ, biển hiệu, logo → làm lại (AI hay viết sai dấu tiếng Việt). |
| Người trong ảnh | Người hư cấu, không giống người thật/người nổi tiếng. Trẻ em: mặc đầy đủ, hoạt động tự nhiên, an toàn. |

## 2. Mẹo giữ một bộ nhất quán

1. Mỗi bộ: tạo **`hero-01-dark` trước**, ưng rồi mới làm tiếp.
2. Các ảnh còn lại của bộ: đính kèm hero đó làm **ảnh tham chiếu** (Nano Banana nhận ảnh đầu vào) và thêm câu
   *"Match the lighting, colour palette and setting of the reference image."* — cả bộ sẽ như cùng một nơi.
3. Đoạn **Style:** là art direction của phong cách — đừng sửa giữa chừng; chỉnh thì chỉnh cho mọi bộ cùng phong cách.
4. Làm hết **P1** của mọi bộ trước (đủ dựng trang mẫu + chạy test), P2 sau.

## 3. Bộ ảnh theo ngành

| Bộ | Ngành | Phong cách gắn | Thẻ 4:3 hiển thị |
|---|---|---|---|
| `spa` | Spa & làm đẹp (spa, salon, nail) | `elegant` — Thanh lịch | Dịch vụ |
| `realestate` | Bất động sản (môi giới cá nhân) | `luxury` — Sang trọng | Bất động sản |
| `interior` | Nội thất (thiết kế & đồ gỗ) | `japanese_minimal` — Tối giản Nhật (Japandi) | Dự án / sản phẩm |
| `restaurant` | Nhà hàng & quán cà phê | `minimalist` — Tối giản | Món |
| `stay` | Khách sạn, homestay & resort | `organic` — Tự nhiên | Phòng / gói |
| `clinic` | Phòng mạch & nha khoa | `corporate` — Chuyên nghiệp | Dịch vụ |
| `education` | Giáo dục, trông trẻ & trung tâm đào tạo | `friendly` — Thân thiện | Lớp / khoá học |
| `business` | Doanh nghiệp & giới thiệu sản phẩm | `modern` — Hiện đại | Sản phẩm |
| `repair` | Dịch vụ sửa chữa (máy lạnh, điện, nước) | `corporate` — Chuyên nghiệp | Dịch vụ |

Mỗi bộ 25 ảnh: hero ×3 (tối / sáng / chia đôi) · CTA ×2 · chân dung người phụ trách ×1 · ImageText ×3 ·
FeatureGrid ×4 · thẻ 4:3 ×6 · Gallery ×6. Đủ 8 phong cách; `corporate` có hai bộ (phòng mạch, sửa chữa) vì
cùng cần cảm giác tin cậy.

## 4. Art direction theo phong cách

| Phong cách | Tên | Đoạn Style: |
|---|---|---|
| `elegant` | Thanh lịch | Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. |
| `luxury` | Sang trọng | Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. |
| `organic` | Tự nhiên | Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. |
| `japanese_minimal` | Tối giản Nhật (Japandi) | Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. |
| `minimalist` | Tối giản | Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. |
| `modern` | Hiện đại | Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. |
| `friendly` | Thân thiện | Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. |
| `corporate` | Chuyên nghiệp | Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. |

Logo mẫu theo bộ: agent tự vẽ SVG (chữ tiếng Việt chuẩn, preset `320x96,inside`) — không cần tạo ảnh.

## 5. Danh sách ảnh

### spa — Spa & làm đẹp (spa, salon, nail) · phong cách `elegant`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `spa/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Spa & làm đẹp (spa, salon, nail) — ảnh hero tông tối |
| `spa/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Spa & làm đẹp (spa, salon, nail) — ảnh hero tông sáng |
| `spa/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Spa & làm đẹp (spa, salon, nail) — ảnh hero chia đôi |
| `spa/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Spa & làm đẹp (spa, salon, nail) — nền dải kêu gọi |
| `spa/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Spa & làm đẹp (spa, salon, nail) — nền dải kêu gọi sáng |
| `spa/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Spa & làm đẹp (spa, salon, nail) — chân dung người phụ trách |
| `spa/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Spa & làm đẹp (spa, salon, nail) — không gian |
| `spa/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Spa & làm đẹp (spa, salon, nail) — chi tiết công việc |
| `spa/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Spa & làm đẹp (spa, salon, nail) — đội ngũ / khách hàng |
| `spa/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Dụng cụ tiệt trùng |
| `spa/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Mỹ phẩm chính hãng |
| `spa/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Chuyên viên tận tâm |
| `spa/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Phòng riêng yên tĩnh |
| `spa/item-01.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Chăm sóc da mặt |
| `spa/item-02.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Massage tinh dầu |
| `spa/item-03.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Gội đầu dưỡng sinh |
| `spa/item-04.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Sơn gel |
| `spa/item-05.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Đắp mặt nạ cấp ẩm |
| `spa/item-06.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Tẩy tế bào chết |
| `spa/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Toàn cảnh spa |
| `spa/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Quầy lễ tân |
| `spa/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng dịch vụ |
| `spa/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Kệ sản phẩm |
| `spa/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Đôi tay chuyên viên |
| `spa/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Mặt tiền |

**`spa/hero-01-dark.png`** · 16:9 · P1

```text
a woman relaxing during a facial treatment while a therapist’s hands gently apply serum. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`spa/hero-02-light.png`** · 16:9 · P1

```text
a bright treatment room with a made-up facial bed, fresh peonies and folded towels. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`spa/hero-03-split.png`** · 16:9 · P1

```text
a smiling Vietnamese woman with glowing skin holding a small unlabelled serum bottle. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`spa/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`spa/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`spa/person-01.png`** · 4:5 · P1

```text
the spa owner, a Vietnamese woman in her 30s in an elegant blush uniform, standing in her spa, fictional person not resembling any real or famous individual, looking at the camera. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`spa/imagetext-01.png`** · 4:5 · P1

```text
the elegant reception lounge with a velvet armchair, flowers and soft curtains. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`spa/imagetext-02.png`** · 1:1 · P2

```text
close-up of a therapist’s hands doing gua sha on a client’s cheek. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1 close-up detail, subject centred. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/imagetext-03.png`** · 3:2 · P2

```text
three beauty therapists in blush uniforms standing together in the spa, warm smiles. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`spa/feature-01.png`** · 4:3 · P1

```text
neatly arranged sterilised beauty tools on a tray with a white towel. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/feature-02.png`** · 4:3 · P1

```text
unlabelled premium skincare bottles and jars on a marble tray with petals. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/feature-03.png`** · 4:3 · P1

```text
a therapist gently consulting a client, warm eye contact. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/feature-04.png`** · 4:3 · P2

```text
a private treatment room with soft lamp light and silk drapes. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-01.png`** · 4:3 · P1

```text
a client receiving a deep facial cleanse, eyes closed, serene. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-02.png`** · 4:3 · P1

```text
an aromatherapy back massage, client draped with a towel. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-03.png`** · 4:3 · P1

```text
a hair wash with scalp massage over a basin, foam and warm water. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-04.png`** · 4:3 · P2

```text
gel polish being applied to a fingernail, macro detail. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-05.png`** · 4:3 · P2

```text
a woman with a hydrating sheet mask relaxing on a treatment bed. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/item-06.png`** · 4:3 · P2

```text
a body scrub bowl with sugar, rose petals and a soft brush. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`spa/gallery-01.png`** · 1:1 · P1

```text
a wide interior view of the spa. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/gallery-02.png`** · 1:1 · P1

```text
the reception desk with flowers. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/gallery-03.png`** · 1:1 · P1

```text
a treatment room ready for a client. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/gallery-04.png`** · 1:1 · P2

```text
a shelf of unlabelled skincare products. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/gallery-05.png`** · 1:1 · P2

```text
close-up of a therapist’s hands at work. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`spa/gallery-06.png`** · 1:1 · P2

```text
the spa shop front seen from a calm Vietnamese street. Context: a refined beauty spa offering skincare, hair care and nail services. Composition: square 1:1, subject centred, works when cropped tightly. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Clients are covered with towels or robes, no nudity. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### realestate — Bất động sản (môi giới cá nhân) · phong cách `luxury`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `realestate/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Bất động sản (môi giới cá nhân) — ảnh hero tông tối |
| `realestate/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Bất động sản (môi giới cá nhân) — ảnh hero tông sáng |
| `realestate/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Bất động sản (môi giới cá nhân) — ảnh hero chia đôi |
| `realestate/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Bất động sản (môi giới cá nhân) — nền dải kêu gọi |
| `realestate/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Bất động sản (môi giới cá nhân) — nền dải kêu gọi sáng |
| `realestate/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Bất động sản (môi giới cá nhân) — chân dung người phụ trách |
| `realestate/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Bất động sản (môi giới cá nhân) — không gian |
| `realestate/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Bất động sản (môi giới cá nhân) — chi tiết công việc |
| `realestate/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Bất động sản (môi giới cá nhân) — đội ngũ / khách hàng |
| `realestate/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Pháp lý minh bạch |
| `realestate/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Vị trí đắc địa |
| `realestate/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Tư vấn tận tâm |
| `realestate/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Hỗ trợ vay vốn |
| `realestate/item-01.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Biệt thự hồ bơi |
| `realestate/item-02.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Căn hộ ven sông |
| `realestate/item-03.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Nhà phố hiện đại |
| `realestate/item-04.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Penthouse sân vườn |
| `realestate/item-05.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Nhà vườn ngoại ô |
| `realestate/item-06.png` | Thẻ bất động sản 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Đất nền |
| `realestate/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng khách |
| `realestate/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng ngủ chính |
| `realestate/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Bếp |
| `realestate/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Phòng tắm |
| `realestate/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Ban công |
| `realestate/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Mặt tiền về đêm |

**`realestate/hero-01-dark.png`** · 16:9 · P1

```text
a modern luxury villa at dusk with warm interior lights glowing and a lit swimming pool in front. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`realestate/hero-02-light.png`** · 16:9 · P1

```text
a bright high-floor apartment living room with floor-to-ceiling windows overlooking a Vietnamese city skyline. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`realestate/hero-03-split.png`** · 16:9 · P1

```text
a sleek modern townhouse facade with plants and a wooden door, straight front view. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`realestate/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`realestate/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`realestate/person-01.png`** · 4:5 · P1

```text
a confident Vietnamese real estate agent in their 30s wearing a tailored navy suit, standing in an elegant apartment lobby, fictional person not resembling any real or famous individual, looking at the camera. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`realestate/imagetext-01.png`** · 4:5 · P1

```text
an elegant apartment lobby with marble floor and brass lights. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`realestate/imagetext-02.png`** · 1:1 · P2

```text
close-up of an agent handing a set of house keys to a client’s open hand. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1 close-up detail, subject centred. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/imagetext-03.png`** · 3:2 · P2

```text
an agent showing a young Vietnamese family around a bright living room. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`realestate/feature-01.png`** · 4:3 · P1

```text
a pen, folders and a house model on a dark wooden desk, documents blank. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/feature-02.png`** · 4:3 · P1

```text
an aerial view of a riverside residential district at golden hour. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/feature-03.png`** · 4:3 · P1

```text
an agent consulting a couple over a tablet in a café-style lounge. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/feature-04.png`** · 4:3 · P2

```text
a couple signing paperwork with the agent, smiles, documents blank. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-01.png`** · 4:3 · P1

```text
a luxury villa with a private pool and garden. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-02.png`** · 4:3 · P1

```text
a modern riverside apartment tower at sunset. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-03.png`** · 4:3 · P1

```text
a three-storey modern townhouse on a quiet street. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-04.png`** · 4:3 · P2

```text
a penthouse rooftop terrace with plants and city view. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-05.png`** · 4:3 · P2

```text
a garden house surrounded by trees in the suburbs. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/item-06.png`** · 4:3 · P2

```text
an empty prepared land plot with green surroundings and a paved road, aerial view. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`realestate/gallery-01.png`** · 1:1 · P1

```text
a luxurious living room interior. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/gallery-02.png`** · 1:1 · P1

```text
a master bedroom with city view. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/gallery-03.png`** · 1:1 · P1

```text
a modern kitchen with island and marble counter. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/gallery-04.png`** · 1:1 · P2

```text
a marble bathroom with freestanding tub. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/gallery-05.png`** · 1:1 · P2

```text
a balcony view over the city at dusk. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`realestate/gallery-06.png`** · 1:1 · P2

```text
a villa facade lit at night. Context: the personal website of an independent real estate agent selling premium homes and apartments in Vietnam. Composition: square 1:1, subject centred, works when cropped tightly. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### interior — Nội thất (thiết kế & đồ gỗ) · phong cách `japanese_minimal`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `interior/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Nội thất (thiết kế & đồ gỗ) — ảnh hero tông tối |
| `interior/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Nội thất (thiết kế & đồ gỗ) — ảnh hero tông sáng |
| `interior/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Nội thất (thiết kế & đồ gỗ) — ảnh hero chia đôi |
| `interior/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Nội thất (thiết kế & đồ gỗ) — nền dải kêu gọi |
| `interior/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Nội thất (thiết kế & đồ gỗ) — nền dải kêu gọi sáng |
| `interior/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Nội thất (thiết kế & đồ gỗ) — chân dung người phụ trách |
| `interior/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Nội thất (thiết kế & đồ gỗ) — không gian |
| `interior/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Nội thất (thiết kế & đồ gỗ) — chi tiết công việc |
| `interior/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Nội thất (thiết kế & đồ gỗ) — đội ngũ / khách hàng |
| `interior/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Thiết kế theo yêu cầu |
| `interior/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Gỗ tự nhiên |
| `interior/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Thi công trọn gói |
| `interior/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Bảo hành dài hạn |
| `interior/item-01.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Phòng khách |
| `interior/item-02.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Phòng ngủ |
| `interior/item-03.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Bếp |
| `interior/item-04.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Bàn ăn gỗ sồi |
| `interior/item-05.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Sofa vải lanh |
| `interior/item-06.png` | Thẻ dự án / sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Đèn gốm |
| `interior/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng khách |
| `interior/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng ngủ |
| `interior/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Bếp |
| `interior/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Góc làm việc |
| `interior/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Chi tiết mộng gỗ |
| `interior/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Showroom |

**`interior/hero-01-dark.png`** · 16:9 · P1

```text
a Japandi living room at dusk lit by warm paper lamps, a low wooden sofa and linen cushions. Context: an interior design and furniture studio working in Japandi style. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`interior/hero-02-light.png`** · 16:9 · P1

```text
a bright Japandi living room with pale oak floors, a linen sofa and a large plant. Context: an interior design and furniture studio working in Japandi style. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`interior/hero-03-split.png`** · 16:9 · P1

```text
a handcrafted oak lounge chair with a linen cushion on a plain warm-grey background. Context: an interior design and furniture studio working in Japandi style. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`interior/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: an interior design and furniture studio working in Japandi style. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`interior/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: an interior design and furniture studio working in Japandi style. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`interior/person-01.png`** · 4:5 · P1

```text
a Vietnamese interior designer in their 30s holding wood and fabric samples in a bright studio, fictional person not resembling any real or famous individual, looking at the camera. Context: an interior design and furniture studio working in Japandi style. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`interior/imagetext-01.png`** · 4:5 · P1

```text
a dining area with a solid oak table, wooden chairs and a paper pendant lamp. Context: an interior design and furniture studio working in Japandi style. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`interior/imagetext-02.png`** · 1:1 · P2

```text
material samples arranged neatly: oak, walnut, linen, travertine stone. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1 close-up detail, subject centred. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/imagetext-03.png`** · 3:2 · P2

```text
a design team reviewing sample boards on a large wooden table, drawings without text. Context: an interior design and furniture studio working in Japandi style. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`interior/feature-01.png`** · 4:3 · P1

```text
a designer arranging material samples on a mood board. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/feature-02.png`** · 4:3 · P1

```text
close-up of oak wood grain and precise joinery. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/feature-03.png`** · 4:3 · P1

```text
two craftsmen installing custom wooden cabinetry. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/feature-04.png`** · 4:3 · P2

```text
a finished spotless Japandi kitchen. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-01.png`** · 4:3 · P1

```text
a completed Japandi living room project. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-02.png`** · 4:3 · P1

```text
a calm bedroom with a low wooden bed and linen bedding. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-03.png`** · 4:3 · P1

```text
a pale oak kitchen with stone counter. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-04.png`** · 4:3 · P2

```text
a solid oak dining table, product shot on plain background. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-05.png`** · 4:3 · P2

```text
a linen sofa, product shot on plain background. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/item-06.png`** · 4:3 · P2

```text
a handmade ceramic pendant lamp, product shot. Context: an interior design and furniture studio working in Japandi style. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`interior/gallery-01.png`** · 1:1 · P1

```text
a living room corner with a reading chair. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/gallery-02.png`** · 1:1 · P1

```text
a bedroom detail with linen and wood. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/gallery-03.png`** · 1:1 · P1

```text
a kitchen detail with ceramics. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/gallery-04.png`** · 1:1 · P2

```text
a minimal home workspace. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/gallery-05.png`** · 1:1 · P2

```text
close-up of wooden joinery. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`interior/gallery-06.png`** · 1:1 · P2

```text
the furniture showroom interior. Context: an interior design and furniture studio working in Japandi style. Composition: square 1:1, subject centred, works when cropped tightly. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Unbranded furniture. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### restaurant — Nhà hàng & quán cà phê · phong cách `minimalist`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `restaurant/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Nhà hàng & quán cà phê — ảnh hero tông tối |
| `restaurant/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Nhà hàng & quán cà phê — ảnh hero tông sáng |
| `restaurant/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Nhà hàng & quán cà phê — ảnh hero chia đôi |
| `restaurant/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Nhà hàng & quán cà phê — nền dải kêu gọi |
| `restaurant/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Nhà hàng & quán cà phê — nền dải kêu gọi sáng |
| `restaurant/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Nhà hàng & quán cà phê — chân dung người phụ trách |
| `restaurant/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Nhà hàng & quán cà phê — không gian |
| `restaurant/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Nhà hàng & quán cà phê — chi tiết công việc |
| `restaurant/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Nhà hàng & quán cà phê — đội ngũ / khách hàng |
| `restaurant/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Nguyên liệu tươi mỗi ngày |
| `restaurant/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Công thức gia truyền |
| `restaurant/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Không gian ấm cúng |
| `restaurant/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Giao hàng tận nơi |
| `restaurant/item-01.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Phở bò |
| `restaurant/item-02.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Bún chả |
| `restaurant/item-03.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Gỏi cuốn |
| `restaurant/item-04.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Cơm tấm |
| `restaurant/item-05.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Cà phê sữa đá |
| `restaurant/item-06.png` | Thẻ món 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Chè |
| `restaurant/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Không gian |
| `restaurant/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Món chính |
| `restaurant/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Đồ uống |
| `restaurant/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Bếp |
| `restaurant/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Bàn tiệc |
| `restaurant/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Mặt tiền |

**`restaurant/hero-01-dark.png`** · 16:9 · P1

```text
a beautifully plated modern Vietnamese dish on a dark ceramic plate, gentle steam rising. Context: a modern Vietnamese restaurant and café. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`restaurant/hero-02-light.png`** · 16:9 · P1

```text
a bright minimalist restaurant interior with white walls, light wood tables and plants. Context: a modern Vietnamese restaurant and café. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`restaurant/hero-03-split.png`** · 16:9 · P1

```text
a chef’s hands garnishing a bowl of phở with fresh herbs, top-down view. Context: a modern Vietnamese restaurant and café. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`restaurant/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a modern Vietnamese restaurant and café. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`restaurant/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a modern Vietnamese restaurant and café. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`restaurant/person-01.png`** · 4:5 · P1

```text
the head chef, a Vietnamese man in his 40s in a white chef jacket, arms crossed, smiling, kitchen behind, fictional person not resembling any real or famous individual, looking at the camera. Context: a modern Vietnamese restaurant and café. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`restaurant/imagetext-01.png`** · 4:5 · P1

```text
the café counter with a coffee bar, ceramic cups and pendant lights. Context: a modern Vietnamese restaurant and café. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`restaurant/imagetext-02.png`** · 1:1 · P2

```text
Vietnamese phin coffee dripping into a glass with condensed milk. Context: a modern Vietnamese restaurant and café. Composition: square 1:1 close-up detail, subject centred. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/imagetext-03.png`** · 3:2 · P2

```text
a group of friends sharing dishes at a long wooden table, laughing. Context: a modern Vietnamese restaurant and café. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`restaurant/feature-01.png`** · 4:3 · P1

```text
fresh herbs, vegetables and limes in a woven market basket. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/feature-02.png`** · 4:3 · P1

```text
a large pot of clear beef broth simmering with spices. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/feature-03.png`** · 4:3 · P1

```text
a corner table by the window with soft light. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/feature-04.png`** · 4:3 · P2

```text
neatly packed unbranded takeaway boxes and a paper bag. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-01.png`** · 4:3 · P1

```text
a bowl of beef phở with herbs and lime. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-02.png`** · 4:3 · P1

```text
bún chả with grilled pork, noodles and herbs. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-03.png`** · 4:3 · P1

```text
fresh spring rolls with dipping sauce. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-04.png`** · 4:3 · P2

```text
broken rice with grilled pork chop and egg. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-05.png`** · 4:3 · P2

```text
iced Vietnamese milk coffee in a tall glass. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/item-06.png`** · 4:3 · P2

```text
a colourful Vietnamese sweet soup dessert in a glass. Context: a modern Vietnamese restaurant and café. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`restaurant/gallery-01.png`** · 1:1 · P1

```text
the dining room interior. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/gallery-02.png`** · 1:1 · P1

```text
an overhead spread of several dishes. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/gallery-03.png`** · 1:1 · P1

```text
a selection of drinks on the bar. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/gallery-04.png`** · 1:1 · P2

```text
chefs cooking in an open kitchen, flames. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/gallery-05.png`** · 1:1 · P2

```text
a table set for a group. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`restaurant/gallery-06.png`** · 1:1 · P2

```text
the restaurant front on a Vietnamese street in the evening. Context: a modern Vietnamese restaurant and café. Composition: square 1:1, subject centred, works when cropped tightly. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Food looks fresh, appetising and realistic. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### stay — Khách sạn, homestay & resort · phong cách `organic`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `stay/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Khách sạn, homestay & resort — ảnh hero tông tối |
| `stay/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Khách sạn, homestay & resort — ảnh hero tông sáng |
| `stay/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Khách sạn, homestay & resort — ảnh hero chia đôi |
| `stay/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Khách sạn, homestay & resort — nền dải kêu gọi |
| `stay/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Khách sạn, homestay & resort — nền dải kêu gọi sáng |
| `stay/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Khách sạn, homestay & resort — chân dung người phụ trách |
| `stay/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Khách sạn, homestay & resort — không gian |
| `stay/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Khách sạn, homestay & resort — chi tiết công việc |
| `stay/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Khách sạn, homestay & resort — đội ngũ / khách hàng |
| `stay/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Gần thiên nhiên |
| `stay/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Bữa sáng địa phương |
| `stay/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Đón tiếp tận tình |
| `stay/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Trải nghiệm bản địa |
| `stay/item-01.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Phòng đôi deluxe |
| `stay/item-02.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Phòng gia đình |
| `stay/item-03.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Bungalow sân vườn |
| `stay/item-04.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Villa hồ bơi |
| `stay/item-05.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Phòng gác mái |
| `stay/item-06.png` | Thẻ phòng / gói 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Gói nghỉ dưỡng & yoga |
| `stay/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Hồ bơi |
| `stay/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Sảnh đón |
| `stay/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Chi tiết phòng |
| `stay/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Nhà hàng |
| `stay/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Cảnh quan |
| `stay/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Toàn cảnh |

**`stay/hero-01-dark.png`** · 16:9 · P1

```text
thatched-roof bungalows around a lit swimming pool at blue hour among palm trees. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`stay/hero-02-light.png`** · 16:9 · P1

```text
a bright bedroom with rattan furniture, white linen and a window overlooking rice fields and mountains. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`stay/hero-03-split.png`** · 16:9 · P1

```text
a wooden bungalow by a lake in soft morning mist with pine trees. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`stay/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`stay/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`stay/person-01.png`** · 4:5 · P1

```text
a welcoming homestay host, a Vietnamese woman in her 40s in a linen shirt, standing at the garden gate, fictional person not resembling any real or famous individual, looking at the camera. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`stay/imagetext-01.png`** · 4:5 · P1

```text
a stone garden path lined with tropical plants leading to a bungalow. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`stay/imagetext-02.png`** · 1:1 · P2

```text
a breakfast tray on a bed with bánh mì, fresh fruit and Vietnamese coffee. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1 close-up detail, subject centred. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/imagetext-03.png`** · 3:2 · P2

```text
guests relaxing on a wooden terrace overlooking a valley at sunset. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`stay/feature-01.png`** · 4:3 · P1

```text
a balcony view of a pine forest and hills. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/feature-02.png`** · 4:3 · P1

```text
a table with local breakfast dishes and herbal tea. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/feature-03.png`** · 4:3 · P1

```text
a host greeting guests with luggage at the entrance. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/feature-04.png`** · 4:3 · P2

```text
guests cycling along a path through green rice fields. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-01.png`** · 4:3 · P1

```text
a deluxe double room with natural materials. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-02.png`** · 4:3 · P1

```text
a spacious family room with two beds. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-03.png`** · 4:3 · P1

```text
a garden bungalow with a private porch. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-04.png`** · 4:3 · P2

```text
a private pool villa surrounded by greenery. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-05.png`** · 4:3 · P2

```text
a cosy attic room with wooden beams. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/item-06.png`** · 4:3 · P2

```text
a yoga deck overlooking the jungle in morning light. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`stay/gallery-01.png`** · 1:1 · P1

```text
the swimming pool among plants. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/gallery-02.png`** · 1:1 · P1

```text
the open-air lobby with rattan chairs. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/gallery-03.png`** · 1:1 · P1

```text
a bedside detail with flowers and a lamp. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/gallery-04.png`** · 1:1 · P2

```text
the resort restaurant terrace. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/gallery-05.png`** · 1:1 · P2

```text
a sweeping landscape of rice terraces near the resort. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`stay/gallery-06.png`** · 1:1 · P2

```text
an aerial view of the resort. Context: a boutique homestay and eco resort in the Vietnamese countryside. Composition: square 1:1, subject centred, works when cropped tightly. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### clinic — Phòng mạch & nha khoa · phong cách `corporate`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `clinic/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Phòng mạch & nha khoa — ảnh hero tông tối |
| `clinic/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Phòng mạch & nha khoa — ảnh hero tông sáng |
| `clinic/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Phòng mạch & nha khoa — ảnh hero chia đôi |
| `clinic/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Phòng mạch & nha khoa — nền dải kêu gọi |
| `clinic/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Phòng mạch & nha khoa — nền dải kêu gọi sáng |
| `clinic/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Phòng mạch & nha khoa — chân dung người phụ trách |
| `clinic/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Phòng mạch & nha khoa — không gian |
| `clinic/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Phòng mạch & nha khoa — chi tiết công việc |
| `clinic/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Phòng mạch & nha khoa — đội ngũ / khách hàng |
| `clinic/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Bác sĩ chuyên khoa |
| `clinic/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Thiết bị hiện đại |
| `clinic/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Vô trùng chuẩn y khoa |
| `clinic/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Tư vấn rõ ràng |
| `clinic/item-01.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Khám tổng quát |
| `clinic/item-02.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Khám răng |
| `clinic/item-03.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Tẩy trắng răng |
| `clinic/item-04.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Khám nhi |
| `clinic/item-05.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Niềng răng |
| `clinic/item-06.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Xét nghiệm |
| `clinic/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Quầy tiếp đón |
| `clinic/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng khám |
| `clinic/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Thiết bị |
| `clinic/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Khu chờ |
| `clinic/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Tư vấn |
| `clinic/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Mặt tiền |

**`clinic/hero-01-dark.png`** · 16:9 · P1

```text
a dentist and a patient in a modern treatment room, soft monitor glow, calm navy tones. Context: a private medical clinic and dental office. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`clinic/hero-02-light.png`** · 16:9 · P1

```text
a bright modern clinic reception with a white counter, light blue accents and plants. Context: a private medical clinic and dental office. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`clinic/hero-03-split.png`** · 16:9 · P1

```text
a modern dental treatment room with chair and equipment, spotless. Context: a private medical clinic and dental office. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`clinic/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a private medical clinic and dental office. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`clinic/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a private medical clinic and dental office. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`clinic/person-01.png`** · 4:5 · P1

```text
a smiling Vietnamese doctor in their 40s in a white coat with a stethoscope, clinic background, fictional person not resembling any real or famous individual, looking at the camera. Context: a private medical clinic and dental office. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`clinic/imagetext-01.png`** · 4:5 · P1

```text
a clean clinic corridor with frosted glass doors and soft light. Context: a private medical clinic and dental office. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`clinic/imagetext-02.png`** · 1:1 · P2

```text
a doctor measuring a patient’s blood pressure, close-up. Context: a private medical clinic and dental office. Composition: square 1:1 close-up detail, subject centred. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/imagetext-03.png`** · 3:2 · P2

```text
the clinic team of doctors and nurses standing together, professional. Context: a private medical clinic and dental office. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`clinic/feature-01.png`** · 4:3 · P1

```text
a doctor explaining an X-ray on a screen to a patient. Context: a private medical clinic and dental office. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/feature-02.png`** · 4:3 · P1

```text
modern diagnostic equipment in a spotless room. Context: a private medical clinic and dental office. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/feature-03.png`** · 4:3 · P1

```text
sealed sterilised instruments on a stainless tray. Context: a private medical clinic and dental office. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/feature-04.png`** · 4:3 · P2

```text
a consultation at a desk with a doctor and a relaxed patient. Context: a private medical clinic and dental office. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-01.png`** · 4:3 · P1

```text
a doctor listening to a patient’s heart with a stethoscope. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-02.png`** · 4:3 · P1

```text
a dental check-up with a mirror and light. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-03.png`** · 4:3 · P1

```text
a patient with a bright natural smile after whitening. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-04.png`** · 4:3 · P2

```text
a paediatrician examining a smiling child sitting with a parent. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-05.png`** · 4:3 · P2

```text
close-up of a confident smile with clear aligners. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/item-06.png`** · 4:3 · P2

```text
a lab technician handling sample tubes, gloved hands. Context: a private medical clinic and dental office. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`clinic/gallery-01.png`** · 1:1 · P1

```text
the reception area. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/gallery-02.png`** · 1:1 · P1

```text
a consultation room. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/gallery-03.png`** · 1:1 · P1

```text
a close-up of modern equipment. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/gallery-04.png`** · 1:1 · P2

```text
a comfortable waiting area. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/gallery-05.png`** · 1:1 · P2

```text
a doctor talking with a patient. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`clinic/gallery-06.png`** · 1:1 · P2

```text
the clinic building front. Context: a private medical clinic and dental office. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### education — Giáo dục, trông trẻ & trung tâm đào tạo · phong cách `friendly`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `education/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — ảnh hero tông tối |
| `education/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — ảnh hero tông sáng |
| `education/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — ảnh hero chia đôi |
| `education/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — nền dải kêu gọi |
| `education/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Giáo dục, trông trẻ & trung tâm đào tạo — nền dải kêu gọi sáng |
| `education/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — chân dung người phụ trách |
| `education/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Giáo dục, trông trẻ & trung tâm đào tạo — không gian |
| `education/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Giáo dục, trông trẻ & trung tâm đào tạo — chi tiết công việc |
| `education/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Giáo dục, trông trẻ & trung tâm đào tạo — đội ngũ / khách hàng |
| `education/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Giáo viên tận tâm |
| `education/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | An toàn tuyệt đối |
| `education/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Học mà chơi |
| `education/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Bữa ăn dinh dưỡng |
| `education/item-01.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Lớp mầm non |
| `education/item-02.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Tiếng Anh cho bé |
| `education/item-03.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Lớp vẽ |
| `education/item-04.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | STEM – robot |
| `education/item-05.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Kỹ năng tin học |
| `education/item-06.png` | Thẻ lớp / khoá học 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Gia sư sau giờ học |
| `education/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Lớp học |
| `education/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Sân chơi |
| `education/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Phòng ngủ trưa |
| `education/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Giờ ăn |
| `education/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Hoạt động ngoài trời |
| `education/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Mặt tiền |

**`education/hero-01-dark.png`** · 16:9 · P1

```text
a teacher reading a picture book to a small group of children in a cosy reading corner, warm evening lamp light. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`education/hero-02-light.png`** · 16:9 · P1

```text
a bright colourful classroom with small tables, plants and children’s drawings on the wall. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`education/hero-03-split.png`** · 16:9 · P1

```text
a smiling child painting with watercolours at a small table. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`education/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`education/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`education/person-01.png`** · 4:5 · P1

```text
a kind Vietnamese female teacher in her 30s holding a picture book, classroom behind, fictional person not resembling any real or famous individual, looking at the camera. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`education/imagetext-01.png`** · 4:5 · P1

```text
a safe indoor playground with soft flooring and a small slide. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`education/imagetext-02.png`** · 1:1 · P2

```text
small hands building with colourful wooden blocks. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1 close-up detail, subject centred. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/imagetext-03.png`** · 3:2 · P2

```text
adult learners in a training class with a trainer at a blank whiteboard. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`education/feature-01.png`** · 4:3 · P1

```text
a teacher kneeling to talk with a child at eye level. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/feature-02.png`** · 4:3 · P1

```text
a soft play area with rounded furniture and padded floor. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/feature-03.png`** · 4:3 · P1

```text
children doing a hands-on science activity with magnifying glasses. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/feature-04.png`** · 4:3 · P2

```text
a healthy lunch tray with rice, vegetables and fruit. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-01.png`** · 4:3 · P1

```text
a preschool class sitting in a circle with the teacher. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-02.png`** · 4:3 · P1

```text
children playing a vocabulary game with picture cards without text. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-03.png`** · 4:3 · P1

```text
children painting at easels. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-04.png`** · 4:3 · P2

```text
teenagers building a small robot kit. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-05.png`** · 4:3 · P2

```text
adults learning on laptops in a bright classroom. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/item-06.png`** · 4:3 · P2

```text
a tutor helping a primary student with homework. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`education/gallery-01.png`** · 1:1 · P1

```text
a classroom in session. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/gallery-02.png`** · 1:1 · P1

```text
an outdoor playground. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/gallery-03.png`** · 1:1 · P1

```text
a tidy nap room with small beds. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/gallery-04.png`** · 1:1 · P2

```text
children eating lunch together. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/gallery-05.png`** · 1:1 · P2

```text
children gardening with a teacher. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`education/gallery-06.png`** · 1:1 · P2

```text
the school building with a colourful gate. Context: a kindergarten, daycare and learning centre that also runs courses for teenagers and adults. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Children are fully clothed, engaged in natural, safe, supervised activities. Children’s drawings and boards contain no letters or numbers. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### business — Doanh nghiệp & giới thiệu sản phẩm · phong cách `modern`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `business/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Doanh nghiệp & giới thiệu sản phẩm — ảnh hero tông tối |
| `business/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Doanh nghiệp & giới thiệu sản phẩm — ảnh hero tông sáng |
| `business/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Doanh nghiệp & giới thiệu sản phẩm — ảnh hero chia đôi |
| `business/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Doanh nghiệp & giới thiệu sản phẩm — nền dải kêu gọi |
| `business/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Doanh nghiệp & giới thiệu sản phẩm — nền dải kêu gọi sáng |
| `business/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Doanh nghiệp & giới thiệu sản phẩm — chân dung người phụ trách |
| `business/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Doanh nghiệp & giới thiệu sản phẩm — không gian |
| `business/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Doanh nghiệp & giới thiệu sản phẩm — chi tiết công việc |
| `business/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Doanh nghiệp & giới thiệu sản phẩm — đội ngũ / khách hàng |
| `business/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Nhà máy đạt chuẩn |
| `business/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Kiểm soát chất lượng |
| `business/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Giao hàng toàn quốc |
| `business/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Đối tác tin cậy |
| `business/item-01.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Bộ đồ gốm |
| `business/item-02.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Gạo đóng túi |
| `business/item-03.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Nước đóng chai |
| `business/item-04.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Mỹ phẩm |
| `business/item-05.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Thiết bị điện tử |
| `business/item-06.png` | Thẻ sản phẩm 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Nội thất văn phòng |
| `business/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Nhà máy |
| `business/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Kho hàng |
| `business/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Văn phòng |
| `business/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Showroom |
| `business/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Đội ngũ |
| `business/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Cận sản phẩm |

**`business/hero-01-dark.png`** · 16:9 · P1

```text
a modern factory production line with teal accent lighting and workers in uniforms. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`business/hero-02-light.png`** · 16:9 · P1

```text
a bright modern office lobby with glass, plants and natural light. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`business/hero-03-split.png`** · 16:9 · P1

```text
a lineup of premium unbranded packaged products on a clean pedestal, studio light. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`business/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`business/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`business/person-01.png`** · 4:5 · P1

```text
the company founder, a Vietnamese woman in her 40s in business attire, standing in a modern office, fictional person not resembling any real or famous individual, looking at the camera. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`business/imagetext-01.png`** · 4:5 · P1

```text
a modern glass office building facade. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`business/imagetext-02.png`** · 1:1 · P2

```text
a quality inspector in gloves checking a product on the line. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1 close-up detail, subject centred. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/imagetext-03.png`** · 3:2 · P2

```text
a team meeting in a modern conference room, screens blank. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`business/feature-01.png`** · 4:3 · P1

```text
a clean, organised production floor. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/feature-02.png`** · 4:3 · P1

```text
a technician measuring a product with a precision instrument. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/feature-03.png`** · 4:3 · P1

```text
a warehouse with neatly stacked pallets. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/feature-04.png`** · 4:3 · P2

```text
two business people shaking hands in an office. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-01.png`** · 4:3 · P1

```text
a ceramic tableware set, product shot on plain light-grey background. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-02.png`** · 4:3 · P1

```text
unbranded bags of rice, product shot. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-03.png`** · 4:3 · P1

```text
unlabelled glass bottles of a beverage, product shot. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-04.png`** · 4:3 · P2

```text
unlabelled cosmetic bottles, product shot. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-05.png`** · 4:3 · P2

```text
an unbranded smart home device, product shot. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/item-06.png`** · 4:3 · P2

```text
an ergonomic office chair, product shot. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`business/gallery-01.png`** · 1:1 · P1

```text
the factory floor. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/gallery-02.png`** · 1:1 · P1

```text
the warehouse. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/gallery-03.png`** · 1:1 · P1

```text
the open-plan office. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/gallery-04.png`** · 1:1 · P2

```text
the product showroom. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/gallery-05.png`** · 1:1 · P2

```text
employees collaborating. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`business/gallery-06.png`** · 1:1 · P2

```text
a macro detail of a product surface. Context: a Vietnamese manufacturing and trading company presenting its products. Composition: square 1:1, subject centred, works when cropped tightly. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. All products are unbranded with blank labels. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### repair — Dịch vụ sửa chữa (máy lạnh, điện, nước) · phong cách `corporate`

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `repair/hero-01-dark.png` | Hero01 (ảnh phủ, chữ trắng đè lên) | 16:9 | 2400×1350 | 1600×900 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — ảnh hero tông tối |
| `repair/hero-02-light.png` | Hero01 bản nền sáng (đo tương phản chữ) | 16:9 | 2400×1350 | 1600×900 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — ảnh hero tông sáng |
| `repair/hero-03-split.png` | Hero02 (chia đôi chữ–ảnh, crop 4:3) | 16:9 | 2400×1350 | 1600×900 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — ảnh hero chia đôi |
| `repair/cta-01-dark.png` | CtaBand (ảnh nền dải CTA, crop 8:3) | 21:9 | 2520×1080 | 1600×686 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — nền dải kêu gọi |
| `repair/cta-02-light.png` | CtaBand bản nền sáng | 21:9 | 2520×1080 | 1600×686 | P2 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — nền dải kêu gọi sáng |
| `repair/person-01.png` | ImageText "Về chúng tôi / Về tôi" (chân dung dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — chân dung người phụ trách |
| `repair/imagetext-01.png` | ImageText (ảnh dọc) | 4:5 | 1600×2000 | 960×1200 | P1 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — không gian |
| `repair/imagetext-02.png` | ImageText (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — chi tiết công việc |
| `repair/imagetext-03.png` | ImageText (ảnh ngang) | 3:2 | 2400×1600 | 1200×800 | P2 | Dịch vụ sửa chữa (máy lạnh, điện, nước) — đội ngũ / khách hàng |
| `repair/feature-01.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Có mặt nhanh |
| `repair/feature-02.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Báo giá minh bạch |
| `repair/feature-03.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P1 | Bảo hành dài hạn |
| `repair/feature-04.png` | FeatureGrid02 (thẻ ảnh 4:3) | 4:3 | 1600×1200 | 800×600 | P2 | Thợ tay nghề cao |
| `repair/item-01.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Vệ sinh máy lạnh |
| `repair/item-02.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Sửa & nạp gas máy lạnh |
| `repair/item-03.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P1 | Sửa điện |
| `repair/item-04.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Lắp đèn |
| `repair/item-05.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Sửa rò rỉ nước |
| `repair/item-06.png` | Thẻ dịch vụ 4:3 (ServiceGrid / ServiceHighlight; thẻ sản phẩm sau này) | 4:3 | 1600×1200 | 800×600 | P2 | Lắp máy nước nóng |
| `repair/gallery-01.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Máy lạnh |
| `repair/gallery-02.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Tủ điện |
| `repair/gallery-03.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P1 | Đường ống |
| `repair/gallery-04.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Đồ nghề |
| `repair/gallery-05.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Khách hài lòng |
| `repair/gallery-06.png` | Gallery (ảnh vuông) | 1:1 | 2048×2048 | 1200×1200 | P2 | Trên đường |

**`repair/hero-01-dark.png`** · 16:9 · P1

```text
a technician in a uniform servicing an outdoor air-conditioner unit on an apartment balcony at dusk. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: wide 16:9 banner. This shot is darker and moodier than the rest of the set even if the style is bright (dusk or low-key light). Main subject placed in the right third; the left half is a calm, low-detail, darker area reserved for a large white headline overlay. Keep important details away from edges. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`repair/hero-02-light.png`** · 16:9 · P1

```text
a bright apartment living room where a technician cleans a wall-mounted air conditioner. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: wide 16:9 banner, bright high-key exposure. Subject in the right half; the left half is pale and low-detail for text overlay. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`repair/hero-03-split.png`** · 16:9 · P1

```text
a smiling technician holding a toolbox at a home’s front door. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: wide 16:9 frame but the subject must sit fully inside the central 4:3 area, because the image will be cropped to 4:3. Clean background. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 16:9 aspect ratio, 2400 x 1350 pixels (at least 1600 x 900).
```

**`repair/cta-01-dark.png`** · 21:9 · P1

```text
an atmospheric detail of this business: textures, soft props and ambient light. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: ultra-wide 21:9 background, darker and moodier than the style normally is, very low detail and no focal subject in the centre, so a centred white headline and button can sit on top. Will be cropped to 8:3. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`repair/cta-02-light.png`** · 21:9 · P2

```text
a soft, bright abstract detail of this business: surfaces, materials and light. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: ultra-wide 21:9 background, bright and airy, very low detail across the centre for dark text overlay. Will be cropped to 8:3. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`repair/person-01.png`** · 4:5 · P1

```text
the lead technician, a Vietnamese man in his 30s in a clean blue uniform, arms crossed, smiling, fictional person not resembling any real or famous individual, looking at the camera. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: vertical 4:5 environmental portrait, waist up, face in the upper third, background softly blurred. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`repair/imagetext-01.png`** · 4:5 · P1

```text
a tidy workshop wall with organised tools. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: vertical 4:5 environmental shot with depth and leading lines. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:5 aspect ratio, 1600 x 2000 pixels (at least 960 x 1200).
```

**`repair/imagetext-02.png`** · 1:1 · P2

```text
hands testing an electrical socket with a multimeter. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1 close-up detail, subject centred. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/imagetext-03.png`** · 3:2 · P2

```text
a team of technicians in matching uniforms with their tools, ready to go. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: horizontal 3:2 group shot, eye level, everyone fully in frame. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 3:2 aspect ratio, 2400 x 1600 pixels (at least 1200 x 800).
```

**`repair/feature-01.png`** · 4:3 · P1

```text
a technician riding a motorbike with a toolbox through a Vietnamese street. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/feature-02.png`** · 4:3 · P1

```text
a technician explaining the issue to a homeowner. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/feature-03.png`** · 4:3 · P1

```text
a technician shaking hands with a satisfied customer at the door. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/feature-04.png`** · 4:3 · P2

```text
a technician carefully wiring an electrical panel. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, single clear subject centred with breathing room; readable at small size. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-01.png`** · 4:3 · P1

```text
cleaning the filters of a split air conditioner. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-02.png`** · 4:3 · P1

```text
a technician checking refrigerant gauges on an outdoor unit. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-03.png`** · 4:3 · P1

```text
repairing wiring in an electrical panel. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-04.png`** · 4:3 · P2

```text
installing a ceiling light fixture on a ladder. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-05.png`** · 4:3 · P2

```text
fixing a leaking pipe under a kitchen sink. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/item-06.png`** · 4:3 · P2

```text
installing a water heater in a bathroom. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: 4:3 card image, subject centred, consistent lighting with the rest of the set. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 4:3 aspect ratio, 1600 x 1200 pixels (at least 800 x 600).
```

**`repair/gallery-01.png`** · 1:1 · P1

```text
air-conditioner servicing in progress. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/gallery-02.png`** · 1:1 · P1

```text
a neatly wired electrical panel. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/gallery-03.png`** · 1:1 · P1

```text
new plumbing pipes installed. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/gallery-04.png`** · 1:1 · P2

```text
a toolbox with organised tools. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/gallery-05.png`** · 1:1 · P2

```text
a happy homeowner in a cool, bright room. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

**`repair/gallery-06.png`** · 1:1 · P2

```text
a technician’s motorbike parked on a residential street. Context: a home repair service for air conditioners, electrical wiring and plumbing. Composition: square 1:1, subject centred, works when cropped tightly. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. Photorealistic, high-end commercial photography. Vietnamese people and a contemporary Vietnamese setting. Natural skin texture, anatomically correct hands, tasteful and modest. Absolutely no text, letters, numbers, signage, logos, brand names or watermarks anywhere in the image. Uniforms and tools carry no logos. Work looks safe and professional. Output: 1:1 aspect ratio, 2048 x 2048 pixels (at least 1200 x 1200).
```

### _style — Hoạ tiết nền theo phong cách

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `_style/elegant.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/luxury.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/organic.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/japanese_minimal.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/minimalist.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/modern.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/friendly.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |
| `_style/corporate.png` | Nền section / hoạ tiết của phong cách | 21:9 | 2520×1080 | 1600×686 | P2 | — |

**`_style/elegant.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Soft diffused window light, airy and refined. Palette of blush pink, champagne, ivory with soft gold accents. Delicate flowers, satin and linen textures. Graceful composition, generous negative space, shallow depth of field, editorial photography. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/luxury.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Dramatic low-key lighting with warm golden highlights. Deep palette of black, espresso brown, emerald green and brushed gold. Marble, velvet, brass and dark wood. Opulent but restrained, symmetrical composition, cinematic mood. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/organic.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Warm natural daylight. Earthy palette of sage green, terracotta, sand and cream. Raw wood, rattan, stone, linen, handmade ceramics and lush greenery. Relaxed, authentic, slightly rustic feel. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/japanese_minimal.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Calm, quiet, balanced composition with intentional empty space. Muted palette of off-white, warm grey, pale oak and charcoal. Paper lamps, linen, smooth stone, a single plant or ikebana stem. Soft even light, serene stillness. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/minimalist.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Clean bright look. Neutral palette of white, light grey, pale wood and one muted terracotta accent. Very few props, crisp lines, lots of white space, soft light, simple geometric composition. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/modern.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Contemporary setting, confident clean lighting with gentle contrast. Palette of white, graphite and one vivid teal accent. Mix of glass, steel, glossy and matte surfaces, dynamic camera angles, fresh energetic corporate lifestyle photography. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/friendly.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Bright cheerful daylight. Warm welcoming palette of peach, sunny yellow, mint and white. Genuine smiles, approachable everyday people, candid moments, inviting and unpretentious. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

**`_style/corporate.png`** · 21:9 · P2

```text
A subtle seamless background texture that embodies this style, no objects, no people, very low contrast so text stays readable on top. Style: Bright clean high-key lighting. Trustworthy palette of white, light blue and navy. Professional people in clean uniforms, modern equipment, orderly and tidy, calm and reassuring. No text, no logos, no watermark. Output: 21:9 aspect ratio, 2520 x 1080 pixels (at least 1600 x 686).
```

### _shared — Ảnh đại diện khách (dùng chung)

| File | Dùng cho | Tỉ lệ | Khuyến nghị | Tối thiểu | Ưu tiên | Alt (vi) |
|---|---|---|---|---|---|---|
| `_shared/avatar-01.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-02.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-03.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-04.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-05.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-06.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-07.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |
| `_shared/avatar-08.png` | Testimonials (ảnh đại diện, crop tròn 96px) | 1:1 | 1024×1024 | 512×512 | P1 | — |

**`_shared/avatar-01.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese woman in her mid-20s, long black hair, gentle smile, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-02.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese man in his early 30s, short hair, friendly expression, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-03.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese woman in her 40s, shoulder-length hair, warm smile, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-04.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese man in his 50s, glasses, kind expression, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-05.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese woman in her 60s, short grey hair, cheerful, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-06.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a young Vietnamese woman in her early 20s, ponytail, bright smile, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-07.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese man in his late 20s, office shirt, relaxed smile, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

**`_shared/avatar-08.png`** · 1:1 · P1

```text
Head-and-shoulders portrait of a Vietnamese woman in her 30s, hair in a bun, confident look, fictional person (not resembling any real or famous individual), looking at the camera. Face centred with space around the head so it can be cropped into a small circle. Soft natural light, plain softly blurred neutral background. Photorealistic, natural skin. No text, no logos, no watermark. Output: 1:1 aspect ratio, 1024 x 1024 pixels (at least 512 x 512).
```

