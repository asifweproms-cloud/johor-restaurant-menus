"use client";
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function QrCards({cards}:{cards:{slug:string;name:string;url:string;dataUrl:string}[]}){
 return <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
  {cards.map(c=>(
   <div key={c.slug} className="rounded-[2rem] border border-white/10 bg-zinc-900 p-6 text-center">
    <h2 className="font-sans font-bold tracking-tight text-2xl text-white">{c.name}</h2>
    <p className="mt-1 break-all text-xs text-zinc-500">{c.url}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={c.dataUrl} alt={`QR code for ${c.name}`} className="mx-auto mt-5 w-52 rounded-3xl bg-white p-3"/>
    <Button asChild className="mt-5"><a href={c.dataUrl} download={`${c.slug}-qr.png`}><Download className="h-4 w-4"/> Download PNG</a></Button>
   </div>))}
 </div>;
}
