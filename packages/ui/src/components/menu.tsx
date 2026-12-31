import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { cn } from '../lib/cn';
import { FLOATING_PANEL } from '../lib/floating';

export interface MenuProps {
  trigger: ReactElement;
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
  /** Rộng bằng nút mở menu (ô chọn). */
  matchTriggerWidth?: boolean;
  className?: string;
}

/** Menu thả: mũi tên lên/xuống để chọn, Enter để bấm, Escape để đóng. */
export function Menu({
  trigger,
  children,
  align = 'start',
  matchTriggerWidth = false,
  className,
}: MenuProps) {
  return (
    // modal=false: modal của DropdownMenu ẩn cả trang khỏi trình đọc màn hình — quá tay với một menu nhỏ.
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            FLOATING_PANEL,
            'max-h-80 min-w-48 overflow-y-auto p-1',
            matchTriggerWidth && 'w-[var(--radix-dropdown-menu-trigger-width)]',
            className,
          )}
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** `asChild` + `<Link>` khi mục là một đường dẫn. */
export function MenuItem({ className, ...props }: ComponentProps<typeof DropdownMenu.Item>) {
  return (
    <DropdownMenu.Item
      className={cn(
        'flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 outline-none',
        'data-[highlighted]:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="my-1 h-px bg-border" />;
}
