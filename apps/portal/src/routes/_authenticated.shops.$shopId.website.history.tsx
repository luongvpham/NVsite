import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '../components/shell/page-layout';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';
import { PublicationHistory } from '../components/website/publication-history';

export const Route = createFileRoute('/_authenticated/shops/$shopId/website/history')({
  staticData: { crumbs: ['Website', 'Lịch sử xuất bản'] },
  component: HistoryPage,
});

function HistoryPage() {
  const { shopId } = Route.useParams();

  return (
    <PageLayout title="Lịch sử xuất bản" description="Mỗi lần xuất bản là một bản. Bản cũ vẫn còn và có thể quay về bất cứ lúc nào.">
      {/* Gate ngoài cùng: non-Owner không mount danh sách → không có request publication nào. */}
      <OwnerOnlyGate shopId={shopId}>
        <PublicationHistory shopId={shopId} />
      </OwnerOnlyGate>
    </PageLayout>
  );
}
