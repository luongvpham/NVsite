import Ajv2020 from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';
import propsSchemasJson from '../generated/props-schemas.json';
import {
  ctaBandPropsSchema,
  faqPropsSchema,
  logoStripPropsSchema,
  featureGridPropsSchema,
  galleryPropsSchema,
  heroPropsSchema,
  imageTextPropsSchema,
  richTextPropsSchema,
  sectionPropsSchema,
  serviceGridPropsSchema,
  serviceHighlightPropsSchema,
  statsPropsSchema,
  stepsPropsSchema,
  testimonialsPropsSchema,
} from '../generated/props-schemas';

/**
 * §9 test #2 — bài test QUAN TRỌNG NHẤT của Bước 2 (#60): Zod (FE) và JSON Schema (BE) phải
 * cho CÙNG kết quả trên toàn bộ fixture. Nếu hai runtime lệch, BE và FE sẽ chấp nhận hai tập
 * dữ liệu khác nhau — đúng rủi ro mà #60 tồn tại để chặn.
 */
const ajv = new Ajv2020({ strict: false });

function assertEquivalent(zodSchema: { safeParse: (v: unknown) => { success: boolean } }, jsonSchema: object, cases: Array<{ name: string; value: unknown }>) {
  const validateJson = ajv.compile(jsonSchema);

  for (const { name, value } of cases) {
    const zodResult = zodSchema.safeParse(value).success;
    const jsonResult = validateJson(value);
    expect(jsonResult, `case '${name}': JSON Schema verdict phải khớp Zod (Zod=${zodResult})`).toBe(zodResult);
  }
}

