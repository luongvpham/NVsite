import type { ReactNode } from 'react';
import { cn } from '@vsite/ui';

const WIDTH = { form: 'max-w-2xl', list: 'max-w-4xl', wide: 'max-w-6xl' } as const;

/** Thân một màn quản trị: tiêu đề, nút chính, nội dung. `form` cho màn một cột ô nhập, `list` cho danh sách đứng một mình, `wide` cho màn trong shop. */
export function PageLayout({
  title,
  description,
  actions,
  width = 'wide',
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  width?: keyof typeof WIDTH;
  children: ReactNode;
}) {
  return (
    <main className={cn('mx-auto w-full px-4 py-6 sm:px-8 sm:py-8', WIDTH[width])}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}
