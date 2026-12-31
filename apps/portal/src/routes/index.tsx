import { createFileRoute, redirect } from '@tanstack/react-router';

/** Gốc domain không có màn riêng: vào thẳng danh sách shop (chưa đăng nhập thì guard ở đó đưa về `/login`). */
export const Route = createFileRoute('/')({
  beforeLoad: () => {
    // TanStack Router quy ước throw redirect() để huỷ load route — không phải Error thật.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    throw redirect({ to: '/shops', replace: true });
  },
});
