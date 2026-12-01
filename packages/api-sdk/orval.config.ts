import { defineConfig } from 'orval';

const header = () => ['GENERATED — DO NOT EDIT (pnpm gen:api)'];

// Input luôn là contract ĐÃ DUYỆT (contracts/openapi/{module}.v{n}.json), không bao giờ .staging/.
export default defineConfig({
  identity: {
    input: '../../contracts/openapi/identity.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/identity/identity.ts',
      schemas: 'src/generated/identity/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  identityZod: {
    input: '../../contracts/openapi/identity.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/identity/identity.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
  shop: {
    input: '../../contracts/openapi/shop.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/shop/shop.ts',
      schemas: 'src/generated/shop/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  shopZod: {
    input: '../../contracts/openapi/shop.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/shop/shop.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
  platform: {
    input: '../../contracts/openapi/platform.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/platform/platform.ts',
      schemas: 'src/generated/platform/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  platformZod: {
    input: '../../contracts/openapi/platform.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/platform/platform.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
  media: {
    input: '../../contracts/openapi/media.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/media/media.ts',
      schemas: 'src/generated/media/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  mediaZod: {
    input: '../../contracts/openapi/media.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/media/media.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
  website: {
    input: '../../contracts/openapi/website.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/website/website.ts',
      schemas: 'src/generated/website/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  websiteZod: {
    input: '../../contracts/openapi/website.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/website/website.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
  // CATALOG-001 — dịch vụ + nhóm dịch vụ + dữ liệu bind (#119).
  catalog: {
    input: '../../contracts/openapi/catalog.v1.json',
    output: {
      mode: 'tags-split',
      target: 'src/generated/catalog/catalog.ts',
      schemas: 'src/generated/catalog/model',
      client: 'react-query',
      mock: { type: 'msw' },
      override: {
        mutator: {
          path: './src/mutator/axios-instance.ts',
          name: 'customInstance',
        },
        header,
      },
    },
  },
  catalogZod: {
    input: '../../contracts/openapi/catalog.v1.json',
    output: {
      mode: 'single',
      target: 'src/generated/catalog/catalog.zod.ts',
      client: 'zod',
      override: { header },
    },
  },
});
