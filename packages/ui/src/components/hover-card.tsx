import type { ReactElement, ReactNode } from 'react';
import { HoverCard as RadixHoverCard } from 'radix-ui';
import { cn } from '../lib/cn';
import { FLOATING_PANEL } from '../lib/floating';

export interface HoverCardProps {
  trigger: ReactElement;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

/** Thẻ xem trước khi rê chuột hoặc Tab tới `trigger`. Chỉ để xem — đừng đặt nút bấm bên trong. */
export function HoverCard({ trigger, children, side = 'right', className }: HoverCardProps) {
  return (
    <RadixHoverCard.Root openDelay={150} closeDelay={80}>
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
