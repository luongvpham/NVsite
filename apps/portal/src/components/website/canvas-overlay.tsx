import { useState, type ReactNode, type RefObject } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ArrowDown, ArrowUp, CornerLeftUp, GripVertical, Plus, Settings2, Trash2 } from 'lucide-react';
import { useStore } from 'zustand';
import { Tooltip, cn } from '@vsite/ui';
import type { PropertyPanelField } from '@vsite/builder-components';
import { PageKind, ROOT_ID, findNode, type EditorStore } from '@vsite/builder-core';
import { useElementBox, type ElementBox } from '../../hooks/use-element-box';
import type { AddTarget } from '../../lib/add-target';
import { blockLabel } from '../../lib/block-label';
import type { DragSource } from '../../lib/drop-operation';
import type { InlineEdit } from '../../lib/inline-edit/inline-edit';
import { newListItem } from '../../lib/new-list-item';
import { isPropEditable, propFields, usedProps } from '../../lib/prop-fields';
import { focusNode, revealItem } from '../../lib/reveal-node';
import { siblingMove } from '../../lib/sibling-move';
import { useIsDragging } from './editor-dnd';
import { ImageButton, InlineEditors, type MediaTools } from './inline-editors';

/** Khoảng chừa phía trên khối cho thanh nổi. */
const BAR_SPACE = 44;

const nodeSelector = (id: string | null) => (id ? `[data-node-id="${CSS.escape(id)}"]` : null);

export interface CanvasOverlayProps {
  store: EditorStore;
  surface: RefObject<HTMLElement | null>;
  hoveredId: string | null;
  /** Mục trong danh sách đang rê, vd. `items.2` — thuộc khối `hoveredId`. */
  hoveredItem: string | null;
  /** Mục đang rê vừa bị xoá: số thứ tự đó nay là mục khác. */
  onItemRemoved: () => void;
  inlineEdit: InlineEdit;
  media: MediaTools;
  onOpenSettings: () => void;
  onAddAt: (target: AddTarget) => void;
}

/**
 * Lớp công cụ phủ lên trang đang dựng: thanh nổi của khối đang chọn, tên khối khi rê chuột, dấu + ở mép khối. Nằm NGOÀI cây
 * render nên không thừa hưởng phông/màu của shop. Viền khối không ở đây mà ở `::after` của khung khối (`editor-canvas.tsx`).
 */
export function CanvasOverlay({
  store,
  surface,
  hoveredId,
  hoveredItem,
  onItemRemoved,
  inlineEdit,
  media,
  onOpenSettings,
  onAddAt,
}: CanvasOverlayProps) {
  const tree = useStore(store, (s) => s.tree);
  const selectedId = useStore(store, (s) => s.selectedId);
  const editable = useStore(store, (s) => s.pageKind) !== PageKind.System;
  const dragging = useIsDragging();
  // Đang soạn chữ có định dạng: nhường chỗ phía trên khối cho thanh định dạng.
  const writing = useStore(inlineEdit.state, (s) => s.open?.target.field.control === 'lexical');
  // Khung nổi đang mở (chọn ảnh, icon…) thì không vẽ thêm gì quanh mục.
  const editing = useStore(inlineEdit.state, (s) => s.open !== null);
  const hovered = writing || hoveredId === selectedId ? null : hoveredId;

  const selectedBox = useElementBox(surface, nodeSelector(selectedId), tree);
  const hoveredBox = useElementBox(surface, nodeSelector(hovered), tree);
  const selected = tree && selectedId ? findNode(tree, selectedId) : undefined;
  const over = tree && hovered ? findNode(tree, hovered) : undefined;

  return (
    <div
      data-testid="canvas-overlay"
      className={cn('pointer-events-none absolute inset-0 z-20 font-sans', dragging && 'opacity-0')}
      onClick={(e) => {
        // Bấm vào công cụ không phải bấm vào trang: đừng để canvas bỏ chọn khối.
        e.stopPropagation();
      }}
    >
      {over && hoveredBox && (
        <>
          <span
            className="absolute max-w-60 truncate rounded-br-md bg-primary/85 px-2 py-0.5 text-xs font-medium text-primary-foreground"
            style={{ top: hoveredBox.top, left: hoveredBox.left }}
          >
            {blockLabel(over.node.type).block}
          </span>
          {editable && <InsertButtons found={over} box={hoveredBox} onAddAt={onAddAt} />}
        </>
      )}
      {hoveredId && hoveredItem && !editing && (
        <ItemFrame
          key={`${hoveredId}:${hoveredItem}`}
          store={store}
          surface={surface}
          nodeId={hoveredId}
          item={hoveredItem}
          inlineEdit={inlineEdit}
          onRemoved={onItemRemoved}
        />
      )}
      <InlineEditors store={store} inlineEdit={inlineEdit} surface={surface} media={media} />
      {selected && selectedBox && !writing && (
        <>
          {editable && <InsertButtons found={selected} box={selectedBox} onAddAt={onAddAt} />}
          <SelectionBar
            key={selected.node.id}
            store={store}
            nodeId={selected.node.id}
            box={selectedBox}
            editable={editable}
            inlineEdit={inlineEdit}
            media={media}
            onOpenSettings={onOpenSettings}
          />
        </>
      )}
    </div>
  );
}

