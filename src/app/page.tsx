import Link from 'next/link';
import Image from 'next/image';
import { db } from '@/lib/db';
import { ArrowRight, Lock } from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Home(){
 const restaurants=await db.restaurant.findMany({where:{isShared:false},orderBy:{sortOrder:'asc'},include:{_count:{select:{items:true}}}});
 const drinks=await db.menuItem.count({where:{restaurant:{slug:'drinks'}}});
 return <main className="min-h-dvh bg-zinc-950 px-5 py-14">
  <div className="mx-auto max-w-6xl">
   <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-amber-400">Johor Bahru · Malaysia</p>
   <h1 className="mt-3 font-sans font-bold tracking-tight text-4xl font-bold text-white sm:text-6xl">Three restaurants,<br/>one destination.</h1>
   <p className="mt-4 max-w-2xl text-zinc-400">QR menus for Singgah Selalu, Bundoo Khan and Al Tarbouch — {drinks} shared beverages included in every menu. Draft menus for testing; reference photos, final photos before go-live.</p>
   <div className="mt-10 grid gap-5 md:grid-cols-3">
    {restaurants.map(r=>(
     <Link key={r.slug} href={`/${r.slug}`} className="group overflow-hidden rounded-[2rem] bg-zinc-900 ring-1 ring-white/10 transition hover:-translate-y-1">
      <div className="relative h-56"><Image src={r.heroImage} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105"/>
       <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent"/></div>
      <div className="p-6">
       <h2 className="font-sans font-bold tracking-tight text-3xl text-white">{r.name}</h2>
       <p className="mt-1 text-sm text-zinc-400">{r.cuisine}</p>
       <p className="mt-4 flex items-center gap-2 text-sm font-bold" style={{color:r.accent}}>{r._count.items} dishes · View menu <ArrowRight className="h-4 w-4"/></p>
      </div></Link>))}
   </div>
   <Link href="/admin" className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white"><Lock className="h-4 w-4"/> Admin login</Link>
  </div></main>;
}
