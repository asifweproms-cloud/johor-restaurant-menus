import QRCode from 'qrcode';
import { db } from '@/lib/db';
import { QrCards } from '@/components/admin/qr-cards';
export const dynamic='force-dynamic';
export default async function Page(){
 const base=(process.env.NEXT_PUBLIC_BASE_URL||'http://localhost:3000').replace(/\/$/,'');
 const restaurants=await db.restaurant.findMany({where:{isShared:false},orderBy:{sortOrder:'asc'}});
 const cards=await Promise.all(restaurants.map(async r=>{
  const url=`${base}/${r.slug}`;
  return {slug:r.slug,name:r.name,url,dataUrl:await QRCode.toDataURL(url,{width:1024,margin:2})};
 }));
 return <div>
  <h1 className="font-sans font-bold tracking-tight text-3xl text-white">QR codes</h1>
  <p className="mt-1 max-w-2xl text-sm text-zinc-400">One link and one QR code for each restaurant. QR codes use <code className="text-amber-300">NEXT_PUBLIC_BASE_URL</code> ({base}) — set it to the real domain before printing.</p>
  <QrCards cards={cards}/>
 </div>;
}
