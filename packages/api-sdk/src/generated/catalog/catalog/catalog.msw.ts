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
  BindingUsageWhere,
  ServiceStatus
} from '.././model';
import type {
  BindingUsageDto,
  ServiceBindingDataDto,
  ServiceDto,
  ServiceGroupDto
} from '.././model';


export const getGetPublicServiceBindingDataResponseMock = (overrideResponse: Partial< ServiceBindingDataDto > = {}): ServiceBindingDataDto => ({groups: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{assetId: faker.string.uuid(), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), derivatives: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), preset: faker.string.alpha({length: {min: 10, max: 20}}), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined})}))},}, sortOrder: faker.number.int({min: undefined, max: undefined})})), services: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{assetId: faker.string.uuid(), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), derivatives: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), preset: faker.string.alpha({length: {min: 10, max: 20}}), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined})}))},}, isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, detailPage: {...{pageId: faker.string.uuid()},}, status: faker.helpers.arrayElement(Object.values(ServiceStatus))})), ...overrideResponse})

export const getListServiceGroupsResponseMock = (): ServiceGroupDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, sortOrder: faker.number.int({min: undefined, max: undefined}), isVisible: faker.datatype.boolean(), serviceCount: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null])})))

export const getCreateServiceGroupResponseMock = (overrideResponse: Partial< ServiceGroupDto > = {}): ServiceGroupDto => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, sortOrder: faker.number.int({min: undefined, max: undefined}), isVisible: faker.datatype.boolean(), serviceCount: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null]), ...overrideResponse})

export const getReorderServiceGroupsResponseMock = (): ServiceGroupDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, sortOrder: faker.number.int({min: undefined, max: undefined}), isVisible: faker.datatype.boolean(), serviceCount: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null])})))

export const getUpdateServiceGroupResponseMock = (overrideResponse: Partial< ServiceGroupDto > = {}): ServiceGroupDto => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, sortOrder: faker.number.int({min: undefined, max: undefined}), isVisible: faker.datatype.boolean(), serviceCount: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null]), ...overrideResponse})

export const getGetServiceGroupUsagesResponseMock = (): BindingUsageDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({pageId: faker.string.uuid(), pageTitle: faker.string.alpha({length: {min: 10, max: 20}}), where: faker.helpers.arrayElement(Object.values(BindingUsageWhere))})))

export const getListServicesResponseMock = (): ServiceDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, detailPageId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement(Object.values(ServiceStatus)), isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null])})))

export const getCreateServiceResponseMock = (overrideResponse: Partial< ServiceDto > = {}): ServiceDto => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, detailPageId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement(Object.values(ServiceStatus)), isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null]), ...overrideResponse})

export const getGetOwnerServiceBindingDataResponseMock = (overrideResponse: Partial< ServiceBindingDataDto > = {}): ServiceBindingDataDto => ({groups: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.number.int({min: undefined, max: undefined}), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), image: {...{assetId: faker.string.uuid(), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), derivatives: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), preset: faker.string.alpha({length: {min: 10, max: 20}}), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined})}))},}, sortOrder: faker.number.int({min: undefined, max: undefined})})), services: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{assetId: faker.string.uuid(), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), derivatives: Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), preset: faker.string.alpha({length: {min: 10, max: 20}}), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined})}))},}, isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, detailPage: {...{pageId: faker.string.uuid()},}, status: faker.helpers.arrayElement(Object.values(ServiceStatus))})), ...overrideResponse})

export const getReorderServicesResponseMock = (): ServiceDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, detailPageId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement(Object.values(ServiceStatus)), isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null])})))

