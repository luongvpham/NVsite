import { RenderContextProvider, type RenderContextValue } from '@vsite/builder-components';
import { FIXTURE_BINDING_DATA } from '@vsite/builder-components/src/fixtures';
import type { ReactNode } from 'react';

/** Tỉ lệ có ảnh mẫu trong `public/samples/` — khớp `RATIOS` của `scripts/gen-samples.mjs` (`lab-context.test.ts` kiểm file có thật). */
const SAMPLE_RATIOS = {
  '16x9': 16 / 9,
  '8x3': 8 / 3,
  '4x3': 4 / 3,
  '1x1': 1,
  '10x3': 10 / 3,
} as const;

/**
 * `resolveImage` của lab: preset `{w}x{h},{fit}` ⇒ ảnh mẫu tỉ lệ gần nhất; `imageId` chứa `light` ⇒ bản sáng (R8).
 * Preset lạ ⇒ 4x3. Lab không gọi API (#126), không có ảnh thật.
 */
export function labResolveImage(imageId: string, preset: string): string {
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

export const labResolveUrl: RenderContextValue['resolveUrl'] = () => '#';

export function LabRenderContext({ editing, children }: { editing: boolean; children: ReactNode }) {
  return (
    <RenderContextProvider
      value={{
        editing,
        resolveImage: labResolveImage,
        resolveUrl: labResolveUrl,
        bindingData: FIXTURE_BINDING_DATA,
      }}
    >
      {children}
    </RenderContextProvider>
  );
}
