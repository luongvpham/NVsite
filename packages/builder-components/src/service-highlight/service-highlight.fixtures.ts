import type { ServiceHighlightProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Id dịch vụ có trong `FIXTURE_BINDING_DATA` (`src/fixtures.ts`). */
export const SERVICE_FIXTURE_ID = '3f2b8c1e-9a4d-4e6f-8b1a-2c3d4e5f6a7b';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const serviceHighlightFixtures = {
  default: { source: { source: 'Service', serviceId: SERVICE_FIXTURE_ID } },
} satisfies Fixtures<ServiceHighlightProps>;
