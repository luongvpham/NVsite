import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, Dialog } from '@vsite/ui';
import {
  useCreateServiceGroup,
  useUpdateServiceGroup,
  type MediaAssetDto,
  type ServiceGroupDto,
} from '@vsite/api-sdk';
import {
  groupFormSchema,
  groupToFormValues,
  mapCatalogError,
  toCreateGroupCommand,
  toUpdateGroupRequest,
  type GroupFormValues,
} from '../../lib/catalog-validation';
import { FormField } from '../form-field';
import { useInvalidateCatalog } from './catalog-queries';
import { ImageField } from './image-field';

const FIELDS = ['name', 'slug', 'description', 'imageAssetId', 'isVisible'] as const;

/** Tạo/sửa một nhóm dịch vụ. Lỗi 422 gắn đúng ô theo `params.errors[].code`; mã không có ô (trần 20 nhóm…) hiện ở alert chung. */
export function ServiceGroupFormDialog({
  shopId,
  group,
  onClose,
}: {
  shopId: string;
  /** Có `group` = sửa; không có = tạo mới. */
  group?: ServiceGroupDto;
  onClose: () => void;
}) {
  const invalidate = useInvalidateCatalog(shopId);
  const [pickedAsset, setPickedAsset] = useState<MediaAssetDto | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: groupToFormValues(group),
  });
  const imageAssetId = watch('imageAssetId');

  function handleError(error: unknown) {
    const mapped = mapCatalogError(error, FIELDS);
    for (const [field, message] of Object.entries(mapped.fields)) {
      setError(field as keyof GroupFormValues, { message });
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
  const createMutation = useCreateServiceGroup(options);
  const updateMutation = useUpdateServiceGroup(options);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const submit = handleSubmit((values) => {
    if (group) updateMutation.mutate({ shopId, groupId: group.id, data: toUpdateGroupRequest(values) });
    else createMutation.mutate({ shopId, data: toCreateGroupCommand(values) });
  });

  return (
    <Dialog open onClose={onClose} title={group ? 'Sửa nhóm dịch vụ' : 'Thêm nhóm dịch vụ'}>
      <form
        className="space-y-4"
        noValidate
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        <FormField id="group-name" label="Tên nhóm" type="text" required error={errors.name?.message} {...register('name')} />
        <FormField id="group-slug" label="Đường dẫn" type="text" error={errors.slug?.message} {...register('slug')} />
        <p className="-mt-2 text-xs text-muted-foreground">Để trống để tự sinh từ tên.</p>
        <FormField id="group-description" label="Mô tả" type="text" error={errors.description?.message} {...register('description')} />
        <ImageField
          shopId={shopId}
          value={imageAssetId}
          asset={pickedAsset ?? (group && group.image?.id === imageAssetId ? group.image : null)}
          error={errors.imageAssetId?.message}
          onChange={(asset) => {
            setPickedAsset(asset);
            setValue('imageAssetId', asset?.id ?? null, { shouldDirty: true });
          }}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('isVisible')} />
          Hiển thị nhóm trên website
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
