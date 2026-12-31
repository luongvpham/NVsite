import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Badge, Button } from '@vsite/ui';
import { getErrorCode } from '@vsite/shared';
import {
  useDeleteService,
  useDeleteServiceGroup,
  useGetServiceGroupUsages,
  useGetServiceUsages,
  useListServiceGroups,
  useListServices,
  useReorderServiceGroups,
  useReorderServices,
  type ServiceDto,
  type ServiceGroupDto,
} from '@vsite/api-sdk';
import { formatServicePrice } from '@vsite/builder-components';
import { getErrorMessage } from '../../lib/error-messages';
import { moveId, useInvalidateCatalog } from './catalog-queries';
import { ServiceFormDialog } from './service-form-dialog';
import { ServiceGroupFormDialog } from './service-group-form-dialog';
import { UsageWarning } from './usage-warning';

const STATUS_LABEL: Record<ServiceDto['status'], string> = {
  Active: 'Đang hiển thị',
  Draft: 'Nháp',
  Hidden: 'Ẩn',
};

type GroupForm = { type: 'create' } | { type: 'edit'; group: ServiceGroupDto } | null;
type ServiceForm = { type: 'create' } | { type: 'edit'; service: ServiceDto } | null;

/**
 * Màn "Dịch vụ" (CATALOG-001 F1): nhóm + dịch vụ của shop. Chỉ mount trong `OwnerOnlyGate` (403 `CATALOG_OWNER_REQUIRED`).
 * Dữ liệu ở TanStack Query; mọi thao tác ghi làm mới danh sách + dữ liệu bind của editor.
 */
export function ServicesScreen({ shopId }: { shopId: string }) {
  const groupsQuery = useListServiceGroups(shopId);
  const servicesQuery = useListServices(shopId);

  if (groupsQuery.isPending || servicesQuery.isPending) {
    return <p className="text-muted-foreground">Đang tải danh sách dịch vụ...</p>;
  }

  if (groupsQuery.isError || servicesQuery.isError) {
    const error = groupsQuery.isError ? groupsQuery.error : servicesQuery.error;
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          {getErrorMessage(getErrorCode(error))}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void groupsQuery.refetch();
            void servicesQuery.refetch();
          }}
        >
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <GroupsSection shopId={shopId} groups={groupsQuery.data} />
      <ServicesSection shopId={shopId} services={servicesQuery.data} groups={groupsQuery.data} />
    </div>
  );
}

function SectionHeader({ title, action }: { title: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {action}
    </div>
  );
}

function ReorderButtons({
  index,
  count,
  disabled,
  label,
  onMove,
}: {
  index: number;
  count: number;
  disabled: boolean;
  label: string;
  onMove: (delta: -1 | 1) => void;
}) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Đưa ${label} lên`}
        disabled={disabled || index === 0}
        onClick={() => {
          onMove(-1);
        }}
      >
        <ArrowUp aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Đưa ${label} xuống`}
        disabled={disabled || index === count - 1}
        onClick={() => {
          onMove(1);
        }}
      >
        <ArrowDown aria-hidden="true" />
      </Button>
    </>
  );
}

function GroupsSection({ shopId, groups }: { shopId: string; groups: readonly ServiceGroupDto[] }) {
  const invalidate = useInvalidateCatalog(shopId);
  const [form, setForm] = useState<GroupForm>(null);
  const [pendingDelete, setPendingDelete] = useState<ServiceGroupDto | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const reorder = useReorderServiceGroups({
    mutation: {
      onSuccess: () => {
        setOrderError(null);
        void invalidate();
      },
      onError: (error) => {
        setOrderError(getErrorMessage(getErrorCode(error)));
        void invalidate(); // danh sách đã đổi ở nơi khác (SERVICE_GROUP_ORDER_INVALID) → tải lại
      },
    },
  });

  // Gửi ĐÚNG mọi id hiện có, theo thứ tự mới — thiếu/thừa là 422.
  const sorted = [...groups].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  const move = (index: number, delta: -1 | 1) => {
    const ids = moveId(
      sorted.map((g) => g.id),
      index,
      delta,
    );
    if (ids) reorder.mutate({ shopId, data: { ids } });
  };

  return (
    <section aria-label="Nhóm dịch vụ" className="space-y-3">
      <SectionHeader
        title="Nhóm dịch vụ"
        action={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setForm({ type: 'create' });
            }}
          >
            Thêm nhóm
          </Button>
        }
      />
      <p className="text-sm text-muted-foreground">
        Nhóm là tuỳ chọn, giúp lọc dịch vụ trong khối trên website. Xoá nhóm không xoá dịch vụ — dịch vụ chuyển về &quot;không thuộc nhóm&quot;.
      </p>
      {orderError && (
        <p role="alert" className="text-sm text-destructive">
          {orderError}
        </p>
      )}

      {pendingDelete && (
        <GroupDeleteConfirm
          shopId={shopId}
          group={pendingDelete}
          onClose={() => {
            setPendingDelete(null);
          }}
        />
      )}

      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">Chưa có nhóm nào.</p>
      ) : (
        <ul aria-label="Danh sách nhóm" className="divide-y divide-border rounded-xl border border-border bg-background">
          {sorted.map((group, index) => (
            <li key={group.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div>
                <p className="font-medium text-foreground">{group.name}</p>
                <p className="text-sm text-muted-foreground">
                  {group.serviceCount} dịch vụ{group.isVisible ? '' : ' · Đang ẩn'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ReorderButtons index={index} count={sorted.length} disabled={reorder.isPending} label={`nhóm ${group.name}`} onMove={(d) => { move(index, d); }} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setForm({ type: 'edit', group });
                  }}
                >
                  Sửa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPendingDelete(group);
                  }}
                >
                  Xoá
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {form && (
        <ServiceGroupFormDialog
          key={form.type === 'edit' ? form.group.id : 'create'}
          shopId={shopId}
          group={form.type === 'edit' ? form.group : undefined}
          onClose={() => {
            setForm(null);
          }}
        />
      )}
    </section>
  );
}

