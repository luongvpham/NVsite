/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import * as zod from 'zod';

export const getPublicServiceBindingDataResponse = zod.object({
  "groups": zod.array(zod.object({
  "id": zod.number(),
  "name": zod.string(),
  "slug": zod.string(),
  "description": zod.string().nullable(),
  "image": zod.object({
  "assetId": zod.string().uuid(),
  "altText": zod.string().nullable(),
  "derivatives": zod.array(zod.object({
  "id": zod.string().uuid(),
  "preset": zod.string(),
  "storageKey": zod.string(),
  "width": zod.number(),
  "height": zod.number()
}))
}).nullable(),
  "sortOrder": zod.number()
})),
  "services": zod.array(zod.object({
  "id": zod.string().uuid(),
  "groupId": zod.number().nullable(),
  "name": zod.string(),
  "slug": zod.string(),
  "shortDescription": zod.string().nullable(),
  "description": zod.string().nullable(),
  "priceFrom": zod.number().nullable(),
  "priceTo": zod.number().nullable(),
  "priceNote": zod.string().nullable(),
  "durationMinutes": zod.number().nullable(),
  "image": zod.object({
  "assetId": zod.string().uuid(),
  "altText": zod.string().nullable(),
  "derivatives": zod.array(zod.object({
  "id": zod.string().uuid(),
  "preset": zod.string(),
  "storageKey": zod.string(),
  "width": zod.number(),
  "height": zod.number()
}))
}).nullable(),
  "isFeatured": zod.boolean(),
  "sortOrder": zod.number(),
  "createdAt": zod.string().datetime({}),
  "detailPage": zod.object({
  "pageId": zod.string().uuid()
}).nullable(),
  "status": zod.enum(['Draft', 'Active', 'Hidden'])
}))
})


export const listServiceGroupsParams = zod.object({
  "shopId": zod.string().uuid()
})

export const listServiceGroupsResponseItem = zod.object({
  "id": zod.number(),
  "name": zod.string(),
  "slug": zod.string(),
  "description": zod.string().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "sortOrder": zod.number(),
  "isVisible": zod.boolean(),
  "serviceCount": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})
export const listServiceGroupsResponse = zod.array(listServiceGroupsResponseItem)


export const createServiceGroupParams = zod.object({
  "shopId": zod.string().uuid()
})

export const createServiceGroupBodySlugDefault = null;export const createServiceGroupBodyDescriptionDefault = null;export const createServiceGroupBodyImageAssetIdDefault = null;export const createServiceGroupBodyIsVisibleDefault = true;

export const createServiceGroupBody = zod.object({
  "name": zod.string(),
  "slug": zod.string().nullish(),
  "description": zod.string().nullish(),
  "imageAssetId": zod.string().uuid().nullish(),
  "isVisible": zod.boolean().default(createServiceGroupBodyIsVisibleDefault)
})


export const reorderServiceGroupsParams = zod.object({
  "shopId": zod.string().uuid()
})

export const reorderServiceGroupsBody = zod.object({
  "ids": zod.array(zod.number())
})

export const reorderServiceGroupsResponseItem = zod.object({
  "id": zod.number(),
  "name": zod.string(),
  "slug": zod.string(),
  "description": zod.string().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "sortOrder": zod.number(),
  "isVisible": zod.boolean(),
  "serviceCount": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})
export const reorderServiceGroupsResponse = zod.array(reorderServiceGroupsResponseItem)


export const updateServiceGroupParams = zod.object({
  "shopId": zod.string().uuid(),
  "groupId": zod.number()
})

export const updateServiceGroupBody = zod.object({
  "name": zod.string(),
  "slug": zod.string().nullable(),
  "description": zod.string().nullable(),
  "imageAssetId": zod.string().uuid().nullable(),
  "isVisible": zod.boolean()
})

export const updateServiceGroupResponse = zod.object({
  "id": zod.number(),
  "name": zod.string(),
  "slug": zod.string(),
  "description": zod.string().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "sortOrder": zod.number(),
  "isVisible": zod.boolean(),
  "serviceCount": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})


export const deleteServiceGroupParams = zod.object({
  "shopId": zod.string().uuid(),
  "groupId": zod.number()
})


export const getServiceGroupUsagesParams = zod.object({
  "shopId": zod.string().uuid(),
  "groupId": zod.number()
})

