import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBlocker } from '@tanstack/react-router';
import { useStore } from 'zustand';
import { Button } from '@vsite/ui';
import { getErrorCode } from '@vsite/shared';
import { useGetPageDraft, type PageDraftDto } from '@vsite/api-sdk';
import { treeEnvelopeSchema } from '@vsite/builder-components';
import { PageKind, createEditorStore, type EditorStore, type TreeEnvelope } from '@vsite/builder-core';
import { getErrorMessage } from '../../lib/error-messages';
import type { AddTarget } from '../../lib/add-target';
import { InlineEdit } from '../../lib/inline-edit/inline-edit';
import { revealNode } from '../../lib/reveal-node';
import { useMediaMap } from '../../hooks/use-media-map';
import { useAutosave } from '../../hooks/use-autosave';
import { EDITOR_MIN_WIDTH, useOpenedWide } from '../../hooks/use-opened-wide';
import { useOwnerBindingData } from '../../hooks/use-owner-binding-data';
import { useSiteChrome } from '../../hooks/use-site-chrome';
import { useThemeDraft } from '../../hooks/use-theme-draft';
import { ConflictDialog, LeavePrompt, LeaveThemeTabPrompt, ValidationBanner } from './autosave-ui';
import { BlockLibrary } from './block-library';
import { EditorCanvas } from './editor-canvas';
import { EditorDnd } from './editor-dnd';
import { EditorPanel, type PanelTab } from './editor-panel';
import { useEditorPublish } from './editor-publish';
import { EditorNotice, EditorTopbar, type CanvasSize } from './editor-topbar';
import type { MediaTools } from './inline-editors';
import { InspectorPanel } from './inspector-panel';
import { SitePreview } from './site-preview';
import { ThemePanel } from './theme-panel';

interface EditorShellProps {
  shopId: string;
  pageId: string;
}

/** Cửa vào editor: cửa sổ quá hẹp thì báo và KHÔNG tải bản nháp (Q3). */
export function EditorShell({ shopId, pageId }: EditorShellProps) {
  const wide = useOpenedWide();
  if (!wide) {
    return (
      <EditorNotice shopId={shopId}>
        <h1 className="text-lg font-semibold">Mở bằng máy tính để dựng web</h1>
        <p className="text-muted-foreground">
          Màn này cần cửa sổ rộng từ {EDITOR_MIN_WIDTH}px. Trên máy tính, hãy phóng to cửa sổ hoặc giảm mức thu phóng của trình duyệt.
        </p>
      </EditorNotice>
    );
  }
  return <EditorLoader shopId={shopId} pageId={pageId} />;
}

/**
 * Khung editor (Flow 4). Server state ở TanStack Query, cây đang sửa ở store (#20):
 * draft chỉ được nạp vào store MỘT lần khi phiên mở (`EditorSession` mount) — refetch sau đó không đè lên bản đang sửa.
 */
function EditorLoader({ shopId, pageId }: EditorShellProps) {
  const draftQuery = useGetPageDraft(shopId, pageId, {
    query: {
      retry: false,
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      // Bản trong cache chỉ đúng lúc mở phiên (autosave làm nó cũ dần). Bỏ ngay khi rời editor để lần mở sau
      // GET lại — không thì mở lại với cây + version cũ → 409 giả hoặc mất thay đổi đã lưu.
      gcTime: 0,
    },
  });

  const parsed = useMemo(
    () => (draftQuery.data ? treeEnvelopeSchema.safeParse(draftQuery.data.tree) : undefined),
    [draftQuery.data],
  );

  if (draftQuery.isPending) {
    return (
      <EditorNotice shopId={shopId}>
        <p className="text-muted-foreground">Đang tải trang...</p>
      </EditorNotice>
    );
  }

  if (draftQuery.isError) {
    return (
      <EditorNotice shopId={shopId}>
        <p role="alert" className="text-destructive">
          {getErrorMessage(getErrorCode(draftQuery.error))}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => void draftQuery.refetch()}>
          Thử lại
        </Button>
      </EditorNotice>
    );
  }

  if (!parsed?.success) {
    // Không cho sửa: lưu đè một cây ta không đọc được sẽ phá bản nháp của chủ shop.
    return (
      <EditorNotice shopId={shopId}>
        <p role="alert" className="text-destructive">
          Dữ liệu trang không đọc được. Vui lòng liên hệ hỗ trợ.
        </p>
      </EditorNotice>
    );
  }

  return <EditorSession key={pageId} shopId={shopId} pageId={pageId} draft={draftQuery.data} tree={parsed.data} />;
}

