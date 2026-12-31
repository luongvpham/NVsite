import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useState, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { ImageIcon } from 'lucide-react';
import { useStore } from 'zustand';
import { Popover, cn } from '@vsite/ui';
import { Inspector, RichTextEditor, getAtPath, type MediaRef } from '@vsite/builder-components';
import { findNode, type EditorStore } from '@vsite/builder-core';
import type { MediaAssetDto } from '@vsite/api-sdk';
import { useElementBox } from '../../hooks/use-element-box';
import { placeCaret } from '../../lib/inline-edit/caret';
import { spotSelector, type EditTarget } from '../../lib/inline-edit/edit-target';
import { focusNode } from '../../lib/reveal-node';
import type { InlineEdit, InlineNotice, OpenEditor } from '../../lib/inline-edit/inline-edit';
import { ImagePickerControl } from '../media/image-picker-control';

/** Thứ ô chọn ảnh cần, đi cùng nhau từ `EditorSession`. */
export interface MediaTools {
  shopId: string;
  mediaMap: Record<string, MediaRef>;
  onAssetResolved: (asset: MediaAssetDto) => void;
}

interface InlineEditorProps {
  store: EditorStore;
  inlineEdit: InlineEdit;
  surface: RefObject<HTMLElement | null>;
  media: MediaTools;
}

/** Trình soạn hoặc khung nổi đang mở trên trang, cùng lời nhắn của cú bấm gần nhất. Chữ thường không cần gì ở đây. */
export function InlineEditors(props: InlineEditorProps) {
  const open = useStore(props.inlineEdit.state, (s) => s.open);
  const notice = useStore(props.inlineEdit.state, (s) => s.notice);
  const key = open && `${open.target.nodeId}:${open.target.spot}`;
  return (
    <>
      {open &&
        (open.target.field.control === 'lexical' ? (
          <InlineRichText key={key} {...props} open={open} />
        ) : (
          <InlinePopover key={key} {...props} open={open} />
        ))}
      {notice && <Notice notice={notice} shopId={props.media.shopId} />}
    </>
  );
}

function useTargetValue(store: EditorStore, target: EditTarget): unknown {
  const tree = useStore(store, (s) => s.tree);
  return tree ? getAtPath(findNode(tree, target.nodeId)?.node.props, target.path) : undefined;
}

