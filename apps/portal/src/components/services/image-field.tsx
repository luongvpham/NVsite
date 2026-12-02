import { useState } from 'react';
import { Button } from '@vsite/ui';
import { mediaUrl } from '@vsite/builder-components';
import type { MediaAssetDto } from '@vsite/api-sdk';
import { MediaLibraryPicker } from '../media/media-library-picker';

/**
 * Chọn ảnh cho dịch vụ/nhóm từ Media Library (CATALOG-001 F1). Gửi `imageAssetId` của bản **Library** (mode `library`,
 * không clone) — gửi bản clone sẽ nhận 422 `*_IMAGE_INVALID`. Chỉ dùng trong `OwnerOnlyGate`, nên picker luôn là Owner.
 */
export function ImageField({
  shopId,
  value,
  asset,
  error,
  onChange,
}: {
  shopId: string;
  /** `imageAssetId` hiện tại. */
  value: string | null;
  /** Asset đã biết (từ DTO hoặc vừa chọn) để xem trước; không có thì chỉ hiện "đã chọn ảnh". */
  asset: MediaAssetDto | null | undefined;
  error?: string;
  onChange: (asset: MediaAssetDto | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Ảnh</p>
      {value && asset ? (
        <img src={mediaUrl(asset.storageKey)} alt={asset.altText ?? ''} className="max-h-28 rounded border border-border object-contain" />
      ) : value ? (
        <p className="text-xs text-muted-foreground">Đã chọn ảnh.</p>
      ) : (
        <p className="text-xs text-muted-foreground">Chưa chọn ảnh.</p>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOpen(true);
          }}
        >
          Chọn ảnh từ thư viện
        </Button>
        {value && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onChange(null);
            }}
          >
            Bỏ ảnh
          </Button>
        )}
      </div>
      <MediaLibraryPicker
        shopId={shopId}
        mode="library"
        isOwner
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        onSelect={(picked) => {
          onChange(picked);
          setOpen(false);
        }}
      />
    </div>
  );
}