function GroupDeleteConfirm({ shopId, group, onClose }: { shopId: string; group: ServiceGroupDto; onClose: () => void }) {
  const invalidate = useInvalidateCatalog(shopId);
  const usages = useGetServiceGroupUsages(shopId, group.id);
  const del = useDeleteServiceGroup({
    mutation: {
      onSuccess: () => {
        void invalidate();
        onClose();
      },
    },
  });
  return (
    <div role="alertdialog" aria-label={`Xoá nhóm ${group.name}`} className="space-y-2 rounded border border-destructive/50 bg-destructive/10 p-3">
      <p className="text-sm">{`Xoá nhóm "${group.name}"? ${String(group.serviceCount)} dịch vụ trong nhóm sẽ chuyển về "không thuộc nhóm".`}</p>
      <UsageWarning isPending={usages.isPending} isError={usages.isError} usages={usages.data} subject="nhóm này" />
      {del.isError && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(getErrorCode(del.error))}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Huỷ
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={del.isPending}
          onClick={() => {
            del.mutate({ shopId, groupId: group.id });
          }}
        >
          {del.isPending ? 'Đang xoá...' : 'Xoá nhóm'}
        </Button>
      </div>
    </div>
  );
}

function ServicesSection({
  shopId,
  services,
  groups,
}: {
  shopId: string;
  services: readonly ServiceDto[];
  groups: readonly ServiceGroupDto[];
}) {
  const invalidate = useInvalidateCatalog(shopId);
  const [form, setForm] = useState<ServiceForm>(null);
  const [pendingDelete, setPendingDelete] = useState<ServiceDto | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const reorder = useReorderServices({
    mutation: {
      onSuccess: () => {
        setOrderError(null);
        void invalidate();
      },
      onError: (error) => {
        setOrderError(getErrorMessage(getErrorCode(error)));
        void invalidate();
      },
    },
  });

  const sorted = [...services].sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const groupName = (id: number | null) => groups.find((g) => g.id === id)?.name;
  const move = (index: number, delta: -1 | 1) => {
    const ids = moveId(
      sorted.map((s) => s.id),
      index,
      delta,
    );
    if (ids) reorder.mutate({ shopId, data: { ids } });
  };

  return (
    <section aria-label="Dịch vụ" className="space-y-3">
      <SectionHeader
        title="Dịch vụ"
        action={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setForm({ type: 'create' });
            }}
          >
            Thêm dịch vụ
          </Button>
        }
      />
      {orderError && (
        <p role="alert" className="text-sm text-destructive">
          {orderError}
        </p>
      )}

      {pendingDelete && (
        <ServiceDeleteConfirm
          shopId={shopId}
          service={pendingDelete}
          onClose={() => {
            setPendingDelete(null);
          }}
        />
      )}

      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center text-sm text-muted-foreground">
          Chưa có dịch vụ nào. Thêm dịch vụ đầu tiên để hiển thị trên website của bạn.
        </p>
      ) : (
        <ul aria-label="Danh sách dịch vụ" className="divide-y divide-border rounded-xl border border-border bg-background">
          {sorted.map((service, index) => {
            const price = formatServicePrice(service.priceFrom, service.priceTo);
            const group = groupName(service.groupId);
            return (
              <li key={service.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-foreground">{service.name}</p>
                    <Badge tone={service.status === 'Active' ? 'success' : 'neutral'}>{STATUS_LABEL[service.status]}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {[group ?? 'Không thuộc nhóm', price, service.durationMinutes ? `${String(service.durationMinutes)} phút` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ReorderButtons index={index} count={sorted.length} disabled={reorder.isPending} label={`dịch vụ ${service.name}`} onMove={(d) => { move(index, d); }} />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setForm({ type: 'edit', service });
                    }}
                  >
                    Sửa
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPendingDelete(service);
                    }}
                  >
                    Xoá
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {form && (
        <ServiceFormDialog
          key={form.type === 'edit' ? form.service.id : 'create'}
          shopId={shopId}
          service={form.type === 'edit' ? form.service : undefined}
          groups={groups}
          onClose={() => {
            setForm(null);
          }}
        />
      )}
    </section>
  );
}

function ServiceDeleteConfirm({ shopId, service, onClose }: { shopId: string; service: ServiceDto; onClose: () => void }) {
  const invalidate = useInvalidateCatalog(shopId);
  const usages = useGetServiceUsages(shopId, service.id);
  const del = useDeleteService({
    mutation: {
      onSuccess: () => {
        void invalidate();
        onClose();
      },
    },
  });
  return (
    <div role="alertdialog" aria-label={`Xoá dịch vụ ${service.name}`} className="space-y-2 rounded border border-destructive/50 bg-destructive/10 p-3">
      <p className="text-sm">{`Xoá dịch vụ "${service.name}"?`}</p>
      <UsageWarning isPending={usages.isPending} isError={usages.isError} usages={usages.data} subject="dịch vụ này" />
      {del.isError && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(getErrorCode(del.error))}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Huỷ
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={del.isPending}
          onClick={() => {
            del.mutate({ shopId, serviceId: service.id });
          }}
        >
          {del.isPending ? 'Đang xoá...' : 'Xoá dịch vụ'}
        </Button>
      </div>
    </div>
  );
}