/** Ô sửa của đúng một prop — chính control của bảng Thuộc tính, nên cắt ảnh theo preset, bộ icon… giống hệt. */
function FieldEditor({ store, inlineEdit, media, target }: Omit<InlineEditorProps, 'surface'> & { target: EditTarget }) {
  const value = useTargetValue(store, target);
  const [error, setError] = useState<string | null>(null);
  const fields = useMemo(() => [{ ...target.field, group: '_' }], [target.field]);
  return (
    <div className="space-y-2">
      <Inspector
        fields={fields}
        values={{ [target.field.name]: value }}
        onChange={(path, next) => {
          setError(inlineEdit.update(target, [...target.path.slice(0, -1), ...path], next));
        }}
        renderMediaPicker={({ field, value: image, onChange }) => (
          <ImagePickerControl {...media} preset={field.preset ?? ''} value={image} onChange={onChange} />
        )}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Phần tử cao hơn mức này (ảnh lớn) thì neo khung vào chỗ bấm, không vào mép phần tử — mép có thể đã ngoài màn hình. */
const TALL = 160;

/** Icon, ảnh, nút: khung nổi cạnh phần tử vừa bấm. */
function InlinePopover({ open, surface, ...rest }: InlineEditorProps & { open: OpenEditor }) {
  const { target, at } = open;
  const tree = useStore(rest.store, (s) => s.tree);
  // Xoá chữ trên nút hay đổi icon làm phần tử cũ biến mất: khung vẫn ở chỗ cũ để sửa tiếp.
  const box = useElementBox(surface, spotSelector(target), tree, { keepLast: true });
  const anchor =
    box && box.height <= TALL
      ? { top: box.top, left: box.left, width: box.width, height: box.height }
      : { top: at.y, left: at.x, width: 1, height: 1 };
  return (
    <Popover
      open
      label={target.field.label}
      className="w-80 font-sans"
      anchor={<div className="absolute" style={anchor} />}
      onOpenChange={(next) => {
        if (!next) rest.inlineEdit.commit();
      }}
    >
      <FieldEditor {...rest} target={target} />
    </Popover>
  );
}

/** Nút đổi ảnh trên thanh của khối: ảnh nền nằm dưới lớp chữ, ảnh trống thì không vẽ gì — cả hai đều không bấm trúng được. */
export function ImageButton({ target, ...rest }: Omit<InlineEditorProps, 'surface'> & { target: EditTarget }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      label={target.field.label}
      className="w-80 font-sans"
      trigger={
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <ImageIcon aria-hidden="true" className="size-4" />
          {target.field.label}
        </button>
      }
    >
      <FieldEditor {...rest} target={target} />
    </Popover>
  );
}

const HOST_SELECTOR = '[data-inline-host]';
/** Khoảng chừa phía trên đoạn chữ cho thanh định dạng. */
const TOOLBAR_SPACE = 48;

/**
 * Chữ có định dạng: ẩn phần tử gốc, đặt trình soạn Lexical vào đúng chỗ của nó trong DOM của trang — phông, màu, bề rộng và
 * chỗ ngắt dòng vì thế giống hệt. Phần tử gốc vẫn của React (chỉ đổi `display`); khung chứa là của ta, đứng TRƯỚC nó để giữ
 * đúng vị trí con đầu.
 */
function InlineRichText({ open, store, inlineEdit, surface }: InlineEditorProps & { open: OpenEditor }) {
  const { target, point } = open;
  const tree = useStore(store, (s) => s.tree);
  const value = useTargetValue(store, target);
  const [spot, setSpot] = useState<{ el: HTMLElement; host: HTMLElement; style: [string, string][] } | null>(null);
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const box = useElementBox(surface, spot ? HOST_SELECTOR : null, tree, { keepLast: true });

  useLayoutEffect(() => {
    const el = surface.current?.querySelector<HTMLElement>(spotSelector(target));
    if (!el) {
      inlineEdit.commit();
      return;
    }
    const host = document.createElement('div');
    host.setAttribute('data-inline-host', '');
    host.style.minWidth = '1rem'; // xoá hết chữ thì vẫn thấy chỗ đang gõ
    el.before(host);
    // Chép kiểu dáng lúc này, trước khi `onReady` ẩn phần tử (effect có thể chạy hai lần).
    setSpot({ el, host, style: Array.from(el.style, (name) => [name, el.style.getPropertyValue(name)]) });
    return () => {
      el.style.removeProperty('display');
      host.remove();
    };
  }, [surface, target, inlineEdit]);

  // Khối bị xoá hoặc vẽ lại từ đầu (đổi kiểu, nạp lại bản nháp) ⇒ chỗ đang soạn không còn trên trang.
  useEffect(() => {
    if (spot && !spot.host.isConnected) inlineEdit.commit();
  }, [spot, tree, inlineEdit]);

  useEffect(() => {
    if (!spot || !toolbar) return;
    const leave = (e: Event) => {
      const inside = e.target instanceof Node && (spot.host.contains(e.target) || toolbar.contains(e.target));
      if (!inside) inlineEdit.commit();
    };
    document.addEventListener('pointerdown', leave, true);
    document.addEventListener('focusin', leave);
    return () => {
      document.removeEventListener('pointerdown', leave, true);
      document.removeEventListener('focusin', leave);
    };
  }, [spot, toolbar, inlineEdit]);

  const onReady = useCallback(
    (root: HTMLElement) => {
      if (!spot) return;
      for (const [name, value] of spot.style) root.style.setProperty(name, value);
      if (spot.el.hasAttribute('data-vs-prose')) root.setAttribute('data-vs-prose', '');
      // Ẩn lúc này chứ không sớm hơn: trình soạn tải lười, trước đó trang vẫn phải hiện chữ cũ.
      spot.el.style.setProperty('display', 'none');
      placeCaret(root, point);
    },
    [spot, point],
  );

  return (
    // Sự kiện React từ hai portal nổi lên đây, không lên canvas. `contents`: không tạo ô nào trong lớp công cụ.
    <div
      className="contents"
      onKeyDown={(e: KeyboardEvent) => {
        // Escape trong ô địa chỉ liên kết là đóng ô đó.
        if (e.key !== 'Escape' || e.nativeEvent.isComposing || e.target instanceof HTMLInputElement) return;
        inlineEdit.commit();
        focusNode(target.nodeId);
      }}
    >
      <div
        className={cn('absolute flex items-start', box && box.left > box.surfaceWidth / 2 && 'justify-end')}
        style={
          box
            ? { top: box.top - TOOLBAR_SPACE, left: box.left, width: box.width, height: box.height + TOOLBAR_SPACE }
            : { visibility: 'hidden' }
        }
      >
        <div className="pointer-events-auto sticky top-2 w-max max-w-md shrink-0 rounded-lg border border-border bg-background text-foreground shadow-lg">
          <div ref={setToolbar} />
          {error && (
            <p role="alert" className="border-t border-border px-2 py-1.5 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
      {spot &&
        toolbar &&
        createPortal(
          <Suspense fallback={null}>
            <RichTextEditor
              value={typeof value === 'string' ? value : ''}
              onChange={(html) => {
                setError(inlineEdit.updateRichText(target, html));
              }}
              profile={target.field.profile ?? 'inline'}
              label={target.field.label}
              maxLength={target.field.maxLength}
              inline={{ contentClassName: spot.el.className, toolbarContainer: toolbar, onReady }}
            />
          </Suspense>,
          spot.host,
        )}
    </div>
  );
}

function Notice({ notice, shopId }: { notice: InlineNotice; shopId: string }) {
  return (
    <div
      role={notice.kind === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto absolute z-30 w-max max-w-72 rounded-lg border border-border bg-background p-3 text-sm text-foreground shadow-lg"
      style={{ top: notice.at.y + 12, left: `min(${String(Math.max(notice.at.x, 0))}px, calc(100% - 19rem))` }}
    >
      {notice.kind === 'error' ? (
        <p className="text-destructive">{notice.message}</p>
      ) : (
        <>
          <p>Tên, giá và ảnh dịch vụ lấy từ màn Dịch vụ.</p>
          <Link
            to="/shops/$shopId/services"
            params={{ shopId }}
            className="mt-1.5 inline-block font-semibold text-primary underline underline-offset-2"
          >
            Sửa dịch vụ
          </Link>
        </>
      )}
    </div>
  );
}
