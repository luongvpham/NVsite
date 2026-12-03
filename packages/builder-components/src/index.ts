export * from '../meta/manifest-schema';
export * from '../meta/prop-kinds';
export * from '../meta/value-shapes';
export * from '../generated/component-types';
export { registryMap } from '../generated/registry-map';
export { propertyPanel } from '../generated/property-panel';
// Luật + schema cho Operations Engine / editor (WEBSITE-002): vỏ cây và theme tokens (Zod), luật op theo type,
// làm sạch richText và kiểm link — một nguồn với bộ fixture dùng chung.
export { opRules } from '../generated/op-rules';
export { default as treeRules } from '../generated/tree-rules.json';
export { getPropsSchema } from './props-schemas';
export { componentManifests } from './manifests';
export { NODE_ID_PATTERN, themeTokensSchema, treeEnvelopeSchema, siteSnapshotSchema } from '../meta/envelope-schema';
export type {
  SiteNavigationChildItem,
  SiteNavigationGrandchildItem,
  SiteNavigationItem,
  SiteNavigationKey,
  SiteSnapshot,
} from '../meta/envelope-schema';
export { isSafeLinkUrl } from './link-url';
export { sanitizeRichText } from './sanitize-html';
export * from './inspector/Inspector';
export * from './inspector/path-utils';
export * from './inspector/types';
export * from './context';
export * from './site-url';
export * from './site-navigation';
export * from './binding/types';
export * from './binding/filters';
export * from './binding/images';
export * from './binding/resolve-binding';
export * from './service-price';
export * from './inspector/BindingBuilder';
// Primitives khung giao diện (WEBSITE-010, #124, #125): BlockShell + bộ khung cho khối; ChromeShell/Container cho SiteLayout.
export * from './primitives';
