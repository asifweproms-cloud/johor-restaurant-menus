// In-memory fallback data layer built from the verified seed JSON.
// Used on Vercel (serverless, no persistent SQLite) so customer menus
// always render all 508 items. Admin edits work in-memory per instance
// but do NOT persist across deployments/restarts — connect Postgres/
// Supabase (see README) for persistent admin edits. Local dev keeps
// using Prisma + SQLite unless DATA_SOURCE=seed.
import seed from '../../prisma/seed-data.json';
import manifest from './image-manifest.json';

type SeedItem = { number: number; category: string; name: string; price_label: string | null; price_tbc: boolean; description: string; menu_type: string };
const META: Record<string, { cuisine: string; accent: string; deep: string; hero: string; logo: string | null; order: number }> = {
  'singgah-selalu': { cuisine: 'Seafood Restaurant', accent: '#cf6a4a', deep: '#081c30', hero: '/images/singgah-selalu/img-001-001.jpg', logo: '/images/singgah-selalu/img-001-000.jpg', order: 1 },
  'bundoo-khan': { cuisine: 'Pakistani & Indian Royal Fine Dining · Since 1948', accent: '#c19a3d', deep: '#0b241a', hero: '/images/bundoo-khan/img-015-047.jpg', logo: '/images/bundoo-khan/logo.png', order: 2 },
  'al-tarbouch': { cuisine: 'Turkish & Middle Eastern Fine Dining · مطعم طربوش', accent: '#a63a3a', deep: '#140a0c', hero: '/images/al-tarbouch/img-001-002.jpg', logo: '/images/al-tarbouch/logo.png', order: 3 },
  'drinks': { cuisine: 'Shared Beverage Menu', accent: '#d4a017', deep: '#10231a', hero: '/images/drinks/img-002-005.jpg', logo: null, order: 4 },
};

const now = new Date();
type Restaurant = { id: string; slug: string; name: string; subtitle: string; cuisine: string; accent: string; deep: string; heroImage: string; logoImage: string | null; isShared: boolean; sortOrder: number; createdAt: Date; updatedAt: Date };
type Category = { id: string; name: string; menuType: string; sortOrder: number; imageUrl: string | null; restaurantId: string };
type Item = { id: string; number: number; name: string; description: string; priceLabel: string | null; priceTbc: boolean; menuType: string; visible: boolean; signature: boolean; imageUrl: string | null; sortOrder: number; restaurantId: string; categoryId: string; createdAt: Date; updatedAt: Date };

const restaurants: Restaurant[] = [];
const categories: Category[] = [];
const items: Item[] = [];

