import { db } from '@/lib/db';
import { MenuManager } from '@/components/admin/menu-manager';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{restaurant?:string}>}){
 const {restaurant}=await searchParams;
 const [items,categories]=await Promise.all([
  db.menuItem.findMany({include:{restaurant:true,category:true},orderBy:[{restaurant:{sortOrder:'asc'}},{sortOrder:'asc'}]}),
  db.category.findMany({include:{restaurant:true},orderBy:[{restaurant:{sortOrder:'asc'}},{sortOrder:'asc'}]})]);
 return <MenuManager initialRestaurant={restaurant??'all'}
  items={items.map(i=>({id:i.id,number:i.number,name:i.name,description:i.description,priceLabel:i.priceLabel,priceTbc:i.priceTbc,menuType:i.menuType,visible:i.visible,signature:i.signature,restaurant:{slug:i.restaurant.slug,name:i.restaurant.name},category:{id:i.category.id,name:i.category.name}}))}
  categories={categories.map(c=>({id:c.id,name:c.name,menuType:c.menuType,restaurantSlug:c.restaurant.slug}))}/>;
}
