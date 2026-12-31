import { useEffect, useRef, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { X } from 'lucide-react';
import { useStore } from 'zustand';
import { Button, HoverCard, cn } from '@vsite/ui';
import { componentManifests } from '@vsite/builder-components';
import { collectIds, createNode, validateOperation, type EditorStore, type TreeEnvelope } from '@vsite/builder-core';
import { resolveAddTarget, type AddTarget } from '../../lib/add-target';
import { blockPreviewUrl } from '../../lib/block-previews';
import { PROBE_NODE_ID, type DragSource } from '../../lib/drop-operation';
import { useIsDragging } from './editor-dnd';

interface BlockLibraryProps {
  store: EditorStore;
  /** Chỗ chèn khi mở từ một dấu + trên trang; `null` ⇒ suy từ khối đang chọn (`resolveAddTarget`). */
  target: AddTarget | null;
  onClose: () => void;
  onAdded: (nodeId: string) => void;
}

/**
 * Thư viện khối (Flow 3): ngăn trượt đè lên trang, đóng mặc định. Liệt kê theo manifest, lọc theo loại trang. Mỗi kiểu là
 * một ảnh nhỏ (#137) — rê chuột hoặc Tab tới thì hiện ảnh lớn + mô tả; bấm = thêm; kéo ≥ 8px = thả vào chỗ chọn.
 * Kiểm bằng cùng `validateOperation` mà `dispatch` dùng, nên nút tắt kèm lý do khớp đúng lý do Engine sẽ từ chối.
 */
export function BlockLibrary({ store, target, onClose, onAdded }: BlockLibraryProps) {
  const tree = useStore(store, (s) => s.tree);
  const selectedId = useStore(store, (s) => s.selectedId);
  const pageKind = useStore(store, (s) => s.pageKind);
  const dragging = useIsDragging();
  const [error, setError] = useState<string | null>(null);
  const panelRef = useDismiss(onClose, !dragging);

  if (!tree) return null;
  const place = target ?? resolveAddTarget(tree, selectedId);

  const add = (type: string, variant: string) => {
    // Đọc lại trạng thái lúc bấm (không dùng `tree` đã render) — tránh dùng bản cũ nếu có thay đổi xen giữa.
    const state = store.getState();
    const current: TreeEnvelope = state.tree ?? tree;
    const at = target ?? resolveAddTarget(current, state.selectedId);
    const node = createNode(type, variant, collectIds(current));
    const result = state.dispatch({ type: 'add', parentId: at.parentId, index: at.index, node });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    store.getState().select(node.id);
    onAdded(node.id);
  };

  return (
    <section
      ref={panelRef}
      aria-label="Thêm khối"
      tabIndex={-1}
      data-dragging={dragging ? 'true' : undefined}
      // Đang kéo: trượt khỏi màn cho thấy cả trang, KHÔNG gỡ khỏi DOM — gỡ phần tử đang kéo là dnd-kit huỷ kéo.
      className={cn(
        'absolute inset-y-0 left-0 z-30 flex w-96 flex-col border-r border-border bg-background shadow-xl outline-none transition-transform motion-reduce:transition-none',
        dragging && '-translate-x-full',
      )}
    >
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border pl-4 pr-2">
        <h2 className="text-sm font-semibold">Thêm khối</h2>
        <Button type="button" size="icon" variant="ghost" aria-label="Đóng thư viện khối" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </div>
      {error && (
        <p role="alert" className="border-b border-border px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <p className="text-xs text-muted-foreground">Bấm để thêm, hoặc kéo thả vào trang.</p>
        {componentManifests
          .filter((manifest) => (manifest.allowedInPageKinds as readonly string[]).includes(pageKind))
          .map((manifest) => (
            <div key={manifest.type} className="space-y-2">
              <h3 className="text-sm font-semibold">{manifest.label}</h3>
              <ul className="grid grid-cols-2 gap-3">
                {manifest.variants.map((variant) => {
                  const check = validateOperation(
                    {
                      type: 'add',
                      parentId: place.parentId,
                      index: place.index,
                      node: { id: PROBE_NODE_ID, type: manifest.type, variant: variant.key },
                    },
                    { tree, pageKind },
                  );
                  return (
                    <li key={variant.key}>
                      <VariantCard
                        blockLabel={manifest.label}
                        label={variant.label}
                        description={friendlyDescription(manifest.variants, variant.description)}
                        previewUrl={blockPreviewUrl(variant.preview)}
                        source={{ kind: 'palette', type: manifest.type, variant: variant.key }}
                        blockedReason={check.ok ? null : check.message}
                        hideDetail={dragging}
                        onAdd={() => {
                          add(manifest.type, variant.key);
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}

/** Escape hoặc bấm ra ngoài ⇒ đóng. Nút mở thư viện (`data-library-toggle`) tự lo việc đóng/mở nên không tính là "ngoài". */
function useDismiss(onClose: () => void, enabled: boolean) {
  const ref = useRef<HTMLElement>(null);

  // Mở ra thì focus vào ngăn để Escape/Tab dùng được ngay; đóng thì trả về nơi đã mở.
  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      if (ref.current?.contains(e.target) || e.target.closest('[data-library-toggle]')) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, onClose]);

  return ref;
}

/**
 * Nút tắt khi Engine từ chối ở vị trí gợi ý; nút tắt không kéo được — chấp nhận được vì các luật chặn hiện có (maxPerPage,
 * loại trang) không phụ thuộc vị trí; lý do hiện ngay dưới nút.
 */
function VariantCard({
  blockLabel,
  label,
  description,
  previewUrl,
  source,
  blockedReason,
  hideDetail,
  onAdd,
}: {
  blockLabel: string;
  label: string;
  description: string;
  previewUrl: string | undefined;
  source: Extract<DragSource, { kind: 'palette' }>;
  blockedReason: string | null;
  hideDetail: boolean;
  onAdd: () => void;
}) {
  const { setNodeRef, listeners } = useDraggable({ id: `palette:${source.type}/${source.variant}`, data: source });
  const descriptionId = `library-desc-${source.variant}`;
  const blocked = blockedReason !== null;

  return (
    <HoverCard
      disabled={hideDetail}
      className="w-120 max-w-[calc(100vw-27rem)]"
      // Neo vào khung bọc chứ không vào nút: nút tắt không phát sự kiện chuột nhưng vẫn cần xem được ảnh.
      trigger={
        <div className={cn(blocked && 'cursor-not-allowed')}>
          <button
            ref={setNodeRef}
            {...listeners}
            type="button"
            aria-label={`Thêm ${blockLabel} — ${label}`}
            aria-describedby={descriptionId}
            disabled={blocked}
            onClick={onAdd}
            className={cn(
              'w-full overflow-hidden rounded-lg border border-border bg-background text-left',
              'hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              'disabled:pointer-events-none disabled:opacity-50',
            )}
          >
            <PreviewImage url={previewUrl} className="aspect-4/3 border-b border-border" />
            <span className="block px-2 py-1.5 text-xs font-medium leading-snug">{label}</span>
          </button>
          <p id={descriptionId} className="sr-only">
            {description}
          </p>
          {blocked && <p className="mt-1 px-1 text-xs text-muted-foreground">{blockedReason}</p>}
        </div>
      }
    >
      <PreviewImage url={previewUrl} className="max-h-80 border-b border-border" />
      <div className="p-3">
        <p className="font-semibold">{label}</p>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
    </HoverCard>
  );
}

/** Mô tả trong manifest viết cho cả AI nên gọi kiểu khác bằng `key` ("chọn FeatureGrid01") ⇒ đổi sang tên người dùng thấy. */
function friendlyDescription(variants: readonly { key: string; label: string }[], description: string): string {
  return variants.reduce((text, v) => text.replaceAll(v.key, `“${v.label}”`), description);
}

/** Ảnh chỉ để nhận mặt khối; tên và mô tả đã có chữ nên `alt` để trống. */
function PreviewImage({ url, className }: { url: string | undefined; className: string }) {
  if (!url) {
    return <span className={cn('flex items-center justify-center bg-muted text-xs text-muted-foreground', className)}>Chưa có ảnh</span>;
  }
  return <img src={url} alt="" draggable={false} loading="lazy" className={cn('block w-full bg-white object-contain', className)} />;
}