for (const [slug, data] of Object.entries(seed as Record<string, { name: string; subtitle: string; items: SeedItem[] }>)) {
  const m = META[slug];
  const restaurant: Restaurant = { id: `rest-${slug}`, slug, name: data.name, subtitle: data.subtitle, cuisine: m.cuisine, accent: m.accent, deep: m.deep, heroImage: m.hero, logoImage: m.logo, isShared: slug === 'drinks', sortOrder: m.order, createdAt: now, updatedAt: now };
  restaurants.push(restaurant);
  // Dish photos only: never cover/logo page (page 001) or hero/logo files.
  const images = ((manifest as Record<string, string[]>)[slug] ?? []).filter(f =>
    f.endsWith('.jpg') && !f.includes('/img-001-') && f !== m.hero && f !== m.logo);
  const pageOf = (f: string) => { const mm = f.match(/img-(\d+)-/); return mm ? parseInt(mm[1], 10) : 0; };
  const catOrder = new Map<string, number>();
  for (const it of data.items) if (!catOrder.has(it.category)) catOrder.set(it.category, catOrder.size);
  const menuType = slug === 'drinks' ? 'beverage' : 'food';
  // Category photo pool: images from the PDF page(s) for that category
  // (drinks book: one category per page from page 2; others proportional).
  const poolFor = (order: number) => {
    if (slug === 'drinks') {
      const pool = images.filter(f => pageOf(f) === order + 2);
      if (pool.length) return pool;
    }
    const start = Math.floor((order / Math.max(catOrder.size, 1)) * images.length);
    const end = Math.max(start + 1, Math.floor(((order + 1) / Math.max(catOrder.size, 1)) * images.length));
    const pool = images.slice(start, end);
    return pool.length ? pool : images;
  };
  for (const [name, order] of catOrder) {
    const pool = poolFor(order);
    categories.push({ id: `cat-${slug}-${order}`, name, menuType, sortOrder: order, imageUrl: pool.length ? pool[0] : null, restaurantId: restaurant.id });
  }
  const catCount = new Map<string, number>();
  data.items.forEach((it) => {
    const order = catOrder.get(it.category) ?? 0;
    const pool = poolFor(order);
    const n = catCount.get(it.category) ?? 0; catCount.set(it.category, n + 1);
    const cat = categories.find(c => c.restaurantId === restaurant.id && c.name === it.category)!;
    items.push({
      id: `item-${slug}-${it.number}`, number: it.number, name: it.name, description: it.description,
      priceLabel: it.price_tbc ? null : it.price_label, priceTbc: it.price_tbc, menuType,
      visible: true, signature: /signature|royal|chef/i.test(it.name),
      imageUrl: pool.length ? pool[n % pool.length] : null,
      sortOrder: it.number, restaurantId: restaurant.id, categoryId: cat.id, createdAt: now, updatedAt: now,
    });
  });
}

const restById = (id: string) => restaurants.find(r => r.id === id)!;
const catById = (id: string) => categories.find(c => c.id === id)!;

type Where = Record<string, unknown> | undefined;
function matchItem(i: Item, where: Where): boolean {
  if (!where) return true;
  for (const [k, v] of Object.entries(where)) {
    if (k === 'restaurant') { if (restById(i.restaurantId).slug !== (v as { slug: string }).slug) return false; }
    else if ((i as unknown as Record<string, unknown>)[k] !== v) return false;
  }
  return true;
}
function sortBy<T>(rows: T[], orderBy: unknown, get: (row: T, key: string) => number | string | Date): T[] {
  const specs = (Array.isArray(orderBy) ? orderBy : orderBy ? [orderBy] : []) as Record<string, unknown>[];
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      for (const [key, dir] of Object.entries(spec)) {
        let av: number | string | Date, bv: number | string | Date;
        if (dir && typeof dir === 'object') { // nested e.g. {restaurant:{sortOrder:'asc'}} or {category:{sortOrder:'asc'}}
          const [subKey, subDir] = Object.entries(dir as Record<string, string>)[0];
          av = get(a, `${key}.${subKey}`); bv = get(b, `${key}.${subKey}`);
          const cmp = av < bv ? -1 : av > bv ? 1 : 0;
          if (cmp) return subDir === 'desc' ? -cmp : cmp;
        } else {
          av = get(a, key); bv = get(b, key);
          const cmp = av < bv ? -1 : av > bv ? 1 : 0;
          if (cmp) return dir === 'desc' ? -cmp : cmp;
        }
      }
    }
    return 0;
  });
}
const itemGet = (i: Item, key: string): number | string | Date => {
  if (key === 'restaurant.sortOrder') return restById(i.restaurantId).sortOrder;
  if (key === 'category.sortOrder') return catById(i.categoryId).sortOrder;
  return (i as unknown as Record<string, number | string | Date>)[key];
};
function withIncludes(i: Item, include?: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...i };
  if (include?.restaurant) out.restaurant = restById(i.restaurantId);
  if (include?.category) out.category = catById(i.categoryId);
  return out;
}

type Reservation = { id: string; restaurantSlug: string; partySize: number; date: string; time: string; name: string; phone: string; status: string; createdAt: Date };
const reservations: Reservation[] = [];

