import { createFileRoute, Link } from '@tanstack/react-router';
import { ServicesScreen } from '../components/services/services-screen';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';

export const Route = createFileRoute('/_authenticated/shops/$shopId/services')({
  component: ServicesPage,
});

function ServicesPage() {
  const { shopId } = Route.useParams();

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Dịch vụ</h1>
        <Link to="/shops/$shopId" params={{ shopId }} className="text-sm text-muted-foreground hover:underline">
          ← Về shop
        </Link>
      </div>
      {/* Gate ngoài cùng: non-Owner không mount màn → không có request catalog nào (403 CATALOG_OWNER_REQUIRED). */}
      <OwnerOnlyGate shopId={shopId}>
        <ServicesScreen shopId={shopId} />
      </OwnerOnlyGate>
    </main>
  );
}
