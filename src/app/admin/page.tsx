import Link from 'next/link';
import { db } from '@/lib/db';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
export const dynamic='force-dynamic';
export default async function Dashboard(){
 const restaurants=await db.restaurant.findMany({orderBy:{sortOrder:'asc'},include:{_count:{select:{items:true,categories:true}}}});
 const [total,tbc,hidden,recent]=await Promise.all([
  db.menuItem.count(), db.menuItem.count({where:{priceTbc:true}}), db.menuItem.count({where:{visible:false}}),
  db.menuItem.findMany({orderBy:{updatedAt:'desc'},take:6,include:{restaurant:true}})]);
 return <div>
  <h1 className="font-sans font-bold tracking-tight text-3xl text-white">Dashboard</h1>
  <p className="mt-1 text-sm text-zinc-400">Dishes and prices are changed here by admin only. Customer menus are read-only.</p>
  <div className="mt-6 grid gap-4 sm:grid-cols-3">
   {[['Total items',total],['Without price (TBC)',tbc],['Hidden items',hidden]].map(([label,value])=>(
    <Card key={label}><CardHeader><p className="text-xs font-bold uppercase tracking-wider text-zinc-500">{label}</p></CardHeader>
     <CardContent><p className="font-sans font-bold tracking-tight text-4xl text-white">{value}</p></CardContent></Card>))}
  </div>
  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
   {restaurants.map(r=>(
    <Card key={r.slug} className="p-6">
     <h2 className="font-sans font-bold tracking-tight text-xl text-white">{r.name} {r.isShared && <Badge variant="secondary">shared</Badge>}</h2>
     <p className="mt-1 text-sm text-zinc-400">{r._count.items} items · {r._count.categories} categories</p>
     <Link href={`/admin/menu?restaurant=${r.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-amber-400">Manage <ArrowRight className="h-4 w-4"/></Link>
    </Card>))}
  </div>
  <h2 className="mt-10 font-sans font-bold tracking-tight text-2xl text-white">Recently updated</h2>
  <div className="mt-3 overflow-hidden rounded-3xl border border-white/10">
   {recent.map(i=>(
    <div key={i.id} className="flex items-center justify-between gap-4 border-b border-white/5 bg-zinc-900 px-5 py-3.5 last:border-0">
     <div className="min-w-0"><p className="truncate font-semibold text-white">{i.name}</p>
      <p className="text-xs text-zinc-500">{i.restaurant.name} · {i.menuType}</p></div>
     <p className="shrink-0 font-bold text-amber-400">{i.priceTbc?'No price':i.priceLabel}</p>
    </div>))}
  </div>
 </div>;
}
