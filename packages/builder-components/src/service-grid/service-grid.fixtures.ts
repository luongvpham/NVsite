import type { ServiceGridProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — dịch vụ lấy từ `FIXTURE_BINDING_DATA` (`src/fixtures.ts`), như dữ liệu bind thật. */
export const serviceGridFixtures = {
  default: { heading: 'Dịch vụ nổi bật', showPrice: true, columns: 3, source: { source: 'Service' } },
  noPrice: { heading: 'Dịch vụ', showPrice: false, columns: 3, source: { source: 'Service' } },
  twoColumns: { heading: 'Dịch vụ', showPrice: true, columns: 2, source: { source: 'Service', take: 4 } },
  groups: { heading: 'Nhóm dịch vụ', showPrice: true, columns: 3, source: { source: 'ServiceGroup' } },
} satisfies Fixtures<ServiceGridProps>;
