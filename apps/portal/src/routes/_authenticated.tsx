import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { AppShell } from '../components/shell/app-shell';
import { ensureSession } from '../stores/session-store';

/**
 * Layout route dùng chung + route guard cho toàn bộ Portal sau đăng nhập
 * (Docs/tasks/SHOP-001/brief.md mục "Việc FE cần làm" #4). `beforeLoad` chạy trước mọi route con
 * mỗi lần điều hướng — chưa đăng nhập thì redirect `/login`, không render children. Store rỗng (F5)
 * thì chờ khôi phục phiên bằng cookie httpOnly trước khi quyết (#101), nên không nháy `/login`.
 */
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    if (!(await ensureSession())) {
      // TanStack Router quy ước throw redirect() để huỷ load route — không phải Error thật.
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: '/login' });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
