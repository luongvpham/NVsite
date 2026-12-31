import { useState, type ReactElement, type ReactNode } from 'react';
import { HoverCard as RadixHoverCard } from 'radix-ui';
import { cn } from '../lib/cn';
import { FLOATING_PANEL } from '../lib/floating';

export interface HoverCardProps {
  trigger: ReactElement;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  /** Không mở (và đóng nếu đang mở), vd. trong lúc kéo-thả. */
  disabled?: boolean;
}

/** Thẻ xem trước khi rê chuột hoặc Tab tới `trigger`. Chỉ để xem — đừng đặt nút bấm bên trong. */
export function HoverCard({ trigger, children, side = 'right', className, disabled = false }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <RadixHoverCard.Root open={open && !disabled} onOpenChange={setOpen} openDelay={150} closeDelay={80}>
      <RadixHoverCard.Trigger asChild>{trigger}</RadixHoverCard.Trigger>
      <RadixHoverCard.Portal>
        <RadixHoverCard.Content
          side={side}
          align="start"
          sideOffset={12}
          collisionPadding={12}
          className={cn(FLOATING_PANEL, 'overflow-hidden', className)}
        >
          {children}
        </RadixHoverCard.Content>
      </RadixHoverCard.Portal>
    </RadixHoverCard.Root>
  );
}
