import { useNavigate } from '@tanstack/react-router';
import { CircleUserRound, LogOut } from 'lucide-react';
import { logout, waitForPendingRefresh } from '@vsite/api-sdk';
import { Button, Popover } from '@vsite/ui';
import { useSessionStore } from '../../stores/session-store';
import { JobsDashboardButton } from '../jobs-dashboard-button';

/**
 * Menu tài khoản. Là popover chứa nút thường, không phải menu thả: "Job nền" cần khung còn mở để báo lỗi hoặc đưa link khi
 * trình duyệt chặn tab mới — menu thả đóng ngay khi bấm một mục.
 */
export function AccountMenu() {
  const navigate = useNavigate();
  const clearSession = useSessionStore((state) => state.clearSession);

  return (
    <Popover
      align="end"
      label="Tài khoản"
      className="flex w-56 flex-col gap-1 p-1.5"
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Tài khoản"
          className="size-10 rounded-full [&_svg]:size-6"
        >
          <CircleUserRound aria-hidden="true" />
        </Button>
      }
    >
      <JobsDashboardButton />
      <Button
        type="button"
        variant="ghost"
        className="justify-start"
        onClick={() => {
          // Thoát phía FE NGAY — không chờ mạng, nên server treo cũng không kẹt nút (I3).
          clearSession();
          void navigate({ to: '/login' });
          // Rồi thu hồi refresh token + xoá cookie ở BE (#101), SAU khi refresh đang bay (nếu có) xong
          // (I1). Lỗi mạng/500 chỉ để cookie sống tới hết hạn — chấp nhận, FE đã thoát.
          void waitForPendingRefresh()
            .then(() => logout())
            .catch(() => undefined);
        }}
      >
        <LogOut aria-hidden="true" />
        Đăng xuất
      </Button>
    </Popover>
  );
}
