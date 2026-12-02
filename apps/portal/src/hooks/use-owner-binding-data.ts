import { useMemo } from 'react';
import { useGetOwnerServiceBindingData } from '@vsite/api-sdk';
import { EMPTY_BINDING_DATA, type BindingOptions, type ServiceBindingData } from '@vsite/builder-components';

/**
 * Dữ liệu dịch vụ bind của Owner cho canvas/preview/Inspector (CATALOG-001 F3/F5, #119): đủ dịch vụ `Active` + `Draft`
 * (nhãn "Nháp"), nhóm đang hiện. Lỗi/đang tải ⇒ rỗng — canvas hiện khung gợi ý, không chặn soạn.
 * Cùng query key ở mọi nơi dùng ⇒ một request; màn "Dịch vụ" invalidate key này sau khi ghi.
 */
export function useOwnerBindingData(shopId: string): {
  bindingData: ServiceBindingData;
  bindingOptions: BindingOptions;
} {
  const query = useGetOwnerServiceBindingData(shopId, { query: { staleTime: 30_000 } });
  const bindingData: ServiceBindingData = query.data ?? EMPTY_BINDING_DATA;
  const bindingOptions = useMemo<BindingOptions>(
    () => ({
      groups: bindingData.groups.map((g) => ({ id: g.id, name: g.name })),
      services: bindingData.services.map((s) => ({ id: s.id, name: s.name, status: s.status })),
    }),
    [bindingData],
  );
  return { bindingData, bindingOptions };
}
