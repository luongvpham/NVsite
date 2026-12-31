import { createContext, useContext, type ReactNode } from 'react';
import type { LinkValue } from '../meta/value-shapes';
import { bindingMediaMap } from './binding/images';
import { EMPTY_BINDING_DATA, type ServiceBindingData } from './binding/types';

/**
 * Nguồn sự thật của render context nằm ở ĐÂY (builder-components), không phải builder-renderer,
 * dù 07 §3 vẽ context.tsx trong builder-renderer — lý do: component lá (Hero01.tsx...) sống
 * trong builder-components và phải gọi ctx.resolveImage()/ctx.resolveUrl() (#11, #53). Nếu context
 * sống trong builder-renderer thì builder-components phải import ngược builder-renderer, trong khi
 * builder-renderer đã import builder-components (registryMap) — thành phụ thuộc vòng.
 * builder-renderer re-export lại y nguyên (xem packages/builder-renderer/src/context.tsx) để giữ
 * đúng bề mặt API mà tài liệu mô tả.
 */
/** Một mục trong `mediaMap` — tree chỉ lưu `imageId`, `mediaMap` tra ra storageKey thật (#71, #74). */
export interface MediaRef {
  storageKey: string;
  preset: string | null;
}

export interface RenderContextValue {
  /** Quyết định #11 — cùng tree render ở vsite.vn/{slug} và ở custom domain phải ra khác href. */
  basePath: string;
  /** #98 — ngôn ngữ đang render và ngôn ngữ mặc định; chỉ dùng để dựng URL (#103), chưa đọc overlay `i18n`. */
  locale: string;
  defaultLocale: string;
  /** Bước 4 — imageId → MediaRef, nạp trước khi render (SSR loader / dev-registry). Mặc định {}. */
  mediaMap: Readonly<Record<string, MediaRef>>;
  /** CATALOG-001 (#119) — dữ liệu dịch vụ bind sống; khối tự gọi `resolveBinding`. Mặc định rỗng. */
  bindingData: ServiceBindingData;
  /** Editor/preview của Owner: khối rỗng hiện khung gợi ý thay vì ẩn (#121). Site công khai: false. */
  editing: boolean;
  /** #136 — sửa ngay trên trang: khối gắn `data-vs-edit`. Chỉ có nghĩa khi `editing` cũng bật (`shared/editable.tsx`). */
  inlineEdit: boolean;
  resolveImage: (imageId: string, preset: string) => string;
  resolveUrl: (link: LinkValue) => string;
}

const PLACEHOLDER_PRESET_PATH = (preset: string) => `/_dev/placeholder/${preset}.svg`;

/**
 * Duy nhất một nơi FE nối `storageKey` thô thành URL ảnh (#88). Ảnh trong nội dung builder đi qua
 * `resolveImage()` (gọi hàm này bên trong); `storageKey` thô của Library (chưa có `imageId` trong
 * tree — vd. Media Library picker ở apps/portal) dùng hàm này trực tiếp. Field DTO đặt tên `*Url`
 * (vd. `ShopDto.logoUrl`) thì BE trả sẵn có tiền tố `/media/` — dùng nguyên, KHÔNG qua hàm này
 * (nối lần hai sẽ thành `/media//media/…`). Thuần, isomorphic — không đụng window/document (#23).
 */
export function mediaUrl(storageKey: string): string {
  return `/media/${storageKey}`;
}

/**
 * Bước 4 — thân thật. Isomorphic, KHÔNG đụng window/document (#23).
 * - imageId không có trong mediaMap → placeholder theo preset yêu cầu (dev-only, giữ nguyên
 *   `devPlaceholderImagePlugin` ở apps/portal làm SVG đúng kích thước).
 * - imageId có, nhưng preset đã "bake" (`mediaRef.preset`) khác preset yêu cầu (kể cả bản Library
 *   gốc, `preset: null`, luôn coi là lệch) → console.warn đúng 1 lần, vẫn trả URL thật (#74).
 * - Ảnh không đi qua API — chỉ nối chuỗi `/media/{storageKey}` (brief MEDIA-001 §"Ảnh không đi qua API").
 */
export function createResolveImage(
  mediaMap: Readonly<Record<string, MediaRef>>,
): RenderContextValue['resolveImage'] {
  return (imageId, preset) => {
    const mediaRef = mediaMap[imageId];
    if (!mediaRef) {
      return PLACEHOLDER_PRESET_PATH(preset);
    }
    if (mediaRef.preset !== preset) {
      console.warn(
        `[resolveImage] preset lệch cho imageId="${imageId}": mediaRef.preset="${mediaRef.preset}", yêu cầu="${preset}". Vẫn trả ảnh gốc.`,
      );
    }
    return mediaUrl(mediaRef.storageKey);
  };
}

const EMPTY_MEDIA_MAP: Readonly<Record<string, MediaRef>> = {};
const defaultResolveImage: RenderContextValue['resolveImage'] = createResolveImage(EMPTY_MEDIA_MAP);

// Bước 2: stub cho page/systemPage/productCategory (chưa có DB) — trả thẳng url cho external,
// #nodeId cho anchor (07 §7.3).
const defaultResolveUrl: RenderContextValue['resolveUrl'] = (link) => {
  switch (link.kind) {
    case 'external':
      return link.url;
    case 'anchor':
      return `#${link.nodeId}`;
    case 'page':
    case 'systemPage':
    case 'productCategory':
      return '#';
  }
};

const defaultContextValue: RenderContextValue = {
  basePath: '',
  locale: 'vi',
  defaultLocale: 'vi',
  mediaMap: EMPTY_MEDIA_MAP,
  bindingData: EMPTY_BINDING_DATA,
  editing: false,
  inlineEdit: false,
  resolveImage: defaultResolveImage,
  resolveUrl: defaultResolveUrl,
};

const RenderContext = createContext<RenderContextValue>(defaultContextValue);

export function RenderContextProvider({
  value,
  children,
}: {
  value?: Partial<RenderContextValue>;
  children: ReactNode;
}) {
  const bindingData = value?.bindingData ?? defaultContextValue.bindingData;
  // Ảnh của dữ liệu bind đi vào cùng `mediaMap` để `resolveImage` (#88) là đường duy nhất nối URL.
  const hasBindingData = bindingData.services.length > 0 || bindingData.groups.length > 0;
  const mediaMap = hasBindingData
    ? { ...bindingMediaMap(bindingData), ...value?.mediaMap }
    : (value?.mediaMap ?? defaultContextValue.mediaMap);
  // resolveImage mặc định phải đọc đúng mediaMap đã merge — nếu caller chỉ truyền `mediaMap` mà
  // không tự override `resolveImage`, thân thật vẫn phải tra đúng map đó, không phải EMPTY_MEDIA_MAP.
  const resolveImage = value?.resolveImage ?? createResolveImage(mediaMap);
  const merged: RenderContextValue = { ...defaultContextValue, ...value, mediaMap, bindingData, resolveImage };
  return <RenderContext.Provider value={merged}>{children}</RenderContext.Provider>;
}

export function useRenderContext(): RenderContextValue {
  return useContext(RenderContext);
}
