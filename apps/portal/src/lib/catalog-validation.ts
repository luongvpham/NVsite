import { z } from 'zod';
import type {
  CreateServiceCommand,
  CreateServiceGroupCommand,
  ServiceDto,
  ServiceGroupDto,
  UpdateServiceGroupRequest,
  UpdateServiceRequest,
} from '@vsite/api-sdk';
import { getErrorMessage } from './error-messages';

/**
 * Luật form dịch vụ/nhóm — phản chiếu contract `catalog.v1` để khỏi round-trip 422 vô ích; BE vẫn là nguồn sự thật cuối.
 * Giá là SỐ NGUYÊN VND 0–999.999.999.999; thời lượng 1–1440 phút (brief CATALOG-001 "Màn Dịch vụ").
 */
export const MAX_PRICE = 999_999_999_999;
export const MAX_DURATION_MINUTES = 1440;
// Phản chiếu hằng số domain BE (contract chưa xuất `maxLength`): Service.cs / ShopServiceGroup.cs.
const MAX_NAME = 200;
const MAX_SHORT_DESCRIPTION = 500;
const MAX_PRICE_NOTE = 200;
const MAX_GROUP_NAME = 120;
const MAX_GROUP_DESCRIPTION = 500;
export const MAX_DESCRIPTION = 5000;

/** Chuỗi ô nhập số → số nguyên, `''` → null, không phải số nguyên → NaN (schema báo lỗi). */
function parseIntField(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

const priceField = (label: string) =>
  z.string().superRefine((value, ctx) => {
    const n = parseIntField(value);
    if (n === null) return;
    if (Number.isNaN(n) || n > MAX_PRICE) {
      ctx.addIssue({ code: 'custom', message: `${label} phải là số nguyên từ 0 đến ${MAX_PRICE.toLocaleString('vi-VN')}` });
    }
  });

export const serviceFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Vui lòng nhập tên dịch vụ').max(MAX_NAME, `Tên tối đa ${String(MAX_NAME)} ký tự`),
    slug: z.string(),
    status: z.enum(['Draft', 'Active', 'Hidden']),
    groupId: z.string(),
    shortDescription: z.string().max(MAX_SHORT_DESCRIPTION, `Mô tả ngắn tối đa ${String(MAX_SHORT_DESCRIPTION)} ký tự`),
    description: z.string(),
    priceFrom: priceField('Giá từ'),
    priceTo: priceField('Giá đến'),
    priceNote: z.string().max(MAX_PRICE_NOTE, `Ghi chú giá tối đa ${String(MAX_PRICE_NOTE)} ký tự`),
    durationMinutes: z.string().superRefine((value, ctx) => {
      const n = parseIntField(value);
      if (n === null) return;
      if (Number.isNaN(n) || n < 1 || n > MAX_DURATION_MINUTES) {
        ctx.addIssue({ code: 'custom', message: `Thời lượng phải là số nguyên từ 1 đến ${String(MAX_DURATION_MINUTES)} phút` });
      }
    }),
    imageAssetId: z.string().uuid().nullable(),
    detailPageId: z.string().nullable(),
    isFeatured: z.boolean(),
  })
  .superRefine((values, ctx) => {
    const from = parseIntField(values.priceFrom);
    const to = parseIntField(values.priceTo);
    if (from !== null && to !== null && !Number.isNaN(from) && !Number.isNaN(to) && to < from) {
      ctx.addIssue({ code: 'custom', path: ['priceTo'], message: getErrorMessage('SERVICE_PRICE_RANGE_INVALID') });
    }
  });

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export const groupFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên nhóm').max(MAX_GROUP_NAME, `Tên tối đa ${String(MAX_GROUP_NAME)} ký tự`),
  slug: z.string(),
  description: z.string().max(MAX_GROUP_DESCRIPTION, `Mô tả tối đa ${String(MAX_GROUP_DESCRIPTION)} ký tự`),
  imageAssetId: z.string().uuid().nullable(),
  isVisible: z.boolean(),
});
export type GroupFormValues = z.infer<typeof groupFormSchema>;

function blankToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** HTML rỗng của trình soạn thảo (`<p></p>`…) coi như không có mô tả. */
function emptyHtmlToNull(html: string): string | null {
  const text = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  return text === '' ? null : html;
}

export function serviceToFormValues(service?: ServiceDto): ServiceFormValues {
  return {
    name: service?.name ?? '',
    slug: service?.slug ?? '',
    status: service?.status ?? 'Active',
    groupId: service?.groupId == null ? '' : String(service.groupId),
    shortDescription: service?.shortDescription ?? '',
    description: service?.description ?? '',
    priceFrom: service?.priceFrom == null ? '' : String(service.priceFrom),
    priceTo: service?.priceTo == null ? '' : String(service.priceTo),
    priceNote: service?.priceNote ?? '',
    durationMinutes: service?.durationMinutes == null ? '' : String(service.durationMinutes),
    imageAssetId: service?.image?.id ?? null,
    detailPageId: service?.detailPageId ?? null,
    isFeatured: service?.isFeatured ?? false,
  };
}

function serviceBody(values: ServiceFormValues) {
  return {
    name: values.name.trim(),
    status: values.status,
    groupId: values.groupId === '' ? null : Number(values.groupId),
    shortDescription: blankToNull(values.shortDescription),
    description: emptyHtmlToNull(values.description),
    priceFrom: parseIntField(values.priceFrom),
    priceTo: parseIntField(values.priceTo),
    priceNote: blankToNull(values.priceNote),
    durationMinutes: parseIntField(values.durationMinutes),
    imageAssetId: values.imageAssetId,
    detailPageId: values.detailPageId,
    isFeatured: values.isFeatured,
  };
}