export const getUpdateServiceResponseMock = (overrideResponse: Partial< ServiceDto > = {}): ServiceDto => ({id: faker.string.uuid(), groupId: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), name: faker.string.alpha({length: {min: 10, max: 20}}), slug: faker.string.alpha({length: {min: 10, max: 20}}), shortDescription: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), priceFrom: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceTo: faker.helpers.arrayElement([faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), null]), priceNote: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), durationMinutes: faker.helpers.arrayElement([faker.number.int({min: undefined, max: undefined}), null]), image: {...{id: faker.string.uuid(), storageKey: faker.string.alpha({length: {min: 10, max: 20}}), mimeType: faker.string.alpha({length: {min: 10, max: 20}}), width: faker.number.int({min: undefined, max: undefined}), height: faker.number.int({min: undefined, max: undefined}), sizeBytes: faker.number.int({min: undefined, max: undefined}), altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), focalPointX: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), focalPointY: faker.number.float({min: undefined, max: undefined, fractionDigits: 2}), originalFileName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), folder: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), isInLibrary: faker.datatype.boolean(), preset: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), sourceAssetId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`},}, detailPageId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement(Object.values(ServiceStatus)), isFeatured: faker.datatype.boolean(), sortOrder: faker.number.int({min: undefined, max: undefined}), createdAt: `${faker.date.past().toISOString().split('.')[0]}Z`, updatedAt: faker.helpers.arrayElement([`${faker.date.past().toISOString().split('.')[0]}Z`, null]), ...overrideResponse})

export const getGetServiceUsagesResponseMock = (): BindingUsageDto[] => (Array.from({ length: faker.number.int({ min: 1, max: 10 }) }, (_, i) => i + 1).map(() => ({pageId: faker.string.uuid(), pageTitle: faker.string.alpha({length: {min: 10, max: 20}}), where: faker.helpers.arrayElement(Object.values(BindingUsageWhere))})))


export const getGetPublicServiceBindingDataMockHandler = (overrideResponse?: ServiceBindingDataDto | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<ServiceBindingDataDto> | ServiceBindingDataDto), options?: RequestHandlerOptions) => {
  return http.get('*/api/site/services', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetPublicServiceBindingDataResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getListServiceGroupsMockHandler = (overrideResponse?: ServiceGroupDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<ServiceGroupDto[]> | ServiceGroupDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/service-groups', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListServiceGroupsResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getCreateServiceGroupMockHandler = (overrideResponse?: ServiceGroupDto | ((info: Parameters<Parameters<typeof http.post>[1]>[0]) => Promise<ServiceGroupDto> | ServiceGroupDto), options?: RequestHandlerOptions) => {
  return http.post('*/api/shops/:shopId/service-groups', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateServiceGroupResponseMock()),
      { status: 201,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getReorderServiceGroupsMockHandler = (overrideResponse?: ServiceGroupDto[] | ((info: Parameters<Parameters<typeof http.put>[1]>[0]) => Promise<ServiceGroupDto[]> | ServiceGroupDto[]), options?: RequestHandlerOptions) => {
  return http.put('*/api/shops/:shopId/service-groups/order', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReorderServiceGroupsResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getUpdateServiceGroupMockHandler = (overrideResponse?: ServiceGroupDto | ((info: Parameters<Parameters<typeof http.put>[1]>[0]) => Promise<ServiceGroupDto> | ServiceGroupDto), options?: RequestHandlerOptions) => {
  return http.put('*/api/shops/:shopId/service-groups/:groupId', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateServiceGroupResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getDeleteServiceGroupMockHandler = (overrideResponse?: void | ((info: Parameters<Parameters<typeof http.delete>[1]>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete('*/api/shops/:shopId/service-groups/:groupId', async (info) => {await delay(1000);
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }
    return new HttpResponse(null,
      { status: 204,
        
      })
  }, options)
}

export const getGetServiceGroupUsagesMockHandler = (overrideResponse?: BindingUsageDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<BindingUsageDto[]> | BindingUsageDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/service-groups/:groupId/usages', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetServiceGroupUsagesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getListServicesMockHandler = (overrideResponse?: ServiceDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<ServiceDto[]> | ServiceDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/services', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListServicesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getCreateServiceMockHandler = (overrideResponse?: ServiceDto | ((info: Parameters<Parameters<typeof http.post>[1]>[0]) => Promise<ServiceDto> | ServiceDto), options?: RequestHandlerOptions) => {
  return http.post('*/api/shops/:shopId/services', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateServiceResponseMock()),
      { status: 201,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getGetOwnerServiceBindingDataMockHandler = (overrideResponse?: ServiceBindingDataDto | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<ServiceBindingDataDto> | ServiceBindingDataDto), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/services/binding-data', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetOwnerServiceBindingDataResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getReorderServicesMockHandler = (overrideResponse?: ServiceDto[] | ((info: Parameters<Parameters<typeof http.put>[1]>[0]) => Promise<ServiceDto[]> | ServiceDto[]), options?: RequestHandlerOptions) => {
  return http.put('*/api/shops/:shopId/services/order', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReorderServicesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getUpdateServiceMockHandler = (overrideResponse?: ServiceDto | ((info: Parameters<Parameters<typeof http.put>[1]>[0]) => Promise<ServiceDto> | ServiceDto), options?: RequestHandlerOptions) => {
  return http.put('*/api/shops/:shopId/services/:serviceId', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateServiceResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}

export const getDeleteServiceMockHandler = (overrideResponse?: void | ((info: Parameters<Parameters<typeof http.delete>[1]>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete('*/api/shops/:shopId/services/:serviceId', async (info) => {await delay(1000);
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }
    return new HttpResponse(null,
      { status: 204,
        
      })
  }, options)
}

export const getGetServiceUsagesMockHandler = (overrideResponse?: BindingUsageDto[] | ((info: Parameters<Parameters<typeof http.get>[1]>[0]) => Promise<BindingUsageDto[]> | BindingUsageDto[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/shops/:shopId/services/:serviceId/usages', async (info) => {await delay(1000);
  
    return new HttpResponse(JSON.stringify(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetServiceUsagesResponseMock()),
      { status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
  }, options)
}
export const getCatalogMock = () => [
  getGetPublicServiceBindingDataMockHandler(),
  getListServiceGroupsMockHandler(),
  getCreateServiceGroupMockHandler(),
  getReorderServiceGroupsMockHandler(),
  getUpdateServiceGroupMockHandler(),
  getDeleteServiceGroupMockHandler(),
  getGetServiceGroupUsagesMockHandler(),
  getListServicesMockHandler(),
  getCreateServiceMockHandler(),
  getGetOwnerServiceBindingDataMockHandler(),
  getReorderServicesMockHandler(),
  getUpdateServiceMockHandler(),
  getDeleteServiceMockHandler(),
  getGetServiceUsagesMockHandler()
]
