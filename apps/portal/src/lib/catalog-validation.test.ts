import { describe, expect, it } from 'vitest';
import { groupFormSchema, mapCatalogError, serviceFormSchema, serviceToFormValues, toCreateServiceCommand, toUpdateServiceRequest } from './catalog-validation';

const KNOWN = ['name', 'slug', 'priceFrom', 'priceTo', 'imageAssetId', 'groupId', 'detailPageId', 'description'] as const;

describe('mapCatalogError', () => {
  it('params.errors → đúng ô theo mã; mã không có ô → chung', () => {
    const r = mapCatalogError(
      {
        error_code: 'VALIDATION_FAILED',
        params: {
          errors: [
            { path: '/imageAssetId', code: 'SERVICE_IMAGE_INVALID', message: 'm' },
            { path: '', code: 'SERVICE_LIMIT_REACHED', message: 'm' },
          ],
        },
      },
      KNOWN,
    );
    expect(r.fields.imageAssetId).toMatch(/Ảnh không hợp lệ/);
    expect(r.general).toMatch(/100 dịch vụ/);
  });

  it('VALIDATION_ERROR dạng errors từ điển (không có params) → tô theo khoá PascalCase', () => {
    const r = mapCatalogError({ error_code: 'VALIDATION_ERROR', errors: { PriceFrom: ['Giá không hợp lệ'] } }, KNOWN);
    expect(r.fields).toEqual({ priceFrom: 'Giá không hợp lệ' });
    expect(r.general).toBeUndefined();
  });

  it('mã lạ → thông báo chung mặc định, không ném lỗi', () => {
    expect(mapCatalogError({ error_code: 'WHATEVER' }, KNOWN).general).toBeTruthy();
    expect(mapCatalogError(undefined, KNOWN).general).toBeTruthy();
  });
});

describe('form dịch vụ', () => {
  const base = { ...serviceToFormValues(), name: 'A' };

  it('độ dài đúng hằng số BE: mô tả ngắn 500, ghi chú giá 200 (Service.cs); nhóm: tên 120, mô tả 500', () => {
    expect(serviceFormSchema.safeParse({ ...base, shortDescription: 'x'.repeat(500) }).success).toBe(true);
    expect(serviceFormSchema.safeParse({ ...base, shortDescription: 'x'.repeat(501) }).success).toBe(false);
    expect(serviceFormSchema.safeParse({ ...base, priceNote: 'x'.repeat(200) }).success).toBe(true);
    expect(serviceFormSchema.safeParse({ ...base, priceNote: 'x'.repeat(201) }).success).toBe(false);
    const group = { name: 'g', slug: '', description: '', imageAssetId: null, isVisible: true };
    expect(groupFormSchema.safeParse({ ...group, name: 'x'.repeat(120) }).success).toBe(true);
    expect(groupFormSchema.safeParse({ ...group, name: 'x'.repeat(121) }).success).toBe(false);
    expect(groupFormSchema.safeParse({ ...group, description: 'x'.repeat(501) }).success).toBe(false);
  });

  it('giá: số nguyên 0–999.999.999.999; "Giá đến" ≥ "Giá từ"', () => {
    expect(serviceFormSchema.safeParse({ ...base, priceFrom: '0' }).success).toBe(true);
    expect(serviceFormSchema.safeParse({ ...base, priceFrom: '1000000000000' }).success).toBe(false);
    expect(serviceFormSchema.safeParse({ ...base, priceFrom: '-5' }).success).toBe(false);
    const swapped = serviceFormSchema.safeParse({ ...base, priceFrom: '500', priceTo: '100' });
    expect(swapped.success).toBe(false);
  });

  it('thời lượng 1–1440', () => {
    expect(serviceFormSchema.safeParse({ ...base, durationMinutes: '1440' }).success).toBe(true);
    expect(serviceFormSchema.safeParse({ ...base, durationMinutes: '0' }).success).toBe(false);
    expect(serviceFormSchema.safeParse({ ...base, durationMinutes: '1441' }).success).toBe(false);
  });

  it('body luôn có status; mô tả HTML rỗng ⇒ null; slug rỗng ⇒ null (giữ slug cũ khi PUT)', () => {
    const v = { ...base, description: '<p></p>', slug: '' };
    expect(toCreateServiceCommand(v)).toMatchObject({ status: 'Active', description: null, slug: null });
    expect(toUpdateServiceRequest({ ...v, status: 'Draft' })).toMatchObject({ status: 'Draft', slug: null });
  });
});