/** Tạo: để trống slug ⇒ `null` (BE tự sinh từ tên). */
export function toCreateServiceCommand(values: ServiceFormValues): CreateServiceCommand {
  return { ...serviceBody(values), slug: blankToNull(values.slug) };
}

/** `PUT` thay toàn bộ field (`status` bắt buộc); riêng `slug: null` nghĩa là giữ slug cũ. */
export function toUpdateServiceRequest(values: ServiceFormValues): UpdateServiceRequest {
  return { ...serviceBody(values), slug: blankToNull(values.slug) };
}

export function groupToFormValues(group?: ServiceGroupDto): GroupFormValues {
  return {
    name: group?.name ?? '',
    slug: group?.slug ?? '',
    description: group?.description ?? '',
    imageAssetId: group?.image?.id ?? null,
    isVisible: group?.isVisible ?? true,
  };
}

export function toCreateGroupCommand(values: GroupFormValues): CreateServiceGroupCommand {
  return {
    name: values.name.trim(),
    slug: blankToNull(values.slug),
    description: blankToNull(values.description),
    imageAssetId: values.imageAssetId,
    isVisible: values.isVisible,
  };
}

export function toUpdateGroupRequest(values: GroupFormValues): UpdateServiceGroupRequest {
  return {
    name: values.name.trim(),
    slug: blankToNull(values.slug),
    description: blankToNull(values.description),
    imageAssetId: values.imageAssetId,
    isVisible: values.isVisible,
  };
}

// ── Lỗi từ BE ────────────────────────────────────────────────────────────────

/** Mã lỗi 422 → ô form cần tô đỏ. Mã không có ô (trần, thứ tự…) rơi về thông báo chung. */
const CODE_TO_FIELD: Readonly<Record<string, string>> = {
  SERVICE_SLUG_TAKEN: 'slug',
  SERVICE_GROUP_SLUG_TAKEN: 'slug',
  SERVICE_IMAGE_INVALID: 'imageAssetId',
  SERVICE_GROUP_IMAGE_INVALID: 'imageAssetId',
  SERVICE_GROUP_INVALID: 'groupId',
  SERVICE_DETAIL_PAGE_INVALID: 'detailPageId',
  SERVICE_PRICE_RANGE_INVALID: 'priceTo',
  SERVICE_DESCRIPTION_TOO_LONG: 'description',
};

export interface MappedCatalogError {
  fields: Record<string, string>;
  /** Thông báo chung (không gắn được ô nào); `undefined` nếu mọi lỗi đã gắn vào ô. */
  general?: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

interface ParamError {
  path: string;
  code: string;
  message: string;
}

function readParamErrors(body: Record<string, unknown>): ParamError[] {
  const params = body.params;
  if (!isRecord(params) || !Array.isArray(params.errors)) return [];
  return params.errors.filter(
    (e): e is ParamError =>
      isRecord(e) && typeof e.path === 'string' && typeof e.code === 'string' && typeof e.message === 'string',
  );
}

/** Tên field form (camelCase) từ `path` kiểu JSON Pointer (`/priceTo`) hoặc khoá `errors` của VALIDATION_ERROR (`PriceTo`). */
function fieldFromPath(path: string, known: ReadonlySet<string>): string | undefined {
  const raw = path.replace(/^\//, '').replace(/^\$\./, '');
  if (raw === '') return undefined;
  const camel = raw.charAt(0).toLowerCase() + raw.slice(1);
  return known.has(camel) ? camel : undefined;
}

/**
 * Chuyển lỗi (body ProblemDetails của 422/403/409…) thành lỗi theo ô + lỗi chung (brief "Lỗi"):
 * 422 có `params.errors[] { path, code, message }` → tô đúng ô; `SERVICE_LIMIT_REACHED` (`path` rỗng) → chung;
 * `VALIDATION_ERROR` dạng `errors` từ điển → tô theo khoá. Thông điệp lấy từ bảng mã lỗi của Portal; mã lạ thì dùng `message` của BE.
 */
export function mapCatalogError(error: unknown, knownFields: readonly string[]): MappedCatalogError {
  const known = new Set(knownFields);
  const body = isRecord(error) && isRecord(error.response) && isRecord(error.response.data) ? error.response.data : error;
  if (!isRecord(body)) return { fields: {}, general: getErrorMessage(undefined) };

  const fallback = getErrorMessage(undefined);
  const textFor = (code: string, serverMessage?: string) => {
    const mapped = getErrorMessage(code);
    return mapped === fallback && serverMessage ? serverMessage : mapped;
  };

  const result: MappedCatalogError = { fields: {} };
  const code = typeof body.error_code === 'string' ? body.error_code : undefined;
  const general: string[] = [];

  const paramErrors = readParamErrors(body);
  for (const e of paramErrors) {
    const field = CODE_TO_FIELD[e.code] ?? fieldFromPath(e.path, known);
    if (field && known.has(field)) result.fields[field] = textFor(e.code, e.message);
    else general.push(textFor(e.code, e.message));
  }

  if (paramErrors.length === 0) {
    if (code === 'VALIDATION_ERROR' && isRecord(body.errors)) {
      for (const [key, messages] of Object.entries(body.errors)) {
        const field = fieldFromPath(key, known);
        if (field) result.fields[field] = Array.isArray(messages) && typeof messages[0] === 'string' ? messages[0] : getErrorMessage(code);
      }
      if (Object.keys(result.fields).length === 0) general.push(getErrorMessage(code));
    } else {
      const field = code ? CODE_TO_FIELD[code] : undefined;
      if (field && known.has(field)) result.fields[field] = getErrorMessage(code);
      else general.push(getErrorMessage(code));
    }
  }

  if (general.length > 0) result.general = general.join(' ');
  return result;
}
