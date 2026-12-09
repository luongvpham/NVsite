/**
 * Các chiều "recipe" của một phong cách (WEBSITE-011, #128). Tập đóng: giá trị đầu tiên là mặc định khi gặp giá trị lạ.
 * Ba chiều còn lại của 12 (colorMood, shape, depth) nằm trong `tokens` của profile, không ở đây.
 */
export const RECIPE_DIMENSIONS = {
  headingWeight: ['light', 'regular', 'semibold', 'bold'],
  headingCase: ['normal', 'uppercase'],
  tracking: ['tight', 'normal', 'wide'],
  heading: ['plain', 'eyebrow', 'rule'],
  button: ['solid', 'pill', 'outline', 'underline'],
  card: ['flat', 'bordered', 'elevated', 'filled'],
  media: ['plain', 'rounded', 'arch', 'framed'],
  density: ['compact', 'normal', 'airy'],
  ornament: ['none', 'line'],
  motion: ['none', 'subtle'],
  contrast: ['soft', 'normal', 'high'],
} as const;

export type RecipeDimension = keyof typeof RECIPE_DIMENSIONS;
export type RecipeValue<K extends RecipeDimension> = (typeof RECIPE_DIMENSIONS)[K][number];
export type Recipe = { [K in RecipeDimension]: RecipeValue<K> };
