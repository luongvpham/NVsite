import { setupServer } from 'msw/node';
import { getCatalogMock, getIdentityMock, getMediaMock, getShopMock, getWebsiteMock } from '@vsite/api-sdk/mocks';

// Handler mặc định sinh từ contract (faker-based) — test override bằng server.use() khi cần
// state thật (vd. shop vừa tạo phải xuất hiện trong danh sách).
export const server = setupServer(...getIdentityMock(), ...getShopMock(), ...getMediaMock(), ...getWebsiteMock(), ...getCatalogMock());