describe('Zod ↔ JSON Schema equivalence (#60)', () => {
  it('Hero — valid, wrong type, over maxLength, bad enum, nested group/link', () => {
    assertEquivalent(heroPropsSchema, propsSchemasJson.Hero, [
      { name: 'empty (mọi prop optional)', value: {} },
      { name: 'valid full', value: { title: 'x', image: { imageId: 'a' }, align: 'center', overlayOpacity: 40 } },
      { name: 'overlayOpacity string thay vì number', value: { overlayOpacity: 'nhiều' } },
      { name: 'title vượt maxLength 120', value: { title: 'x'.repeat(121) } },
      { name: 'align không trong enum', value: { align: 'diagonal' } },
      { name: 'image thiếu imageId (required)', value: { image: { alt: 'x' } } },
      { name: 'cta.target hợp lệ (external)', value: { cta: { target: { kind: 'external', url: 'https://x.com' } } } },
      { name: 'cta.target sai kind', value: { cta: { target: { kind: 'unknown', url: 'x' } } } },
    ]);
  });

  it('Section — enum paddingY/maxWidth', () => {
    assertEquivalent(sectionPropsSchema, propsSchemasJson.Section, [
      { name: 'valid', value: { paddingY: 'sm', maxWidth: 'lg' } },
      { name: 'paddingY sai enum', value: { paddingY: 'huge' } },
    ]);
  });

  it('RichText — maxLength và enum align', () => {
    assertEquivalent(richTextPropsSchema, propsSchemasJson.RichText, [
      { name: 'valid', value: { content: '<p>ok</p>', align: 'left' } },
      { name: 'content vượt maxLength 5000', value: { content: 'x'.repeat(5001) } },
      { name: 'align sai enum', value: { align: 'center' } },
    ]);
  });

  it('Gallery — list minItems/maxItems, item required imageId', () => {
    assertEquivalent(galleryPropsSchema, propsSchemasJson.Gallery, [
      { name: 'valid 1 item', value: { items: [{ image: { imageId: 'a' } }] } },
      { name: 'items rỗng vi phạm minItems:1', value: { items: [] } },
      { name: 'item thiếu imageId', value: { items: [{ image: {} }] } },
      { name: 'columns ngoài min/max', value: { columns: 10 } },
    ]);
  });

  it('ServiceGrid — boolean showPrice, number columns', () => {
    assertEquivalent(serviceGridPropsSchema, propsSchemasJson.ServiceGrid, [
      { name: 'valid', value: { showPrice: true, columns: 3 } },
      { name: 'showPrice sai type', value: { showPrice: 'yes' } },
      // CATALOG-001 R1 — binding phẳng
      { name: 'binding đủ filter', value: { source: { source: 'Service', groupId: 2, sort: 'PriceAsc', take: 6 } } },
      { name: 'binding groupId null', value: { source: { source: 'ServiceGroup', groupId: null } } },
      { name: 'binding thiếu source', value: { source: { take: 6 } } },
      { name: 'binding source rỗng {}', value: { source: {} } },
      { name: 'binding source null', value: { source: { source: null } } },
      { name: 'binding source không khai', value: { source: { source: 'Product' } } },
      { name: 'binding key lạ', value: { source: { source: 'Service', foo: 1 } } },
      { name: 'binding dạng cũ filters', value: { source: { source: 'Service', filters: { take: 6 } } } },
      { name: 'binding take 13', value: { source: { source: 'Service', take: 13 } } },
      { name: 'binding take 0', value: { source: { source: 'Service', take: 0 } } },
      { name: 'binding take thập phân', value: { source: { source: 'Service', take: 2.5 } } },
      { name: 'binding sort lạ', value: { source: { source: 'Service', sort: 'x' } } },
      { name: 'binding groupId chuỗi', value: { source: { source: 'Service', groupId: '2' } } },
      { name: 'binding serviceId ngoài allowFilters', value: { source: { source: 'Service', serviceId: '3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b' } } },
    ]);
  });

  it('ServiceHighlight — binding phẳng { source, serviceId } (CATALOG-001 R2)', () => {
    assertEquivalent(serviceHighlightPropsSchema, propsSchemasJson.ServiceHighlight, [
      { name: 'rỗng', value: {} },
      { name: 'serviceId uuid', value: { source: { source: 'Service', serviceId: '3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b' } } },
      { name: 'serviceId uuid hoa', value: { source: { source: 'Service', serviceId: '3F2B8C1E-9A4D-4E6F-8B1A-2C3D4E5F6A7B' } } },
      { name: 'thiếu serviceId', value: { source: { source: 'Service' } } },
      { name: 'serviceId không phải uuid', value: { source: { source: 'Service', serviceId: 'abc' } } },
      { name: 'serviceId uuid kèm rác cuối', value: { source: { source: 'Service', serviceId: '3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7bX' } } },
      { name: 'serviceId số', value: { source: { source: 'Service', serviceId: 42 } } },
      { name: 'nguồn ServiceGroup không khai', value: { source: { source: 'ServiceGroup' } } },
      { name: 'filter take không khai', value: { source: { source: 'Service', take: 6 } } },
    ]);
  });
  it('Hero — eyebrow + cta2 (WEBSITE-009 R3)', () => {
    assertEquivalent(heroPropsSchema, propsSchemasJson.Hero, [
      { name: 'eyebrow hợp lệ', value: { eyebrow: 'Spa thảo dược' } },
      { name: 'eyebrow vượt maxLength 60', value: { eyebrow: 'x'.repeat(61) } },
      { name: 'cta2 hợp lệ', value: { cta2: { label: 'Xem bảng giá', target: { kind: 'anchor', nodeId: 'c_price1' } } } },
      { name: 'cta2.target sai kind', value: { cta2: { target: { kind: 'productCategory', categoryId: 'x' } } } },
      { name: 'cta2.label vượt maxLength 40', value: { cta2: { label: 'x'.repeat(41) } } },
    ]);
  });

  it('prop khung background/paddingY/maxWidth ở mọi type (WEBSITE-010 T3, #124)', () => {
    const pairs = [
      ['Hero', heroPropsSchema, propsSchemasJson.Hero],
      ['Section', sectionPropsSchema, propsSchemasJson.Section],
      ['RichText', richTextPropsSchema, propsSchemasJson.RichText],
      ['Gallery', galleryPropsSchema, propsSchemasJson.Gallery],
      ['ServiceGrid', serviceGridPropsSchema, propsSchemasJson.ServiceGrid],
      ['ServiceHighlight', serviceHighlightPropsSchema, propsSchemasJson.ServiceHighlight],
      ['FeatureGrid', featureGridPropsSchema, propsSchemasJson.FeatureGrid],
      ['ImageText', imageTextPropsSchema, propsSchemasJson.ImageText],
      ['Steps', stepsPropsSchema, propsSchemasJson.Steps],
      ['CtaBand', ctaBandPropsSchema, propsSchemasJson.CtaBand],
      ['Testimonials', testimonialsPropsSchema, propsSchemasJson.Testimonials],
      ['Stats', statsPropsSchema, propsSchemasJson.Stats],
      ['Faq', faqPropsSchema, propsSchemasJson.Faq],
      ['LogoStrip', logoStripPropsSchema, propsSchemasJson.LogoStrip],
    ] as const;
    const valid = [
      { paddingY: 'none' },
      { paddingY: 'md' },
      { maxWidth: 'md' },
      { maxWidth: 'full' },
      { background: 'surface', paddingY: 'lg', maxWidth: 'xl' },
    ];
    const invalid = [{ paddingY: 'huge' }, { maxWidth: 'xxl' }, { paddingY: 1 }, { background: 7 }];
    for (const [type, zod, json] of pairs) {
      assertEquivalent(zod, json, [
        ...valid.map((value) => ({ name: `${type} ${JSON.stringify(value)}`, value })),
        ...invalid.map((value) => ({ name: `${type} ${JSON.stringify(value)}`, value })),
      ]);
      // Không chỉ "hai bên đồng ý": giá trị mới phải được CẢ HAI nhận, giá trị lạ bị CẢ HAI từ chối.
      const validateJson = ajv.compile(json);
      for (const value of valid) {
        expect(zod.safeParse(value).success, `${type} Zod ${JSON.stringify(value)}`).toBe(true);
        expect(validateJson(value), `${type} JSON ${JSON.stringify(value)}`).toBe(true);
      }
      for (const value of invalid) {
        expect(zod.safeParse(value).success, `${type} Zod ${JSON.stringify(value)}`).toBe(false);
        expect(validateJson(value), `${type} JSON ${JSON.stringify(value)}`).toBe(false);
      }
    }
  });

  it('FeatureGrid — icon trong bộ đóng (#123, prop icon thật đầu tiên), columns enum, items 1–12', () => {
    const item = (extra: Record<string, unknown>) => ({ items: [{ title: 'Sạch sẽ', ...extra }] });
    assertEquivalent(featureGridPropsSchema, propsSchemasJson.FeatureGrid, [
      { name: 'rỗng', value: {} },
      { name: 'icon trong bộ', value: item({ icon: 'Sparkles' }) },
      { name: 'icon lạ (ngoài config/icon-set.json)', value: item({ icon: 'NotARealIcon' }) },
      { name: 'icon sai hoa thường', value: item({ icon: 'sparkles' }) },
      { name: 'icon số', value: item({ icon: 1 }) },
      { name: 'image item 800x600', value: item({ image: { imageId: 'a' } }) },
      { name: 'link item external', value: item({ link: { kind: 'external', url: 'https://x.com' } }) },
      { name: 'columns 3', value: { columns: '3' } },
      { name: 'columns 5 ngoài enum', value: { columns: '5' } },
      { name: 'columns số 3 (select là chuỗi)', value: { columns: 3 } },
      { name: 'items rỗng', value: { items: [] } },
      { name: 'items 13 vượt maxItems', value: { items: Array.from({ length: 13 }, () => ({ title: 'x' })) } },
      { name: 'title vượt 80', value: item({ title: 'x'.repeat(81) }) },
    ]);
    // Không chỉ "hai bên đồng ý": icon lạ phải bị CẢ HAI từ chối, icon trong bộ được CẢ HAI nhận (#123).
    const validateJson = ajv.compile(propsSchemasJson.FeatureGrid);
    expect(featureGridPropsSchema.safeParse(item({ icon: 'NotARealIcon' })).success).toBe(false);
    expect(validateJson(item({ icon: 'NotARealIcon' }))).toBe(false);
    expect(featureGridPropsSchema.safeParse(item({ icon: 'Sparkles' })).success).toBe(true);
    expect(validateJson(item({ icon: 'Sparkles' }))).toBe(true);
  });

  it('ImageText — imagePosition enum, body maxLength 2000, cta group', () => {
    assertEquivalent(imageTextPropsSchema, propsSchemasJson.ImageText, [
      { name: 'hợp lệ', value: { heading: 'Về chúng tôi', body: '<p>x</p>', image: { imageId: 'a' }, imagePosition: 'right' } },
      { name: 'imagePosition lạ', value: { imagePosition: 'top' } },
      { name: 'body vượt 2000', value: { body: 'x'.repeat(2001) } },
      { name: 'cta hợp lệ', value: { cta: { label: 'Đặt lịch', target: { kind: 'systemPage', systemType: 'Booking' } } } },
      { name: 'cta.target sai kind', value: { cta: { target: { kind: 'unknown' } } } },
    ]);
  });

  it('Steps — items 1–8', () => {
    assertEquivalent(stepsPropsSchema, propsSchemasJson.Steps, [
      { name: 'hợp lệ', value: { items: [{ title: 'Tư vấn', description: 'Gặp <strong>chuyên viên</strong>' }] } },
      { name: 'items 9 vượt maxItems', value: { items: Array.from({ length: 9 }, () => ({ title: 'x' })) } },
      { name: 'title vượt 80', value: { items: [{ title: 'x'.repeat(81) }] } },
    ]);
  });

  it('CtaBand — cta, cta2, image', () => {
    assertEquivalent(ctaBandPropsSchema, propsSchemasJson.CtaBand, [
      { name: 'hợp lệ', value: { heading: 'Đặt lịch', cta: { label: 'Gọi ngay' }, cta2: { label: 'Nhắn tin' }, image: { imageId: 'a' } } },
      { name: 'heading vượt 120', value: { heading: 'x'.repeat(121) } },
      { name: 'image thiếu imageId', value: { image: {} } },
    ]);
  });

  it('Testimonials — quote 500, avatar, items 1–12', () => {
    assertEquivalent(testimonialsPropsSchema, propsSchemasJson.Testimonials, [
      { name: 'hợp lệ', value: { items: [{ quote: 'Rất hài lòng\nsẽ quay lại', name: 'Lan', role: 'Khách quen', avatar: { imageId: 'a' } }] } },
      { name: 'quote vượt 500', value: { items: [{ quote: 'x'.repeat(501) }] } },
      { name: 'items 13 vượt maxItems', value: { items: Array.from({ length: 13 }, () => ({ quote: 'x' })) } },
    ]);
  });

  it('Stats — value 20, items 1–6', () => {
    assertEquivalent(statsPropsSchema, propsSchemasJson.Stats, [
      { name: 'hợp lệ', value: { items: [{ value: '98%', label: 'Khách quay lại' }] } },
      { name: 'value vượt 20', value: { items: [{ value: 'x'.repeat(21) }] } },
      { name: 'value số', value: { items: [{ value: 98 }] } },
      { name: 'items 7 vượt maxItems', value: { items: Array.from({ length: 7 }, () => ({ value: '1' })) } },
    ]);
  });

  it('Faq — question 200, answer 2000, items 1–30', () => {
    assertEquivalent(faqPropsSchema, propsSchemasJson.Faq, [
      { name: 'hợp lệ', value: { items: [{ question: 'Có cần đặt trước?', answer: '<p>Nên đặt trước</p>' }] } },
      { name: 'question vượt 200', value: { items: [{ question: 'x'.repeat(201) }] } },
      { name: 'items 31 vượt maxItems', value: { items: Array.from({ length: 31 }, () => ({ question: 'x' })) } },
    ]);
  });
});
