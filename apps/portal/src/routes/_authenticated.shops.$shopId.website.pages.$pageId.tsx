import { createFileRoute } from '@tanstack/react-router';
import { EditorShell } from '../components/website/editor-shell';
import { EditorNotice } from '../components/website/editor-topbar';
import { OwnerOnlyGate } from '../components/website/owner-only-gate';

export const Route = createFileRoute('/_authenticated/shops/$shopId/website/pages/$pageId')({
  staticData: { fullscreen: true },
  component: EditorPage,
});

function EditorPage() {
  const { shopId, pageId } = Route.useParams();
  // Gate ngoài cùng: non-Owner không mount EditorShell → không có request draft nào.
  return (
    <OwnerOnlyGate shopId={shopId} frame={(notice) => <EditorNotice shopId={shopId}>{notice}</EditorNotice>}>
      <EditorShell shopId={shopId} pageId={pageId} />
    </OwnerOnlyGate>
  );
}
