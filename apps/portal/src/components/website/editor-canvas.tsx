import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useStore } from 'zustand';
import { Button, cn } from '@vsite/ui';
import { opRules, type ServiceBindingData } from '@vsite/builder-components';
import { RenderContextProvider, RenderTree, SiteLayout, type DecorateNode, type PageRoot } from '@vsite/builder-renderer';
import { PageKind, ROOT_ID, type EditorStore, type TreeEnvelope, type TreeNode } from '@vsite/builder-core';
import { themeStyle } from '@vsite/theme-engine';
import type { SiteChrome } from '../../hooks/use-site-chrome';
import type { AddTarget } from '../../lib/add-target';
import { blockLabel } from '../../lib/block-label';
import type { InlineEdit } from '../../lib/inline-edit/inline-edit';
import { CanvasOverlay } from './canvas-overlay';
import { DropSlotZone, useDraggedNodeId, useIsDragging } from './editor-dnd';
import type { CanvasSize } from './editor-topbar';
import type { MediaTools } from './inline-editors';

interface NodePosition {
  parentId: string;
  /** Vị trí trong danh sách con của cha. */
  index: number;
  isContainer: boolean;
  childCount: number;
}

const containerTypes = new Set(
  Object.entries(opRules as unknown as Record<string, { acceptsChildren: boolean }>)
    .filter(([, rule]) => rule.acceptsChildren)
    .map(([type]) => type),
);

/** Một lần duyệt cây → vị trí của mọi node (tránh `findNode` O(n) cho từng node lúc render). */
function indexPositions(tree: TreeEnvelope): Map<string, NodePosition> {
  const positions = new Map<string, NodePosition>();
  const visit = (children: readonly TreeNode[], parentId: string) => {
    children.forEach((node, index) => {
      positions.set(node.id, {
        parentId,
        index,
        isContainer: containerTypes.has(node.type),
        childCount: node.children?.length ?? 0,
      });
      if (node.children) visit(node.children, node.id);
    });
  };
  visit(tree.children, ROOT_ID);
  return positions;
}

export interface EditorCanvasProps {
  store: EditorStore;
  inlineEdit: InlineEdit;
  /** Shop, ảnh đã tra và chỗ báo ảnh vừa chọn — cho cả trang lẫn ô chọn ảnh ngay trên trang. */
  media: MediaTools;
  /** Dữ liệu dịch vụ bind (Owner: gồm Draft) — khối dịch vụ tự resolve; rỗng thì hiện khung gợi ý. */
  bindingData?: ServiceBindingData;
  /** Node mà BE báo lỗi (422) — viền đỏ. */
  invalidNodeIds?: ReadonlySet<string>;
  /** Header/footer thật của website, chỉ để xem (Q2). `null` (đang tải / lỗi) ⇒ chỉ có nội dung trang. */
  chrome: SiteChrome | null;
  size: CanvasSize;
  onOpenSettings: () => void;
  onAddAt: (target: AddTarget) => void;
}

/**
 * Canvas = `builder-renderer` thật + `decorateNode` bọc mỗi node bằng một khung chọn được. Theme đang sửa
 * (`themeDraft`) áp qua biến CSS ở khung ngoài nên đổi là thấy ngay (Flow 6). Chưa nạp theme → mặc định.
 */
export function EditorCanvas({
  store,
  inlineEdit,
  media,
  bindingData,
  invalidNodeIds,
  chrome,
  size,
  onOpenSettings,
  onAddAt,
}: EditorCanvasProps) {
  const tree = useStore(store, (s) => s.tree);
  const selectedId = useStore(store, (s) => s.selectedId);
  const themeDraft = useStore(store, (s) => s.themeDraft);
  const pageKind = useStore(store, (s) => s.pageKind);
  const chromeShown = useStableChrome(chrome, inlineEdit);
  const dragging = useIsDragging();
  const draggedId = useDraggedNodeId();

  const positions = useMemo(() => (tree ? indexPositions(tree) : new Map<string, NodePosition>()), [tree]);
  const structureEditable = pageKind !== PageKind.System;

  const decorateNode = useCallback<DecorateNode>(
    (node, rendered) => {
      const position = positions.get(node.id);
      if (!position) return rendered;
      return (
        <CanvasNode
          store={store}
          inlineEdit={inlineEdit}
          nodeId={node.id}
          nodeType={node.type}
          position={position}
          selected={node.id === selectedId}
          invalid={invalidNodeIds?.has(node.id) ?? false}
          dragged={node.id === draggedId}
          showSlots={structureEditable && dragging}
        >
          {rendered}
        </CanvasNode>
      );
    },
    [positions, selectedId, store, inlineEdit, structureEditable, dragging, draggedId, invalidNodeIds],
  );

  if (!tree) return null;

  const content = (
    <>
      {tree.children.length === 0 ? (
        <EmptyPage
          onAdd={
            structureEditable
              ? () => {
                  onAddAt({ parentId: ROOT_ID, index: 0 });
                }
              : undefined
          }
        />
      ) : (
        <RenderContextProvider value={{ mediaMap: media.mediaMap, bindingData, editing: true, inlineEdit: true }}>
          <RenderTree tree={tree as unknown as PageRoot} decorateNode={decorateNode} />
        </RenderContextProvider>
      )}
      {structureEditable && dragging && (
        <DropSlotZone store={store} slot={{ parentId: ROOT_ID, index: tree.children.length }} />
      )}
    </>
  );

  return (
    <CanvasSurface store={store} inlineEdit={inlineEdit} media={media} size={size} onOpenSettings={onOpenSettings} onAddAt={onAddAt}>
      <div data-testid="editor-canvas" style={themeStyle(themeDraft)} className="isolate min-h-full">
        {chromeShown ? <SiteLayout {...chromeShown}>{content}</SiteLayout> : content}
      </div>
    </CanvasSurface>
  );
}

