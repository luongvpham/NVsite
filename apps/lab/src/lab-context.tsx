import {
  RenderContextProvider,
  type RenderContextValue,
  type ServiceBindingData,
} from '@vsite/builder-components';
import { FIXTURE_BINDING_DATA } from '@vsite/builder-components/src/fixtures';
import type { ReactNode } from 'react';
import sampleImages from './sample-images.json';

/** Ảnh thật đã nhập (`pnpm lab:import-images`, #132): id có ở đây ⇒ `/samples/{id}.webp`; còn lại rơi về SVG theo tỉ lệ (R6). */
const SAMPLE_IMAGE_IDS: ReadonlySet<string> = new Set(sampleImages);

/** Tỉ lệ có ảnh mẫu trong `public/samples/` — khớp `RATIOS` của `scripts/gen-samples.mjs` (`lab-context.test.ts` kiểm file có thật). */
const SAMPLE_RATIOS = {
  '16x9': 16 / 9,
  '8x3': 8 / 3,
  '4x3': 4 / 3,
  '1x1': 1,
  '10x3': 10 / 3,
} as const;

/**
 * `resolveImage` của lab: id có trong `sample-images.json` ⇒ WebP thật; nếu không, preset `{w}x{h},{fit}` ⇒ ảnh mẫu tỉ lệ gần nhất; `imageId` chứa `light` ⇒ bản sáng (R8).
 * Preset lạ ⇒ 4x3. Lab không gọi API (#126), không có ảnh thật.
 */
export function labResolveImage(imageId: string, preset: string): string {
  if (SAMPLE_IMAGE_IDS.has(imageId)) return `/samples/${imageId}.webp`;
  const match = /^(\d+)x(\d+)/.exec(preset);
  const ratio = match ? Number(match[1]) / Number(match[2]) : 4 / 3;
  let best = '4x3';
  let diff = Infinity;
  for (const [name, value] of Object.entries(SAMPLE_RATIOS)) {
    const d = Math.abs(Math.log(ratio / value));
    if (d < diff) {
      diff = d;
      best = name;
    }
  }
  return `/samples/${best}${imageId.includes('light') ? '-light' : ''}.svg`;
}

/**
 * Dữ liệu bind như thật (#121): endpoint công khai của site chỉ trả dịch vụ `Active`; canvas/preview của Owner nhận thêm
 * `Draft`. Component không tự lọc trạng thái — lọc ở nguồn, nên lab phải lọc ở đây.
 */
export function labBindingData(editing: boolean): ServiceBindingData {
  const visible = (status: string) => status === 'Active' || (editing && status === 'Draft');
  return { ...FIXTURE_BINDING_DATA, services: FIXTURE_BINDING_DATA.services.filter((s) => visible(s.status)) };
}

export const labResolveUrl: RenderContextValue['resolveUrl'] = () => '#';

export function LabRenderContext({ editing, children }: { editing: boolean; children: ReactNode }) {
  return (
    <RenderContextProvider
      value={{
        editing,
        resolveImage: labResolveImage,
        resolveUrl: labResolveUrl,
        bindingData: labBindingData(editing),
      }}
    >
      {children}
    </RenderContextProvider>
  );
}
