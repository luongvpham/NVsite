import { useLayoutEffect, useState, type ReactNode, type RefObject } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ArrowDown, ArrowUp, CornerLeftUp, GripVertical, Plus, Settings2, Trash2 } from 'lucide-react';
import { useStore } from 'zustand';
import { Tooltip, cn } from '@vsite/ui';
import { PageKind, ROOT_ID, findNode, type EditorStore } from '@vsite/builder-core';
import type { AddTarget } from '../../lib/add-target';
import { blockLabel } from '../../lib/block-label';
import type { DragSource } from '../../lib/drop-operation';
import { siblingMove } from '../../lib/sibling-move';
import { useIsDragging } from './editor-dnd';

/** Khoảng chừa phía trên khối cho thanh nổi. */
const BAR_SPACE = 44;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
  surfaceWidth: number;
}

/** Vị trí một khối so với `surface`, đo lại khi cây đổi hoặc khi bất cứ thứ gì trong trang đổi cỡ (ảnh tải xong, đổi phông…). */
function useNodeBox(surface: RefObject<HTMLElement | null>, nodeId: string | null, tree: unknown): Box | null {
  const [box, setBox] = useState<Box | null>(null);

  useLayoutEffect(() => {
    const root = surface.current;
    const el = nodeId ? root?.querySelector(`[data-node-id="${CSS.escape(nodeId)}"]`) : null;
    if (!root || !el) {
      setBox(null);
      return;
    }
    const measure = () => {
      const a = el.getBoundingClientRect();
      const b = root.getBoundingClientRect();
      setBox({ top: a.top - b.top, left: a.left - b.left, width: a.width, height: a.height, surfaceWidth: b.width });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [surface, nodeId, tree]);

  return box;
}

export interface CanvasOverlayProps {
  store: EditorStore;
  surface: RefObject<HTMLElement | null>;
  hoveredId: string | null;
  onOpenSettings: () => void;
  onAddAt: (target: AddTarget) => void;
}

/**
 * Lớp công cụ phủ lên trang đang dựng: thanh nổi của khối đang chọn, tên khối khi rê chuột, dấu + ở mép khối. Nằm NGOÀI cây
 * render nên không thừa hưởng phông/màu của shop. Viền khối không ở đây mà ở `::after` của khung khối (`editor-canvas.tsx`).
 */
export function CanvasOverlay({ store, surface, hoveredId, onOpenSettings, onAddAt }: CanvasOverlayProps) {
  const tree = useStore(store, (s) => s.tree);
  const selectedId = useStore(store, (s) => s.selectedId);
  const editable = useStore(store, (s) => s.pageKind) !== PageKind.System;
  const dragging = useIsDragging();
  const hovered = hoveredId === selectedId ? null : hoveredId;

  const selectedBox = useNodeBox(surface, selectedId, tree);
  const hoveredBox = useNodeBox(surface, hovered, tree);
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
      {selected && selectedBox && (
        <>
          {editable && <InsertButtons found={selected} box={selectedBox} onAddAt={onAddAt} />}
          <SelectionBar
            key={selected.node.id}
            store={store}
            nodeId={selected.node.id}
            box={selectedBox}
            editable={editable}
            onOpenSettings={onOpenSettings}
          />
        </>
      )}
    </div>
  );
}

type Found = NonNullable<ReturnType<typeof findNode>>;

function InsertButtons({ found, box, onAddAt }: { found: Found; box: Box; onAddAt: (target: AddTarget) => void }) {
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
  onOpenSettings,
}: {
  store: EditorStore;
  nodeId: string;
  box: Box;
  editable: boolean;
  onOpenSettings: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const tree = useStore(store, (s) => s.tree);
  const found = tree ? findNode(tree, nodeId) : undefined;
  if (!tree || !found) return null;

  const { block, variant } = blockLabel(found.node.type, found.node.variant);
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
