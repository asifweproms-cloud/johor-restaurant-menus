export const RESTAURANT_SLUGS = ['singgah-selalu','bundoo-khan','al-tarbouch'] as const;
export type RestaurantSlug = typeof RESTAURANT_SLUGS[number];
export const isRestaurantSlug = (s: string): s is RestaurantSlug => (RESTAURANT_SLUGS as readonly string[]).includes(s);
