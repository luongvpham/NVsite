import { elegant } from './elegant';
import { modern } from './modern';
import type { StyleId, StyleProfile } from './profile';

export * from './dimensions';
export * from './profile';
export * from './resolve-design';
export { elegant, modern };

export const STYLE_PROFILES: Record<StyleId, StyleProfile> = { elegant, modern };
