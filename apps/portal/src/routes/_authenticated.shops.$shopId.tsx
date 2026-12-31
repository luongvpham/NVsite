import { Fragment } from 'react';
import { createFileRoute, Outlet } from '@tanstack/react-router';

/**
 * Layout cho mọi màn trong một shop (`/shops/$shopId/…`): màn sửa shop là route index, Website là con.
 * `key`: ô chuyển shop đi thẳng từ shop này sang shop kia trên CÙNG route — không dựng lại thì form và state cục bộ còn dữ liệu
 * của shop trước, bấm Lưu là ghi nhầm shop.
 */
function ShopLayout() {
  const { shopId } = Route.useParams();
  return (
    <Fragment key={shopId}>
      <Outlet />
    </Fragment>
  );
}

export const Route = createFileRoute('/_authenticated/shops/$shopId')({
  component: ShopLayout,
});
