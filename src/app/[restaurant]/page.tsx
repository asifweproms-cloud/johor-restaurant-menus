import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { getRestaurantMenu } from '@/lib/menu-data';
import { isRestaurantSlug } from '@/lib/restaurants';
import { RestaurantMenu } from '@/components/menu/restaurant-menu';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{restaurant:string}>}){
 const {restaurant:slug}=await params;
 if(!isRestaurantSlug(slug)) notFound();
 const data=await getRestaurantMenu(slug);
 if(!data) notFound();
 const base=(process.env.NEXT_PUBLIC_BASE_URL||'http://localhost:3000').replace(/\/$/,'');
 const qrDataUrl=await QRCode.toDataURL(`${base}/${slug}`,{width:512,margin:1});
 return <RestaurantMenu {...data} qrDataUrl={qrDataUrl}/>;
}