export const getServiceGroupUsagesResponseItem = zod.object({
  "pageId": zod.string().uuid(),
  "pageTitle": zod.string(),
  "where": zod.enum(['Draft', 'Published'])
})
export const getServiceGroupUsagesResponse = zod.array(getServiceGroupUsagesResponseItem)


export const listServicesParams = zod.object({
  "shopId": zod.string().uuid()
})

export const listServicesResponseItem = zod.object({
  "id": zod.string().uuid(),
  "groupId": zod.number().nullable(),
  "name": zod.string(),
  "slug": zod.string(),
  "shortDescription": zod.string().nullable(),
  "description": zod.string().nullable(),
  "priceFrom": zod.number().nullable(),
  "priceTo": zod.number().nullable(),
  "priceNote": zod.string().nullable(),
  "durationMinutes": zod.number().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "detailPageId": zod.string().uuid().nullable(),
  "status": zod.enum(['Draft', 'Active', 'Hidden']),
  "isFeatured": zod.boolean(),
  "sortOrder": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})
export const listServicesResponse = zod.array(listServicesResponseItem)


export const createServiceParams = zod.object({
  "shopId": zod.string().uuid()
})

export const createServiceBodySlugDefault = null;export const createServiceBodyGroupIdDefault = null;export const createServiceBodyShortDescriptionDefault = null;export const createServiceBodyDescriptionDefault = null;export const createServiceBodyPriceFromDefault = null;export const createServiceBodyPriceToDefault = null;export const createServiceBodyPriceNoteDefault = null;export const createServiceBodyDurationMinutesDefault = null;export const createServiceBodyImageAssetIdDefault = null;export const createServiceBodyDetailPageIdDefault = null;export const createServiceBodyIsFeaturedDefault = false;

export const createServiceBody = zod.object({
  "name": zod.string(),
  "status": zod.enum(['Draft', 'Active', 'Hidden']),
  "slug": zod.string().nullish(),
  "groupId": zod.number().nullish(),
  "shortDescription": zod.string().nullish(),
  "description": zod.string().nullish(),
  "priceFrom": zod.number().nullish(),
  "priceTo": zod.number().nullish(),
  "priceNote": zod.string().nullish(),
  "durationMinutes": zod.number().nullish(),
  "imageAssetId": zod.string().uuid().nullish(),
  "detailPageId": zod.string().uuid().nullish(),
  "isFeatured": zod.boolean().optional()
})


export const getOwnerServiceBindingDataParams = zod.object({
  "shopId": zod.string().uuid()
})

export const getOwnerServiceBindingDataResponse = zod.object({
  "groups": zod.array(zod.object({
  "id": zod.number(),
  "name": zod.string(),
  "slug": zod.string(),
  "description": zod.string().nullable(),
  "image": zod.object({
  "assetId": zod.string().uuid(),
  "altText": zod.string().nullable(),
  "derivatives": zod.array(zod.object({
  "id": zod.string().uuid(),
  "preset": zod.string(),
  "storageKey": zod.string(),
  "width": zod.number(),
  "height": zod.number()
}))
}).nullable(),
  "sortOrder": zod.number()
})),
  "services": zod.array(zod.object({
  "id": zod.string().uuid(),
  "groupId": zod.number().nullable(),
  "name": zod.string(),
  "slug": zod.string(),
  "shortDescription": zod.string().nullable(),
  "description": zod.string().nullable(),
  "priceFrom": zod.number().nullable(),
  "priceTo": zod.number().nullable(),
  "priceNote": zod.string().nullable(),
  "durationMinutes": zod.number().nullable(),
  "image": zod.object({
  "assetId": zod.string().uuid(),
  "altText": zod.string().nullable(),
  "derivatives": zod.array(zod.object({
  "id": zod.string().uuid(),
  "preset": zod.string(),
  "storageKey": zod.string(),
  "width": zod.number(),
  "height": zod.number()
}))
}).nullable(),
  "isFeatured": zod.boolean(),
  "sortOrder": zod.number(),
  "createdAt": zod.string().datetime({}),
  "detailPage": zod.object({
  "pageId": zod.string().uuid()
}).nullable(),
  "status": zod.enum(['Draft', 'Active', 'Hidden'])
}))
})


