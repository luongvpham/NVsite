import type { BindingUsageDto } from '@vsite/api-sdk';

const WHERE_LABEL: Record<BindingUsageDto['where'], string> = {
  Draft: 'bản nháp',
  Published: 'đã xuất bản',
};

/**
 * Cảnh báo trước khi xoá dịch vụ/nhóm (CATALOG-001 F1, R7/R12): khối nào trên trang nào đang dùng nó — cả bản nháp lẫn bản
 * đã xuất bản. Chỉ cảnh báo, KHÔNG chặn xoá; lỗi tải cũng không chặn.
 */
export function UsageWarning({
  isPending,
  isError,
  usages,
  subject,
}: {
  isPending: boolean;
  isError: boolean;
  usages: readonly BindingUsageDto[] | undefined;
  /** "dịch vụ này" / "nhóm này". */
  subject: string;
}) {
  if (isPending) return <p className="text-xs text-muted-foreground">Đang kiểm tra nơi {subject} được dùng...</p>;
  if (isError) return <p className="text-xs text-muted-foreground">Không kiểm tra được nơi {subject} được dùng.</p>;
  if (!usages || usages.length === 0) return null;
  return (
    <div role="status" className="space-y-1 text-sm">
      <p>{`Có khối trên website đang dùng ${subject}; sau khi xoá, các khối đó sẽ trống:`}</p>
      <ul className="list-disc pl-5">
        {usages.map((u) => (
          <li key={`${u.pageId}:${u.where}`}>
            {u.pageTitle} <span className="text-muted-foreground">({WHERE_LABEL[u.where]})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
