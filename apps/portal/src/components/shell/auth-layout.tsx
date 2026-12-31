import type { ReactNode } from 'react';
import { Card } from '@vsite/ui';

/** Khung các màn trước đăng nhập (đăng nhập, đăng ký): một tấm ở giữa, tên sản phẩm phía trên. */
export function AuthLayout({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-12 sm:py-20">
      <p className="text-2xl font-bold text-primary">vsite</p>
      <Card className="mt-8 w-full max-w-md p-6 sm:p-8">
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
        {children}
      </Card>
      {footer && <div className="mt-6 text-sm text-muted-foreground">{footer}</div>}
    </main>
  );
}