export const seedDb = {
  reservation: {
    async create({ data }: { data: Omit<Reservation, 'id' | 'status' | 'createdAt'> }) {
      const r: Reservation = { ...data, id: `res-${Date.now()}`, status: 'requested', createdAt: new Date() };
      reservations.unshift(r);
      return r;
    },
    async findMany(args: { orderBy?: unknown; take?: number } = {}) {
      const rows = sortBy(reservations, args.orderBy, (r, k) => (r as unknown as Record<string, Date>)[k]);
      return args.take ? rows.slice(0, args.take) : rows;
    },
    async count() { return reservations.length; },
  },
  restaurant: {
    async findUnique({ where }: { where: { slug: string } }) {
      return restaurants.find(r => r.slug === where.slug) ?? null;
    },
    async findMany(args: { where?: { isShared?: boolean }; orderBy?: unknown; include?: { _count?: { select: Record<string, boolean> } } } = {}) {
      let rows = restaurants.filter(r => args.where?.isShared === undefined || r.isShared === args.where.isShared);
      rows = sortBy(rows, args.orderBy, (r, k) => (r as unknown as Record<string, number>)[k]);
      return rows.map(r => args.include?._count
        ? { ...r, _count: { items: items.filter(i => i.restaurantId === r.id).length, categories: categories.filter(c => c.restaurantId === r.id).length } }
        : r);
    },
  },
  category: {
    async findMany(args: { include?: Record<string, unknown>; orderBy?: unknown } = {}) {
      const rows = sortBy(categories, args.orderBy, (c, k) => k === 'restaurant.sortOrder' ? restById(c.restaurantId).sortOrder : (c as unknown as Record<string, number>)[k]);
      return rows.map(c => args.include?.restaurant ? { ...c, restaurant: restById(c.restaurantId) } : c);
    },
  },
  menuItem: {
    async findMany(args: { where?: Where; include?: Record<string, unknown>; orderBy?: unknown; take?: number } = {}) {
      let rows = items.filter(i => matchItem(i, args.where));
      rows = sortBy(rows, args.orderBy, itemGet);
      if (args.take) rows = rows.slice(0, args.take);
      return rows.map(i => withIncludes(i, args.include));
    },
    async count(args: { where?: Where } = {}) {
      return items.filter(i => matchItem(i, args.where)).length;
    },
    async aggregate(args: { where?: Where }) {
      const rows = items.filter(i => matchItem(i, args.where));
      return { _max: { number: rows.length ? Math.max(...rows.map(i => i.number)) : null, sortOrder: rows.length ? Math.max(...rows.map(i => i.sortOrder)) : null } };
    },
    async create({ data }: { data: Partial<Item> & { restaurantId: string; categoryId: string } }) {
      const item: Item = {
        id: `item-new-${Date.now()}`, number: data.number ?? 0, name: data.name ?? '', description: data.description ?? '',
        priceLabel: data.priceLabel ?? null, priceTbc: data.priceTbc ?? false, menuType: data.menuType ?? 'food',
        visible: data.visible ?? true, signature: data.signature ?? false, imageUrl: data.imageUrl ?? null,
        sortOrder: data.sortOrder ?? 0, restaurantId: data.restaurantId, categoryId: data.categoryId,
        createdAt: new Date(), updatedAt: new Date(),
      };
      items.push(item);
      return item;
    },
    async update({ where, data }: { where: { id: string }; data: Partial<Item> }) {
      const item = items.find(i => i.id === where.id);
      if (!item) throw new Error('Item not found');
      Object.assign(item, data, { updatedAt: new Date() });
      return item;
    },
    async delete({ where }: { where: { id: string } }) {
      const idx = items.findIndex(i => i.id === where.id);
      if (idx < 0) throw new Error('Item not found');
      return items.splice(idx, 1)[0];
    },
  },
};
