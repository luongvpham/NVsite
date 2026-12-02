import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, Dialog } from '@vsite/ui';
import {
  useCreateService,
  useListPages,
  useUpdateService,
  type MediaAssetDto,
  type ServiceDto,
  type ServiceGroupDto,
} from '@vsite/api-sdk';
import { Inspector, type PropertyPanelField } from '@vsite/builder-components';
import {
  mapCatalogError,
  MAX_DESCRIPTION,
  serviceFormSchema,
  serviceToFormValues,
  toCreateServiceCommand,
  toUpdateServiceRequest,
  type ServiceFormValues,
} from '../../lib/catalog-validation';
import { FormField, FormSelect } from '../form-field';
import { useInvalidateCatalog } from './catalog-queries';
import { ImageField } from './image-field';

const FIELDS = [
  'name',
  'slug',
  'status',
  'groupId',
  'shortDescription',
  'description',
  'priceFrom',
  'priceTo',
  'priceNote',
  'durationMinutes',
  'imageAssetId',
  'detailPageId',
  'isFeatured',
] as const;

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Đang hiển thị' },
  { value: 'Draft', label: 'Nháp (chỉ thấy khi soạn website)' },
  { value: 'Hidden', label: 'Ẩn' },
];

/** Mô tả dùng trình soạn thảo Lexical qua Inspector (control `lexical`, profile `basic`) — cùng bộ định dạng BE làm sạch. */
const DESCRIPTION_FIELD: PropertyPanelField = {
  name: 'description',
  kind: 'richText',
  control: 'lexical',
  label: 'Mô tả chi tiết',
  group: '_',
  order: 1,
  editableInSystemPage: true,
  profile: 'basic',
  maxLength: MAX_DESCRIPTION,
};

/**
 * Tạo/sửa một dịch vụ (CATALOG-001 F1). `status` luôn gửi (bắt buộc); trang chi tiết chỉ chọn trang `Composable`;
 * ảnh là bản Library. Lỗi 422 gắn đúng ô; `SERVICE_LIMIT_REACHED` (trần 100) hiện ở alert chung.
 */
export function ServiceFormDialog({
  shopId,
  service,
  groups,
  onClose,
}: {
  shopId: string;
  service?: ServiceDto;
  groups: readonly ServiceGroupDto[];
  onClose: () => void;
}) {
  const invalidate = useInvalidateCatalog(shopId);
  const pagesQuery = useListPages(shopId);
  const composablePages = useMemo(
    () => (pagesQuery.data ?? []).filter((p) => p.kind === 'Composable').sort((a, b) => a.sortOrder - b.sortOrder),
    [pagesQuery.data],
  );
  const [pickedAsset, setPickedAsset] = useState<MediaAssetDto | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: serviceToFormValues(service),
  });
  const imageAssetId = watch('imageAssetId');
  const description = watch('description');
  const detailPageId = watch('detailPageId');
  // Trang chi tiết đã bị xoá/không còn Composable: vẫn hiện một mục để người dùng thấy và đổi được.
  const detailPageMissing =
    detailPageId !== null && pagesQuery.isSuccess && !composablePages.some((p) => p.id === detailPageId);

  function handleError(error: unknown) {
    const mapped = mapCatalogError(error, FIELDS);
    for (const [field, message] of Object.entries(mapped.fields)) {
      setError(field as keyof ServiceFormValues, { message });
    }
    if (mapped.general) setError('root', { message: mapped.general });
  }

  const options = {
    mutation: {
      onSuccess: () => {
        void invalidate();
        onClose();
      },
      onError: handleError,
    },
  };
  const createMutation = useCreateService(options);
  const updateMutation = useUpdateService(options);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const submit = handleSubmit((values) => {
    if (service) updateMutation.mutate({ shopId, serviceId: service.id, data: toUpdateServiceRequest(values) });
    else createMutation.mutate({ shopId, data: toCreateServiceCommand(values) });
  });

  return (
    <Dialog open onClose={onClose} title={service ? 'Sửa dịch vụ' : 'Thêm dịch vụ'} className="max-h-[90vh] w-full max-w-xl overflow-y-auto">
      <form
        className="space-y-4"
        noValidate
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <FormField id="service-name" label="Tên dịch vụ" type="text" required error={errors.name?.message} {...register('name')} />
        <FormField id="service-slug" label="Đường dẫn" type="text" error={errors.slug?.message} {...register('slug')} />
        <p className="-mt-2 text-xs text-muted-foreground">
          {service ? 'Để trống để giữ đường dẫn hiện tại.' : 'Để trống để tự sinh từ tên.'}
        </p>
        <FormSelect id="service-status" label="Trạng thái" options={STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
        <FormSelect
          id="service-group"
          label="Nhóm"
          options={[{ value: '', label: 'Không thuộc nhóm' }, ...groups.map((g) => ({ value: String(g.id), label: g.name }))]}
          error={errors.groupId?.message}
          {...register('groupId')}
        />
        <FormField id="service-short" label="Mô tả ngắn" type="text" error={errors.shortDescription?.message} {...register('shortDescription')} />

        <div>
          <Inspector
            fields={[DESCRIPTION_FIELD]}
            values={{ description }}
            onChange={(_path, value) => {
              setValue('description', typeof value === 'string' ? value : '', { shouldDirty: true });
            }}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="service-price-from" label="Giá từ (đ)" type="text" inputMode="numeric" error={errors.priceFrom?.message} {...register('priceFrom')} />
          <FormField id="service-price-to" label="Giá đến (đ)" type="text" inputMode="numeric" error={errors.priceTo?.message} {...register('priceTo')} />
        </div>
        <FormField id="service-price-note" label="Ghi chú giá" type="text" error={errors.priceNote?.message} {...register('priceNote')} />
        <FormField
          id="service-duration"
          label="Thời lượng (phút)"
          type="text"
          inputMode="numeric"
          error={errors.durationMinutes?.message}
          {...register('durationMinutes')}
        />

        <ImageField
          shopId={shopId}
          value={imageAssetId}
          asset={pickedAsset ?? (service && service.image?.id === imageAssetId ? service.image : null)}
          error={errors.imageAssetId?.message}
          onChange={(asset) => {
            setPickedAsset(asset);
            setValue('imageAssetId', asset?.id ?? null, { shouldDirty: true });
          }}
        />

        <div>
          <label className="block text-sm font-medium" htmlFor="service-detail-page">
            Trang chi tiết
          </label>
          <select
            id="service-detail-page"
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
            aria-invalid={Boolean(errors.detailPageId)}
            value={detailPageId ?? ''}
            onChange={(e) => {
              setValue('detailPageId', e.target.value === '' ? null : e.target.value, { shouldDirty: true });
            }}
          >
            <option value="">Không có trang chi tiết</option>
            {detailPageMissing && <option value={detailPageId}>(trang không còn dùng được)</option>}
            {composablePages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          {errors.detailPageId && (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.detailPageId.message}
            </p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('isFeatured')} />
          Dịch vụ nổi bật
        </label>

        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