export const reorderServicesParams = zod.object({
  "shopId": zod.string().uuid()
})

export const reorderServicesBody = zod.object({
  "ids": zod.array(zod.string().uuid())
})

export const reorderServicesResponseItem = zod.object({
  "id": zod.string().uuid(),
  "groupId": zod.number().nullable(),
  "name": zod.string(),
  "slug": zod.string(),
  "shortDescription": zod.string().nullable(),
  "description": zod.string().nullable(),
  "priceFrom": zod.number().nullable(),
  "priceTo": zod.number().nullable(),
  "priceNote": zod.string().nullable(),
  "durationMinutes": zod.number().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "detailPageId": zod.string().uuid().nullable(),
  "status": zod.enum(['Draft', 'Active', 'Hidden']),
  "isFeatured": zod.boolean(),
  "sortOrder": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})
export const reorderServicesResponse = zod.array(reorderServicesResponseItem)


export const updateServiceParams = zod.object({
  "shopId": zod.string().uuid(),
  "serviceId": zod.string().uuid()
})

export const updateServiceBodySlugDefault = null;export const updateServiceBodyGroupIdDefault = null;export const updateServiceBodyShortDescriptionDefault = null;export const updateServiceBodyDescriptionDefault = null;export const updateServiceBodyPriceFromDefault = null;export const updateServiceBodyPriceToDefault = null;export const updateServiceBodyPriceNoteDefault = null;export const updateServiceBodyDurationMinutesDefault = null;export const updateServiceBodyImageAssetIdDefault = null;export const updateServiceBodyDetailPageIdDefault = null;export const updateServiceBodyIsFeaturedDefault = false;

export const updateServiceBody = zod.object({
  "name": zod.string(),
  "status": zod.enum(['Draft', 'Active', 'Hidden']),
  "slug": zod.string().nullish(),
  "groupId": zod.number().nullish(),
  "shortDescription": zod.string().nullish(),
  "description": zod.string().nullish(),
  "priceFrom": zod.number().nullish(),
  "priceTo": zod.number().nullish(),
  "priceNote": zod.string().nullish(),
  "durationMinutes": zod.number().nullish(),
  "imageAssetId": zod.string().uuid().nullish(),
  "detailPageId": zod.string().uuid().nullish(),
  "isFeatured": zod.boolean().optional()
})

export const updateServiceResponse = zod.object({
  "id": zod.string().uuid(),
  "groupId": zod.number().nullable(),
  "name": zod.string(),
  "slug": zod.string(),
  "shortDescription": zod.string().nullable(),
  "description": zod.string().nullable(),
  "priceFrom": zod.number().nullable(),
  "priceTo": zod.number().nullable(),
  "priceNote": zod.string().nullable(),
  "durationMinutes": zod.number().nullable(),
  "image": zod.object({
  "id": zod.string().uuid(),
  "storageKey": zod.string(),
  "mimeType": zod.string(),
  "width": zod.number(),
  "height": zod.number(),
  "sizeBytes": zod.number(),
  "altText": zod.string().nullable(),
  "focalPointX": zod.number(),
  "focalPointY": zod.number(),
  "originalFileName": zod.string().nullable(),
  "folder": zod.string().nullable(),
  "isInLibrary": zod.boolean(),
  "preset": zod.string().nullable(),
  "sourceAssetId": zod.string().uuid().nullable(),
  "createdAt": zod.string().datetime({})
}).nullable(),
  "detailPageId": zod.string().uuid().nullable(),
  "status": zod.enum(['Draft', 'Active', 'Hidden']),
  "isFeatured": zod.boolean(),
  "sortOrder": zod.number(),
  "createdAt": zod.string().datetime({}),
  "updatedAt": zod.string().datetime({}).nullable()
})


export const deleteServiceParams = zod.object({
  "shopId": zod.string().uuid(),
  "serviceId": zod.string().uuid()
})


export const getServiceUsagesParams = zod.object({
  "shopId": zod.string().uuid(),
  "serviceId": zod.string().uuid()
})

export const getServiceUsagesResponseItem = zod.object({
  "pageId": zod.string().uuid(),
  "pageTitle": zod.string(),
  "where": zod.enum(['Draft', 'Published'])
})
export const getServiceUsagesResponse = zod.array(getServiceUsagesResponseItem)
