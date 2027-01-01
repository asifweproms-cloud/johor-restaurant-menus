import { db } from './db';
export async function getRestaurantMenu(slug: string) {
  const restaurant = await db.restaurant.findUnique({ where: { slug } });
  if (!restaurant) return null;
  const [food, beverage] = await Promise.all([
    db.menuItem.findMany({ where: { restaurantId: restaurant.id, menuType: 'food', visible: true },
      include: { category: true }, orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }] }),
    db.menuItem.findMany({ where: { restaurant: { slug: 'drinks' }, menuType: 'beverage', visible: true },
      include: { category: true }, orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }] }),
  ]);
  const map = (items: typeof food) => items.map(i => ({
    id: i.id, number: i.number, name: i.name, description: i.description,
    priceLabel: i.priceTbc ? null : i.priceLabel, category: i.category.name,
    signature: i.signature, imageUrl: i.imageUrl }));
  return { restaurant: { slug: restaurant.slug, name: restaurant.name, subtitle: restaurant.subtitle,
      cuisine: restaurant.cuisine, accent: restaurant.accent, deep: restaurant.deep,
      heroImage: restaurant.heroImage, logoImage: restaurant.logoImage },
    food: map(food), beverage: map(beverage) };
}
