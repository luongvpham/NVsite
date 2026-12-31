import { useRef, type ReactElement, type ReactNode } from 'react';
import { Popover as RadixPopover } from 'radix-ui';
import { cn } from '../lib/cn';
import { FLOATING_PANEL } from '../lib/floating';

export interface PopoverProps {
  /** Phần tử mở popover (phải nhận được `ref` + props, vd. `<Button>`). */
  trigger?: ReactElement;
  /** Thay cho `trigger`: chỉ là chỗ neo, nơi gọi tự mở bằng `open`. */
  anchor?: ReactElement;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  /** Tên của khung cho trình đọc màn hình. */
  label?: string;
  className?: string;
}

/** Khung nổi neo vào một nút. Escape hoặc bấm ra ngoài thì đóng; nằm trong Dialog thì chỉ popover đóng. */
export function Popover({
  trigger,
  anchor,
  children,
  open,
  onOpenChange,
  side = 'bottom',
  align = 'start',
  label,
  className,
}: PopoverProps) {
  const opener = useRef<Element | null>(null);
  return (
    <RadixPopover.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>}
      {anchor && <RadixPopover.Anchor asChild>{anchor}</RadixPopover.Anchor>}
      <RadixPopover.Portal>
        <RadixPopover.Content
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          aria-label={label}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement;
          }}
          onCloseAutoFocus={(event) => {
            // Radix chỉ trả focus về `trigger`. Đóng vì bấm chỗ khác thì focus đã ở chỗ đó, đừng giật lại.
            if (trigger) return;
            event.preventDefault();
            if (document.activeElement === document.body && opener.current instanceof HTMLElement) {
              opener.current.focus({ preventScroll: true });
            }
          }}
          className={cn(FLOATING_PANEL, 'max-h-(--radix-popover-content-available-height) overflow-y-auto p-3', className)}
        >
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
