import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button, cn } from '@vsite/ui';

export type PanelTab = 'props' | 'theme';

/** Bảng bên phải: đóng mặc định, mở từ "Cài đặt" trên khối hoặc "Giao diện" ở thanh trên (Q1). */
export function EditorPanel({
  tab,
  themeDirty,
  onTabChange,
  onClose,
  children,
}: {
  tab: PanelTab;
  themeDirty: boolean;
  onTabChange: (tab: PanelTab) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label="Thuộc tính khối"
      className="flex w-80 shrink-0 flex-col border-l border-border bg-background"
    >
      <div className="flex h-12 shrink-0 items-center border-b border-border pl-2 pr-2">
        <div role="tablist" aria-label="Bảng bên phải" className="flex h-full flex-1">
          <TabButton selected={tab === 'props'} onClick={() => { onTabChange('props'); }}>
            Thuộc tính
          </TabButton>
          <TabButton selected={tab === 'theme'} onClick={() => { onTabChange('theme'); }}>
            Giao diện{themeDirty ? ' •' : ''}
          </TabButton>
        </div>
        <Button type="button" size="icon" variant="ghost" aria-label="Đóng bảng" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
    </aside>
  );
}

function TabButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        '-mb-px h-full border-b-2 px-3 text-sm',
        'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary',
        selected ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}
