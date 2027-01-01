import { PrismaClient } from '@prisma/client';
import seed from './seed-data.json';
import manifest from '../src/lib/image-manifest.json';
const db = new PrismaClient();
type Item = { number:number; category:string; name:string; price_label:string|null; price_tbc:boolean; description:string; menu_type:string };
const META: Record<string,{cuisine:string;accent:string;deep:string;hero:string;logo:string|null;order:number}> = {
 'singgah-selalu': { cuisine:'Seafood Restaurant', accent:'#e4572e', deep:'#0a2540', hero:'/images/singgah-selalu/img-001-001.jpg', logo:'/images/singgah-selalu/img-001-000.jpg', order:1 },
 'bundoo-khan': { cuisine:'Pakistani & Indian Royal Fine Dining · Since 1948', accent:'#d4a017', deep:'#0d2b1d', hero:'/images/bundoo-khan/img-001-002.jpg', logo:'/images/bundoo-khan/logo.png', order:2 },
 'al-tarbouch': { cuisine:'Turkish & Middle Eastern Fine Dining · مطعم طربوش', accent:'#c0392b', deep:'#160b0b', hero:'/images/al-tarbouch/img-001-002.jpg', logo:'/images/al-tarbouch/logo.png', order:3 },
 'drinks': { cuisine:'Shared Beverage Menu', accent:'#d4a017', deep:'#10231a', hero:'/images/drinks/img-002-005.jpg', logo:null, order:4 },
};
async function main(){
  for (const [slug, data] of Object.entries(seed as Record<string,{name:string;subtitle:string;items:Item[]}>)) {
    const m = META[slug];
    const restaurant = await db.restaurant.upsert({ where:{slug},
      update:{ name:data.name, subtitle:data.subtitle, cuisine:m.cuisine, accent:m.accent, deep:m.deep, heroImage:m.hero, logoImage:m.logo, isShared:slug==='drinks', sortOrder:m.order },
      create:{ slug, name:data.name, subtitle:data.subtitle, cuisine:m.cuisine, accent:m.accent, deep:m.deep, heroImage:m.hero, logoImage:m.logo, isShared:slug==='drinks', sortOrder:m.order }});
    const images = (manifest as Record<string,string[]>)[slug].filter(f=>f.endsWith('.jpg'));
    const catOrder = new Map<string,number>(); const catImages = new Map<string,string>();
    for (const it of data.items) if(!catOrder.has(it.category)){ catOrder.set(it.category, catOrder.size); catImages.set(it.category, images[catOrder.size % images.length]); }
    for (const [name, order] of catOrder) {
      const menuType = slug==='drinks' ? 'beverage' : 'food'; // Al Tarbouch Traditional Beverages stay in Food per PDF
      await db.category.upsert({ where:{ restaurantId_menuType_name:{ restaurantId:restaurant.id, menuType, name } },
        update:{ sortOrder:order, imageUrl:catImages.get(name) },
        create:{ name, menuType, sortOrder:order, imageUrl:catImages.get(name), restaurantId:restaurant.id }});
    }
    let idx=0;
    for (const it of data.items) {
      const menuType = slug==='drinks' ? 'beverage' : 'food';
      const category = await db.category.findUniqueOrThrow({ where:{ restaurantId_menuType_name:{ restaurantId:restaurant.id, menuType, name:it.category }}});
      const existing = await db.menuItem.findFirst({ where:{ restaurantId:restaurant.id, number:it.number, menuType }});
      const payload = { number:it.number, name:it.name, description:it.description,
        priceLabel: it.price_tbc ? null : it.price_label, priceTbc: it.price_tbc, menuType,
        signature: /signature|royal|chef/i.test(it.name), imageUrl: images[idx % images.length],
        sortOrder: it.number, categoryId: category.id, restaurantId: restaurant.id };
      if (existing) await db.menuItem.update({ where:{id:existing.id}, data:payload });
      else await db.menuItem.create({ data:payload });
      idx++;
    }
    console.log(slug, data.items.length);
  }
  console.log('TOTAL', await db.menuItem.count());
}
main().finally(()=>db.$disconnect());
