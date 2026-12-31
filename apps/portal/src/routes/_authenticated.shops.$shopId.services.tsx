import { createFileRoute } from '@tanstack/react-router';
import { ServicesScreen } from '../components/services/services-screen';
import { PageLayout } from '../components/shell/page-layout';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';

export const Route = createFileRoute('/_authenticated/shops/$shopId/services')({
  staticData: { crumbs: ['Dịch vụ'] },
  component: ServicesPage,
});

function ServicesPage() {
  const { shopId } = Route.useParams();

  return (
    <PageLayout title="Dịch vụ">
      {/* Gate ngoài cùng: non-Owner không mount màn → không có request catalog nào (403 CATALOG_OWNER_REQUIRED). */}
      <OwnerOnlyGate shopId={shopId}>
        <ServicesScreen shopId={shopId} />
      </OwnerOnlyGate>
    </PageLayout>
  );
}