function EditorSession({
  shopId,
  pageId,
  draft,
  tree,
}: {
  shopId: string;
  pageId: string;
  draft: PageDraftDto;
  tree: TreeEnvelope;
}) {
  // Nạp một lần lúc mở phiên — "mở bản nháp để sửa", không phải mirror Query → Zustand.
  const [store] = useState<EditorStore>(() => {
    const created = createEditorStore();
    created
      .getState()
      .loadDraft(tree, draft.page.kind === 'System' ? PageKind.System : PageKind.Composable);
    return created;
  });

  const [inlineEdit] = useState(() => new InlineEdit(store));

  const workingTree = useStore(store, (s) => s.tree);
  const { mediaMap, addAsset } = useMediaMap(shopId, workingTree);
  const media = useMemo<MediaTools>(() => ({ shopId, mediaMap, onAssetResolved: addAsset }), [shopId, mediaMap, addAsset]);
  const { bindingData, bindingOptions } = useOwnerBindingData(shopId);
  const { chrome, pages } = useSiteChrome(shopId);
  const pageTitle = pages?.find((p) => p.id === pageId)?.title ?? 'Soạn trang';

  const [previewOpen, setPreviewOpen] = useState(false);
  const [size, setSize] = useState<CanvasSize>('desktop');
  /** Thư viện khối: `null` = đóng; `target: null` = để `resolveAddTarget` chọn chỗ theo khối đang chọn. */
  const [library, setLibrary] = useState<{ target: AddTarget | null } | null>(null);

  const { controller, state: autosave } = useAutosave({
    store,
    shopId,
    pageId,
    initialVersion: draft.version,
  });

  const theme = useThemeDraft(store, shopId);
  /** Bảng bên phải: `null` = đóng (Q1). */
  const [panel, setPanel] = useState<PanelTab | null>(null);
  const [leaveThemeTo, setLeaveThemeTo] = useState<{ panel: PanelTab | null } | null>(null);

  const themeDirty = theme.dirty;
  const requestPanel = useCallback(
    (next: PanelTab | null) => {
      // Rời tab Giao diện khi còn bản chưa lưu → nhắc (Flow 6). Bản sửa vẫn nằm ở canvas, nhưng chưa lên server.
      if (panel === 'theme' && next !== 'theme' && themeDirty) setLeaveThemeTo({ panel: next });
      else setPanel(next);
    },
    [panel, themeDirty],
  );
  const openSettings = useCallback(() => {
    requestPanel('props');
  }, [requestPanel]);

  /** Đưa người dùng tới đúng khối lỗi: chọn, cuộn tới, mở bảng (bảng đóng thì ô đỏ không ai thấy — R8). */
  const goToBlock = useCallback(
    (nodeId: string) => {
      store.getState().select(nodeId);
      openSettings();
      revealNode(nodeId);
    },
    [store, openSettings],
  );

  const closeLibrary = useCallback(() => {
    setLibrary(null);
  }, []);
  const openLibraryAt = useCallback((target: AddTarget) => {
    setLibrary({ target });
  }, []);
  const onBlockAdded = useCallback((nodeId: string) => {
    setLibrary(null);
    revealNode(nodeId);
  }, []);

  // Rời trang khi còn thay đổi chưa lên server: cảnh báo (đóng tab/reload qua beforeunload, điều hướng trong app qua dialog).
  // Theme không đi qua autosave nên tính riêng.
  const hasUnsaved = () => {
    inlineEdit.commit(); // chữ đang gõ dở trên trang cũng là thay đổi chưa lưu
    return controller.hasUnsavedChanges || theme.dirty;
  };
  const blocker = useBlocker({
    shouldBlockFn: hasUnsaved,
    enableBeforeUnload: hasUnsaved,
    withResolver: true,
  });

  const publish = useEditorPublish({
    shopId,
    pageId,
    controller,
    store,
    inlineEdit,
    themeDirty,
    autosaveStatus: autosave.status,
    onSelectBlock: goToBlock,
  });
  // Đang xem trước / đang chuẩn bị xuất bản / dialog xuất bản mở thì phím tắt soạn trang (Delete/Ctrl+Z) không được
  // tác động lên cây phía sau lớp phủ (lúc chuẩn bị: cây vừa chốt để lưu).
  // Thư viện mở cũng vậy: chỗ chèn đã chọn sẽ lệch nếu cây đổi, và Delete sẽ xoá khối đang nằm khuất.
  useEditorShortcuts(store, !previewOpen && !publish.busy && library === null);

  const typing = useStore(inlineEdit.state, (s) => s.typing);
  const nodeErrors = autosave.invalid?.mapped.byNode;
  const invalidNodeIds = useMemo(() => new Set(nodeErrors?.keys()), [nodeErrors]);
  const canAdd = draft.page.kind !== 'System';

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <EditorTopbar
        shopId={shopId}
        title={pageTitle}
        store={store}
        // Chữ đang gõ chưa vào cây nên autosave chưa biết: đừng để nó nói "Đã lưu".
        autosave={typing && autosave.status === 'saved' ? { ...autosave, status: 'unsaved' } : autosave}
        controller={controller}
        size={size}
        onSizeChange={setSize}
        themeOpen={panel === 'theme'}
        themeDirty={themeDirty}
        onToggleTheme={() => { requestPanel(panel === 'theme' ? null : 'theme'); }}
        onPreview={() => { inlineEdit.commit(); setPreviewOpen(true); }}
        onAddBlock={canAdd ? () => { setLibrary((open) => (open ? null : { target: null })); } : undefined}
        addOpen={library !== null}
      >
        {publish.button}
      </EditorTopbar>
      {publish.dialog}
      {previewOpen && (
        <SitePreview shopId={shopId} pageId={pageId} store={store} onClose={() => { setPreviewOpen(false); }} />
      )}
      <ValidationBanner state={autosave} tree={workingTree} onSelectNode={goToBlock} />
      <ConflictDialog state={autosave} controller={controller} />
      {blocker.status === 'blocked' && <LeavePrompt onStay={blocker.reset} onLeave={blocker.proceed} />}
      {leaveThemeTo && (
        <LeaveThemeTabPrompt
          closing={leaveThemeTo.panel === null}
          onStay={() => { setLeaveThemeTo(null); }}
          onLeave={() => { setPanel(leaveThemeTo.panel); setLeaveThemeTo(null); }}
        />
      )}
      <EditorDnd store={store} onAdded={onBlockAdded}>
        <div className="relative flex min-h-0 flex-1">
          {library && (
            <BlockLibrary store={store} target={library.target} onClose={closeLibrary} onAdded={onBlockAdded} />
          )}
          <EditorCanvas
            store={store}
            inlineEdit={inlineEdit}
            media={media}
            bindingData={bindingData}
            invalidNodeIds={invalidNodeIds}
            chrome={chrome}
            size={size}
            onOpenSettings={openSettings}
            onAddAt={openLibraryAt}
          />
          {panel && (
            <EditorPanel tab={panel} themeDirty={themeDirty} onTabChange={requestPanel} onClose={() => { requestPanel(null); }}>
              {panel === 'props' ? (
                <InspectorPanel
                  store={store}
                  media={media}
                  bindingOptions={bindingOptions}
                  nodeErrors={nodeErrors}
                />
              ) : (
                <ThemePanel theme={theme} />
              )}
            </EditorPanel>
          )}
        </div>
      </EditorDnd>
    </div>
  );
}

/** Đang gõ trong ô nhập, hoặc đang ở trong một khung nổi → phím tắt của editor phải nhường (undo chữ, xoá chữ…). */
function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
      target.closest('[role="dialog"]') !== null)
  );
}

/** Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y (undo/redo) và Delete (xoá khối đang chọn) — bỏ qua khi đang gõ trong ô nhập. */
function useEditorShortcuts(store: EditorStore, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;

      if (e.key === 'Delete' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        const { selectedId, pageKind } = store.getState();
        // Trang System có cấu trúc cố định; Engine cũng từ chối, nhưng không cần nuốt phím khi chắc chắn vô ích.
        if (!selectedId || pageKind === PageKind.System) return;
        e.preventDefault();
        store.getState().dispatch({ type: 'remove', nodeId: selectedId });
        return;
      }

      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.getState().undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        store.getState().redo();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [store, enabled]);
}