/** Danh sách mục của khối mà loại trang và kiểu khối này cho sửa. */
const editableLists = (store: EditorStore, type: string, variant: string | undefined) => {
  const used = usedProps(type, variant);
  const { pageKind } = store.getState();
  return propFields(type).filter(
    (f) => f.control === 'repeater' && (used?.has(f.name) ?? true) && isPropEditable(type, f.name, pageKind),
  );
};

const itemName = (field: PropertyPanelField) => (field.itemLabel ?? field.label).toLowerCase();

/** Khung mục cách mục một chút để không dính vào chữ. */
const ITEM_GAP = 4;

/** Khung quanh mục đang rê, kèm nút xoá mục đó ở góc. Bớt phần thò ra ngoài khối (ô khuất một nửa trong dải trượt). */
function ItemFrame({
  store,
  surface,
  nodeId,
  item,
  inlineEdit,
  onRemoved,
}: {
  store: EditorStore;
  surface: RefObject<HTMLElement | null>;
  nodeId: string;
  item: string;
  inlineEdit: InlineEdit;
  onRemoved: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const tree = useStore(store, (s) => s.tree);
  const block = useElementBox(surface, nodeSelector(nodeId), tree);
  const box = useElementBox(surface, `${nodeSelector(nodeId) ?? ''} [data-vs-item="${CSS.escape(item)}"]`, tree);
  const node = tree ? findNode(tree, nodeId)?.node : undefined;
  const [list = '', position = ''] = item.split('.');
  const field = node && editableLists(store, node.type, node.variant).find((f) => f.name === list);
  if (!field || !box || !block) return null;

  const left = Math.max(box.left - ITEM_GAP, block.left);
  const right = Math.min(box.left + box.width + ITEM_GAP, block.left + block.width);
  const index = Number(position);
  return (
    <div
      data-testid="item-frame"
      className="absolute flex items-start justify-end rounded-md border border-primary/60 p-1"
      style={{ top: box.top - ITEM_GAP, left, width: right - left, height: box.height + 2 * ITEM_GAP }}
    >
      <Tooltip content={`Xoá ${itemName(field)} này`}>
        <button
          type="button"
          aria-label={`Xoá ${itemName(field)} ${String(index + 1)}`}
          onClick={() => {
            const message = inlineEdit.removeItem(nodeId, list, index);
            setError(message);
            if (message) return;
            store.getState().select(nodeId);
            focusNode(nodeId);
            onRemoved();
          }}
          className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground shadow-md hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </Tooltip>
      {error && (
        <p role="alert" className="absolute top-10 right-1 rounded-md border border-border bg-background px-2 py-1.5 text-xs text-destructive shadow-md">
          {error}
        </p>
      )}
    </div>
  );
}

type Found = NonNullable<ReturnType<typeof findNode>>;

function InsertButtons({ found, box, onAddAt }: { found: Found; box: ElementBox; onAddAt: (target: AddTarget) => void }) {
  const name = blockLabel(found.node.type).block;
  const center = box.left + box.width / 2;
  return (
    <>
      <InsertButton label={`Thêm khối trước “${name}”`} top={box.top} left={center} onClick={() => { onAddAt({ parentId: found.parentId, index: found.index }); }} />
      <InsertButton label={`Thêm khối sau “${name}”`} top={box.top + box.height} left={center} onClick={() => { onAddAt({ parentId: found.parentId, index: found.index + 1 }); }} />
    </>
  );
}

function InsertButton({ label, top, left, onClick }: { label: string; top: number; left: number; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Thêm khối vào đây"
      data-library-toggle=""
      onClick={onClick}
      style={{ top, left }}
      className="pointer-events-auto absolute inline-flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-background hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Plus aria-hidden="true" className="size-4" />
    </button>
  );
}

/** Thanh nổi của khối đang chọn: bám mép trên khối, và dính lại đầu khung nhìn khi khối cao hơn màn hình. */
function SelectionBar({
  store,
  nodeId,
  box,
  editable,
  inlineEdit,
  media,
  onOpenSettings,
}: {
  store: EditorStore;
  nodeId: string;
  box: ElementBox;
  editable: boolean;
  inlineEdit: InlineEdit;
  media: MediaTools;
  onOpenSettings: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const tree = useStore(store, (s) => s.tree);
  const found = tree ? findNode(tree, nodeId) : undefined;
  if (!tree || !found) return null;

  const { block, variant } = blockLabel(found.node.type, found.node.variant);
  const { type, variant: variantKey } = found.node;
  const used = usedProps(type, variantKey);
  const pageKind = store.getState().pageKind;
  const images = propFields(type).filter(
    (f) => f.control === 'media-picker' && (used?.has(f.name) ?? true) && isPropEditable(type, f.name, pageKind),
  );
  const lists = editableLists(store, type, variantKey);
  const up = siblingMove(tree, nodeId, 'up');
  const down = siblingMove(tree, nodeId, 'down');
  const run = (op: unknown) => {
    const result = store.getState().dispatch(op);
    setError(result.ok ? null : result.message);
  };

  // Khối sát đỉnh trang không còn chỗ phía trên ⇒ thanh nằm trong khối.
  const space = box.top >= BAR_SPACE ? BAR_SPACE : 0;
  const alignEnd = box.left > box.surfaceWidth / 2;

  return (
    <div
      className={cn('absolute flex items-start', alignEnd && 'justify-end')}
      style={{ top: box.top - space, left: box.left, width: box.width, height: box.height + space }}
    >
      <div
        role="toolbar"
        aria-label={`Khối ${block}`}
        className="pointer-events-auto sticky top-2 m-1 w-max shrink-0 rounded-lg border border-border bg-background text-foreground shadow-lg"
      >
        <div className="flex items-center gap-0.5 p-0.5">
          {editable && <DragHandle nodeId={nodeId} />}
          <span className={cn('max-w-44 truncate pr-2 text-xs font-semibold', !editable && 'pl-2')} title={`${block} — ${variant}`}>
            {block}
          </span>
          {editable && (
            <div role="group" aria-label="Thao tác với khối" className="flex items-center gap-0.5 border-l border-border pl-0.5">
              {found.parentId !== ROOT_ID && (
                <BarButton label="Chọn khối ngoài" onClick={() => { store.getState().select(found.parentId); }}>
                  <CornerLeftUp aria-hidden="true" />
                </BarButton>
              )}
              <BarButton label="Lên" disabled={!up} onClick={() => { if (up) run({ type: 'move', nodeId, ...up }); }}>
                <ArrowUp aria-hidden="true" />
              </BarButton>
              <BarButton label="Xuống" disabled={!down} onClick={() => { if (down) run({ type: 'move', nodeId, ...down }); }}>
                <ArrowDown aria-hidden="true" />
              </BarButton>
              <BarButton label="Xoá khối" className="hover:text-destructive" onClick={() => { run({ type: 'remove', nodeId }); }}>
                <Trash2 aria-hidden="true" />
              </BarButton>
            </div>
          )}
          {lists.map((field) => {
            const items = found.node.props?.[field.name];
            const full = field.maxItems !== undefined && Array.isArray(items) && items.length >= field.maxItems;
            return (
              <button
                key={field.name}
                type="button"
                disabled={full}
                title={full ? `Tối đa ${String(field.maxItems)} ${itemName(field)}` : undefined}
                onClick={() => {
                  const added = inlineEdit.addItem(nodeId, field.name, newListItem(type));
                  setError(typeof added === 'string' ? added : null);
                  if (typeof added === 'string') return;
                  revealItem(nodeId, `${field.name}.${String(added)}`);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold whitespace-nowrap hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:opacity-40"
              >
                <Plus aria-hidden="true" className="size-4" />
                Thêm {itemName(field)}
              </button>
            );
          })}
          {images.map((field) => (
            <ImageButton
              key={field.name}
              store={store}
              inlineEdit={inlineEdit}
              media={media}
              target={{ nodeId, spot: field.name, path: [field.name], field }}
            />
          ))}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Settings2 aria-hidden="true" className="size-4" />
            Cài đặt
          </button>
        </div>
        {error && (
          <p role="alert" className="max-w-80 border-t border-border px-2 py-1.5 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** Chỗ DUY NHẤT kéo được khối (P6): kéo trên thân khối là để bôi đen chữ. Bàn phím dùng Lên/Xuống. */
function DragHandle({ nodeId }: { nodeId: string }) {
  const source: DragSource = { kind: 'node', nodeId };
  const { setNodeRef, listeners } = useDraggable({ id: `node:${nodeId}`, data: source });
  return (
    <span
      ref={setNodeRef}
      {...listeners}
      data-drag-handle=""
      title="Kéo để di chuyển khối"
      className="inline-flex h-8 w-6 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </span>
  );
}

function BarButton({
  label,
  disabled = false,
  className,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          'inline-flex size-8 items-center justify-center rounded-md hover:bg-muted disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
          className,
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}
