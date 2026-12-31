import { createFileRoute } from '@tanstack/react-router';
import { NavigationEditor } from '../components/website/navigation-editor';
import { PageLayout } from '../components/shell/page-layout';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';

export const Route = createFileRoute('/_authenticated/shops/$shopId/website/menu')({
  staticData: { crumbs: ['Website', 'Menu'] },
  component: MenuPage,
});

function MenuPage() {
  const { shopId } = Route.useParams();

  return (
    <PageLayout title="Menu website">
      {/* Gate ngoài cùng: non-Owner không mount editor → không có request menu nào. */}
      <OwnerOnlyGate shopId={shopId}>
        <NavigationEditor shopId={shopId} />
      </OwnerOnlyGate>
    </PageLayout>
  );
}
