/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  delay,
  http
} from 'msw';
import type {
  RequestHandlerOptions
} from 'msw';

import {
  MediaReferenceKind
} from '.././model';
import type {
  MediaAssetDto,
  MediaReferencesDto,
  MediaUsageDto,
  PagedResultOfMediaAssetDto,
  ShopLogoDto,
  SlotUploadResultDto
} from '.././model';


export const getUploadToSlotResponseMock = (overrideResponse: Partial< SlotUploadResultDto > = {}): SlotUploadResultDto => ({asset: {id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`}, libraryAsset: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, ...overrideResponse})

export const getUploadToLibraryResponseMock = (overrideResponse: Partial< MediaAssetDto > = {}): MediaAssetDto => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, ...overrideResponse})

export const getListLibraryResponseMock = (overrideResponse: Partial< PagedResultOfMediaAssetDto > = {}): PagedResultOfMediaAssetDto => ({items: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`})), total: faker.number.int({min: undefined, max: undefined}), page: faker.number.int({min: undefined, max: undefined}), pageSize: faker.number.int({min: undefined, max: undefined}), ...overrideResponse})

export const getCloneFromLibraryResponseMock = (overrideResponse: Partial< MediaAssetDto > = {}): MediaAssetDto => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, ...overrideResponse})

export const getGetAssetReferencesResponseMock = (overrideResponse: Partial< MediaReferencesDto > = {}): MediaReferencesDto => ({references: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({kind: faker.helpers.arrayElement(Object.values(MediaReferenceKind)), pageId: faker.helpers.arrayElement([faker.helpers.arrayElement([faker.string.uuid(), null]), undefined]), pageTitle: faker.helpers.arrayElement([faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), undefined]), isCurrent: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), serviceId: faker.helpers.arrayElement([faker.helpers.arrayElement([faker.string.uuid(), null]), undefined]), serviceGroupId: faker.helpers.arrayElement([faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), undefined]), name: faker.helpers.arrayElement([faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), undefined])})), ...overrideResponse})

export const getGetDerivativesResponseMock = (): MediaAssetDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`})))

export const getGetAssetsByIdsResponseMock = (): MediaAssetDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`})))

export const getGetMediaUsageResponseMock = (overrideResponse: Partial< MediaUsageDto > = {}): MediaUsageDto => ({usedBytes: faker.number.int({min: undefined, max: undefined}), ...overrideResponse})

export const getUploadShopLogoResponseMock = (overrideResponse: Partial< ShopLogoDto > = {}): ShopLogoDto => ({libraryAsset: {id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`}, derivatives: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`})), ...overrideResponse})


export const getUploadToSlotMockHandler = (overrideResponse?: SlotUploadResultDto | ((info: Parameters<Parameters<typeof http.post>[1]>[0]) => Promise<SlotUploadResultDto> | SlotUploadResultDto), options?: RequestHandlerOptions) => {
  return http.post('*/api/shops/:shopId/media/slot-uploads', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUploadToSlotResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getUploadToLibraryMockHandler = (overrideResponse?: MediaAssetDto | ((info: Parameters<Parameters<typeof http.post>[1]>[0]) => Promise<MediaAssetDto> | MediaAssetDto), options?: RequestHandlerOptions) => {
  return http.post('*/api/shops/:shopId/media/library', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUploadToLibraryResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getListLibraryMockHandler = (overrideResponse?: PagedResultOfMediaAssetDto | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<PagedResultOfMediaAssetDto> | PagedResultOfMediaAssetDto), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/media/library', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListLibraryResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getCloneFromLibraryMockHandler = (overrideResponse?: MediaAssetDto | ((info: Parameters<Parameters<typeof http.post>[1]>[0]) => Promise<MediaAssetDto> | MediaAssetDto), options?: RequestHandlerOptions) => {
  return http.post('*/api/shops/:shopId/media/library/:assetId/clones', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCloneFromLibraryResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getGetAssetReferencesMockHandler = (overrideResponse?: MediaReferencesDto | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<MediaReferencesDto> | MediaReferencesDto), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/media/library/:assetId/references', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAssetReferencesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getGetDerivativesMockHandler = (overrideResponse?: MediaAssetDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<MediaAssetDto[]> | MediaAssetDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/media/library/:assetId/derivatives', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetDerivativesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getDeleteFromLibraryMockHandler = (overrideResponse?: void | ((info: Parameters<Parameters<typeof http.delete>[1]>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete('*/api/shops/:shopId/media/library/:assetId', async (info) => {await delay(1000);
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }
    return new HttpResponse(null,
      { status: 204,
        
      })
  }, options)
}

export const getGetAssetsByIdsMockHandler = (overrideResponse?: MediaAssetDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<MediaAssetDto[]> | MediaAssetDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/media/assets', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAssetsByIdsResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getGetMediaUsageMockHandler = (overrideResponse?: MediaUsageDto | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<MediaUsageDto> | MediaUsageDto), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/media/usage', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetMediaUsageResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getUploadShopLogoMockHandler = (overrideResponse?: ShopLogoDto | ((info: Parameters<Parameters<typeof http.put>[1]>[0]) => Promise<ShopLogoDto> | ShopLogoDto), options?: RequestHandlerOptions) => {
  return http.put('*/api/shops/:shopId/logo', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUploadShopLogoResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}
export const getMediaMock = () => [
  getUploadToSlotMockHandler(),
  getUploadToLibraryMockHandler(),
  getListLibraryMockHandler(),
  getCloneFromLibraryMockHandler(),
  getGetAssetReferencesMockHandler(),
  getGetDerivativesMockHandler(),
  getDeleteFromLibraryMockHandler(),
  getGetAssetsByIdsMockHandler(),
  getGetMediaUsageMockHandler(),
  getUploadShopLogoMockHandler()
]