/**
 * Khung website có thể tải xong SAU khi người dùng đã bắt đầu sửa; từ không có sang có khung là React dựng lại cả trang, ô
 * đang gõ mất. Vì vậy đợi sửa xong mới thay.
 */
function useStableChrome(chrome: SiteChrome | null, inlineEdit: InlineEdit): SiteChrome | null {
  const editing = useStore(inlineEdit.state, (s) => s.typing || s.open !== null);
  const [shown, setShown] = useState(chrome);
  if (!editing && shown !== chrome) setShown(chrome);
  return shown;
}

type ChromePart = 'header' | 'footer';

/** Phần khung website (ngoài cây khối) mà cú bấm rơi vào. */
function chromePartOf(target: EventTarget): ChromePart | null {
  if (!(target instanceof Element) || target.closest('[data-node-id]')) return null;
  if (target.closest('header')) return 'header';
  return target.closest('footer') ? 'footer' : null;
}

/**
 * Vùng cuộn + lớp công cụ. Giữ `hoveredId` ở đây chứ không ở `EditorCanvas`: rê chuột chỉ vẽ lại lớp công cụ,
 * `children` (cả trang) giữ nguyên phần tử nên React bỏ qua.
 */
function CanvasSurface({
  store,
  inlineEdit,
  media,
  size,
  onOpenSettings,
  onAddAt,
  children,
}: PropsWithChildren<Pick<EditorCanvasProps, 'store' | 'inlineEdit' | 'media' | 'size' | 'onOpenSettings' | 'onAddAt'>>) {
  const surface = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  /** Mục trong danh sách đang rê (`items.2`), thuộc khối `hoveredId`. */
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [chromeHint, setChromeHint] = useState<ChromePart | null>(null);

  /** Nơi nhấn chuột xuống. Bôi đen chữ rồi nhả ngoài mép ô thì trình duyệt vẫn bắn `click` ở tổ tiên chung — không phải bấm ra ngoài. */
  const pressedInEditor = useRef(false);

  const onMouseOver = (e: MouseEvent) => {
    if (!(e.target instanceof Element)) return;
    // Rê từ khối sang nút + nằm ở mép khối: giữ khối đang rê, không thì nút biến mất trước khi kịp bấm.
    if (e.target.closest('[data-testid="canvas-overlay"]')) return;
    setHoveredId(e.target.closest('[data-node-id]')?.getAttribute('data-node-id') ?? null);
    setHoveredItem(e.target.closest('[data-vs-item]')?.getAttribute('data-vs-item') ?? null);
  };

  const onClickCapture = (e: MouseEvent) => {
    const part = chromePartOf(e.target);
    setChromeHint(part);
    if (!part) return;
    // Link và menu của khung chỉ để xem: không điều hướng, không bung menu.
    e.preventDefault();
    e.stopPropagation();
    inlineEdit.commit();
    store.getState().select(null);
  };

  return (
    <div
      className="min-w-0 flex-1 overflow-auto bg-canvas"
      onPointerDownCapture={(e) => {
        pressedInEditor.current = inlineEdit.owns(e.target);
      }}
      onClickCapture={(e) => {
        if (!pressedInEditor.current || inlineEdit.owns(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={() => {
        inlineEdit.commit();
        store.getState().select(null);
      }}
      onMouseLeave={() => {
        setHoveredId(null);
        setHoveredItem(null);
      }}
    >
      {size === 'phone' && (
        <p className="px-4 pt-3 text-center text-xs text-muted-foreground">
          Khổ điện thoại gần đúng: menu và vài khối vẫn theo cỡ cửa sổ. Muốn chắc chắn, mở site trên điện thoại sau khi xuất bản.
        </p>
      )}
      <div
        ref={surface}
        data-testid="canvas-surface"
        data-canvas-surface=""
        data-size={size}
        onMouseOver={onMouseOver}
        className={cn(
          'relative bg-background',
          size === 'phone' ? 'mx-auto my-4 min-h-[calc(100%-5rem)] w-[390px] shadow-lg ring-1 ring-border' : 'min-h-full',
        )}
      >
        <div onClickCapture={onClickCapture}>{children}</div>
        {chromeHint && <ChromeHint shopId={media.shopId} part={chromeHint} />}
        <CanvasOverlay
          store={store}
          surface={surface}
          hoveredId={hoveredId}
          hoveredItem={hoveredItem}
          onItemRemoved={() => {
            setHoveredItem(null);
          }}
          inlineEdit={inlineEdit}
          media={media}
          onOpenSettings={onOpenSettings}
          onAddAt={onAddAt}
        />
      </div>
    </div>
  );
}

const HINT_LINK = 'font-semibold text-primary underline underline-offset-2';

/** Header/footer không sửa ở đây — chỉ đường tới màn sửa được (Q2). */
function ChromeHint({ shopId, part }: { shopId: string; part: ChromePart }) {
  return (
    <div
      role="status"
      className={cn(
        'absolute right-3 z-30 max-w-xs rounded-lg border border-border bg-background p-3 text-sm text-foreground shadow-lg',
        part === 'header' ? 'top-3' : 'bottom-3',
      )}
    >
      <p>Phần này dùng chung cho mọi trang nên không sửa ở đây.</p>
      <p className="mt-1.5 flex gap-4">
        {part === 'header' && (
          <Link to="/shops/$shopId/website/menu" params={{ shopId }} className={HINT_LINK}>
            Sửa menu
          </Link>
        )}
        <Link to="/shops/$shopId" params={{ shopId }} className={HINT_LINK}>
          Sửa tên, logo shop
        </Link>
      </p>
    </div>
  );
}

function EmptyPage({ onAdd }: { onAdd: (() => void) | undefined }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center font-sans">
      <p style={{ color: 'var(--vs-color-text-muted, #64748b)' }}>Trang trống, chưa có khối nào.</p>
      {onAdd && (
        <Button
          type="button"
          data-library-toggle=""
          onClick={(e) => {
            e.stopPropagation();
            onAdd();
          }}
        >
          <Plus aria-hidden="true" />
          Thêm khối đầu tiên
        </Button>
      )}
    </div>
  );
}

/**
 * Viền khối vẽ bằng `::after` phủ lên trên, không bằng `outline`: khối tự tạo lớp riêng (`isolate`) nên nền của nó che mất
 * outline của khung bọc.
 */
const FRAME = 'relative after:pointer-events-none after:absolute after:inset-0 after:z-10 after:border-primary';

function CanvasNode({
  store,
  inlineEdit,
  nodeId,
  nodeType,
  position,
  selected,
  invalid,
  dragged,
  showSlots,
  children,
}: PropsWithChildren<{
  store: EditorStore;
  inlineEdit: InlineEdit;
  nodeId: string;
  nodeType: string;
  position: NodePosition;
  selected: boolean;
  invalid: boolean;
  dragged: boolean;
  showSlots: boolean;
}>) {
  const select = () => {
    store.getState().select(nodeId);
  };

  // Khối chứa: thêm vùng thả "cuối danh sách con" NGAY TRONG khối (renderer không biết gì về editor, nên chèn qua
  // children của phần tử đã render). Khối rỗng cũng nhờ đó có chỗ để thả vào.
  let content: ReactNode = children;
  if (showSlots && position.isContainer && isValidElement(children)) {
    const element = children as ReactElement<PropsWithChildren>;
    content = cloneElement(
      element,
      undefined,
      ...Children.toArray(element.props.children),
      <DropSlotZone key="__end" store={store} slot={{ parentId: nodeId, index: position.childCount }} />,
    );
  }

  return (
    <>
      {showSlots && <DropSlotZone store={store} slot={{ parentId: position.parentId, index: position.index }} />}
      <div
        data-node-id={nodeId}
        data-selected={selected ? 'true' : undefined}
        data-invalid={invalid ? 'true' : undefined}
        aria-label={`Khối ${blockLabel(nodeType).block}`}
        tabIndex={0}
        // Lưới an toàn (WEBSITE-007 #2): component trả `null` cả trong editor ⇒ khung `:empty` vẫn cao 48px, viền đứt,
        // nên vẫn click chọn/xoá được. Khối rỗng thường đã tự vẽ khung gợi ý (`EmptyBlockHint`) nên không chạm tới đây.
        className={cn(
          'cursor-pointer empty:min-h-12 empty:border empty:border-dashed empty:border-border focus-visible:outline-none',
          FRAME,
          selected ? 'after:border-2' : 'hover:after:border focus-visible:after:border-2',
          invalid && 'after:border-2 after:border-destructive',
          dragged && 'opacity-40',
        )}
        onClick={(e: MouseEvent) => {
          // Link/nút bên trong khối chỉ để xem — không được điều hướng khi đang soạn.
          e.preventDefault();
          e.stopPropagation();
          select();
          // Một cú bấm vừa chọn khối vừa mở chỗ sửa (chữ, icon, ảnh, nút) dưới con trỏ.
          if (e.target instanceof Element) inlineEdit.activate(e.target, { x: e.clientX, y: e.clientY });
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            select();
          }
        }}
      >
        {content}
      </div>
    </>
  );
}
