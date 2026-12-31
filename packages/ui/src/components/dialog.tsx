import { type ReactNode, useRef } from 'react';
import { X } from 'lucide-react';
import { Dialog as RadixDialog } from 'radix-ui';
import { cn } from '../lib/cn';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  /** `false` = bắt buộc chọn một hành động trong dialog: ẩn nút ✕, Escape và bấm nền không đóng. Mặc định `true`. */
  dismissible?: boolean;
}

const CLOSE_BUTTON =
  'inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground';
const OVERLAY = 'fixed inset-0 z-50 bg-black/50';

/**
 * Dialog của ta mở bằng prop `open`, không qua `Dialog.Trigger` của Radix — mà Radix chỉ tự trả focus về Trigger.
 * Nên tự nhớ phần tử đang focus lúc mở rồi trả lại khi đóng.
 */
function useReturnFocus() {
  const openerRef = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      openerRef.current?.focus();
    },
  };
}

/** Modal giữa màn hình (Radix): giữ focus bên trong, đóng thì trả focus về nơi đã mở, nền phía sau không bấm được. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  className,
  dismissible = true,
}: DialogProps) {
  const returnFocus = useReturnFocus();
  const blockWhenLocked = (event: Event) => {
    if (!dismissible) event.preventDefault();
  };

  return (
    <RadixDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay data-slot="dialog-overlay" className={OVERLAY} />
        <RadixDialog.Content
          aria-describedby={undefined}
          onEscapeKeyDown={blockWhenLocked}
          onInteractOutside={blockWhenLocked}
          {...returnFocus}
          className={cn(
            'fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2',
            'overflow-y-auto rounded-xl bg-background p-6 text-foreground shadow-xl outline-none',
            className,
          )}
        >
          <RadixDialog.Title className="mb-4 pr-10 text-lg font-semibold">
            {title}
          </RadixDialog.Title>
          {children}
          {/* Đứng SAU nội dung để focus đầu tiên rơi vào ô nhập, không phải nút đóng. */}
          {dismissible && (
            <RadixDialog.Close
              aria-label="Đóng"
              className={cn(CLOSE_BUTTON, 'absolute right-4 top-4')}
            >
              <X aria-hidden="true" className="size-5" />
            </RadixDialog.Close>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Tên của ngăn cho trình đọc màn hình (không hiện chữ). */
  title: string;
  children: ReactNode;
  className?: string;
}

/** Ngăn kéo trượt từ mép trái, dùng cho menu trên màn hẹp. Hành vi focus/đóng như `Dialog`. */
export function Sheet({ open, onClose, title, children, className }: SheetProps) {
  const returnFocus = useReturnFocus();
  return (
    <RadixDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay data-slot="dialog-overlay" className={OVERLAY} />
        <RadixDialog.Content
          aria-describedby={undefined}
          {...returnFocus}
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto bg-background text-foreground shadow-xl outline-none',
            className,
          )}
        >
          <RadixDialog.Title className="sr-only">{title}</RadixDialog.Title>
          {children}
          <RadixDialog.Close
            aria-label="Đóng menu"
            className={cn(CLOSE_BUTTON, 'absolute right-2 top-2')}
          >
            <X aria-hidden="true" className="size-5" />
          </RadixDialog.Close>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
