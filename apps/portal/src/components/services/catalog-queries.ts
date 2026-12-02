import { useQueryClient } from '@tanstack/react-query';
import {
  getGetOwnerServiceBindingDataQueryKey,
  getListServiceGroupsQueryKey,
  getListServicesQueryKey,
} from '@vsite/api-sdk';

/**
 * Sau mọi thao tác ghi dịch vụ/nhóm: làm mới danh sách nhóm, danh sách dịch vụ và dữ liệu bind của Owner
 * (canvas/preview/Inspector của editor đọc cùng key này — CATALOG-001 F5).
 */
export function useInvalidateCatalog(shopId: string): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListServiceGroupsQueryKey(shopId) }),
      queryClient.invalidateQueries({ queryKey: getListServicesQueryKey(shopId) }),
      queryClient.invalidateQueries({ queryKey: getGetOwnerServiceBindingDataQueryKey(shopId) }),
    ]);
  };
}

/** Hoán đổi vị trí `index` với phần tử kề (`delta` = -1 lên, +1 xuống); trả danh sách id MỚI, hoặc `null` nếu ra ngoài biên. */
export function moveId<T>(ids: readonly T[], index: number, delta: -1 | 1): T[] | null {
  const target = index + delta;
  if (target < 0 || target >= ids.length) return null;
  const next = [...ids];
  const a = next[index] as T;
  next[index] = next[target] as T;
  next[target] = a;
  return next;
}
