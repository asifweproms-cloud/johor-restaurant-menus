"use client";
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
function printCard(c:{name:string;url:string;dataUrl:string}){
 const w=window.open('','_blank','width=520,height=720'); if(!w) return;
 w.document.write(`<html><head><title>${c.name} \u2014 Scan for Menu</title><style>body{font-family:system-ui,sans-serif;text-align:center;padding:48px 24px;color:#111}h1{font-size:34px;margin:0 0 6px}p{color:#555;margin:4px 0}img{width:340px;height:340px;margin:28px auto 12px;display:block}.scan{font-size:20px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}</style></head><body><h1>${c.name}</h1><p>Johor Bahru, Malaysia</p><img src="${c.dataUrl}" alt="QR code"/><p class="scan">Scan for Menu</p><p>${c.url}</p><script>window.onload=()=>window.print()<\/script></body></html>`);
 w.document.close();
}
export function QrCards({cards}:{cards:{slug:string;name:string;url:string;dataUrl:string}[]}){
 return <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
  {cards.map(c=>(
   <div key={c.slug} className="rounded-[2rem] border border-white/10 bg-zinc-900 p-6 text-center">
    <h2 className="font-sans font-bold tracking-tight text-2xl text-white">{c.name}</h2>
    <p className="mt-1 break-all text-xs text-zinc-500">{c.url}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={c.dataUrl} alt={`QR code for ${c.name}`} className="mx-auto mt-5 w-52 rounded-3xl bg-white p-3"/>
    <div className="mt-5 flex flex-wrap justify-center gap-2">
     <Button asChild><a href={c.dataUrl} download={`${c.slug}-qr.png`}><Download className="h-4 w-4"/> Download PNG</a></Button>
     <Button variant="outline" onClick={()=>printCard(c)}><Printer className="h-4 w-4"/> Print table card</Button>
    </div>
    <p className="mt-3 text-xs text-zinc-500">Print-ready 1024px PNG — table / counter ke liye.</p>
   </div>))}
 </div>;
}
