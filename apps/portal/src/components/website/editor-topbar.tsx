import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Eye, Monitor, Palette, Plus, Redo2, Smartphone, Undo2 } from 'lucide-react';
import { useStore } from 'zustand';
import { Button, Tooltip, buttonVariants, cn } from '@vsite/ui';
import type { EditorStore } from '@vsite/builder-core';
import type { AutosaveController, AutosaveState } from '../../lib/autosave/autosave-controller';
import { AutosaveStatus } from './autosave-ui';

/** Khổ xem trang trong canvas. */
export type CanvasSize = 'desktop' | 'phone';

const BAR = 'relative z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3';

export function BackToPages({ shopId }: { shopId: string }) {
  return (
    <Tooltip content="Danh sách trang">
      <Link
        to="/shops/$shopId/website"
        params={{ shopId }}
        aria-label="Danh sách trang"
        className={buttonVariants({ variant: 'ghost', size: 'icon' })}
      >
        <ArrowLeft aria-hidden="true" />
      </Link>
    </Tooltip>
  );
}

/** Khung cho mọi trạng thái chưa vào được editor (đang tải, lỗi, không có quyền): luôn có đường quay lại. */
export function EditorNotice({ shopId, children }: { shopId: string; children: ReactNode }) {
  return (
    <div className="flex h-dvh flex-col">
      <div className={BAR}>
        <BackToPages shopId={shopId} />
        <span className="text-sm font-semibold">Soạn trang</span>
      </div>
      <div className="mx-auto w-full max-w-xl space-y-3 p-6">{children}</div>
    </div>
  );
}

interface EditorTopbarProps {
  shopId: string;
  title: string;
  store: EditorStore;
  autosave: AutosaveState;
  controller: AutosaveController;
  size: CanvasSize;
  onSizeChange: (size: CanvasSize) => void;
  themeOpen: boolean;
  themeDirty: boolean;
  onToggleTheme: () => void;
  onPreview: () => void;
  /** Không có ở trang hệ thống (cấu trúc cố định). */
  onAddBlock?: () => void;
  addOpen: boolean;
  /** Nút Xuất bản (F5). */
  children?: ReactNode;
}

/** Thanh duy nhất phía trên canvas. Không xuống dòng: `EDITOR_MIN_WIDTH` bảo đảm đủ chỗ. */
export function EditorTopbar({
  shopId,
  title,
  store,
  autosave,
  controller,
  size,
  onSizeChange,
  themeOpen,
  themeDirty,
  onToggleTheme,
  onPreview,
  onAddBlock,
  addOpen,
  children,
}: EditorTopbarProps) {
  const canUndo = useStore(store.temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(store.temporal, (s) => s.futureStates.length > 0);

  return (
    <div role="toolbar" aria-label="Công cụ soạn trang" className={BAR}>
      <BackToPages shopId={shopId} />
      <h1 className="min-w-0 max-w-48 truncate text-sm font-semibold">{title}</h1>
      <Divider />
      {onAddBlock && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-expanded={addOpen}
          data-library-toggle=""
          onClick={onAddBlock}
        >
          <Plus aria-hidden="true" />
          Thêm khối
        </Button>
      )}
      <IconButton label="Hoàn tác" hint="Hoàn tác (Ctrl+Z)" disabled={!canUndo} onClick={() => { store.getState().undo(); }}>
        <Undo2 aria-hidden="true" />
      </IconButton>
      <IconButton label="Làm lại" hint="Làm lại (Ctrl+Shift+Z)" disabled={!canRedo} onClick={() => { store.getState().redo(); }}>
        <Redo2 aria-hidden="true" />
      </IconButton>

      <div role="group" aria-label="Khổ xem" className="mx-auto flex gap-0.5 rounded-lg bg-muted p-0.5">
        <SizeButton label="Máy tính" pressed={size === 'desktop'} onClick={() => { onSizeChange('desktop'); }}>
          <Monitor aria-hidden="true" />
        </SizeButton>
        <SizeButton label="Điện thoại" pressed={size === 'phone'} onClick={() => { onSizeChange('phone'); }}>
          <Smartphone aria-hidden="true" />
        </SizeButton>
      </div>

      <AutosaveStatus state={autosave} controller={controller} />
      <Divider />
      <Button type="button" size="sm" variant="ghost" aria-pressed={themeOpen} className={themeOpen ? 'bg-accent text-accent-foreground' : ''} onClick={onToggleTheme}>
        <Palette aria-hidden="true" />
        Giao diện
        {themeDirty && <span className="size-1.5 rounded-full bg-destructive" title="Giao diện chưa lưu" />}
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={onPreview}>
        <Eye aria-hidden="true" />
        Xem trước
      </Button>
      <div className="flex items-center">{children}</div>
    </div>
  );
}

function Divider() {
  return <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border" />;
}

function IconButton({
  label,
  hint,
  disabled,
  onClick,
  children,
}: {
  label: string;
  hint: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  // `title` chứ không `Tooltip`: nút đang tắt không phát sự kiện chuột nên Tooltip không hiện, mà lúc tắt mới hay cần đọc.
  return (
    <Button type="button" size="icon" variant="ghost" aria-label={label} title={hint} disabled={disabled} onClick={onClick}>
      {children}
    </Button>
  );
}

function SizeButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          'inline-flex h-8 w-10 items-center justify-center rounded-md [&_svg]:size-4',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary',
          pressed ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}
