import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '../components/shell/page-layout';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';
import { WebsiteOverview } from '../components/website/website-overview';

export const Route = createFileRoute('/_authenticated/shops/$shopId/website/')({
  staticData: { crumbs: ['Website', 'Trang'] },
  component: WebsitePage,
});

function WebsitePage() {
  const { shopId } = Route.useParams();

  return (
    <PageLayout title="Website">
      <OwnerOnlyGate shopId={shopId}>
        <WebsiteOverview shopId={shopId} />
      </OwnerOnlyGate>
    </PageLayout>
  );
}
