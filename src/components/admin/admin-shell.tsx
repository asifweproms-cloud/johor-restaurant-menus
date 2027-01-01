"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, QrCode, UtensilsCrossed, ExternalLink, CalendarCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronsUpDown } from 'lucide-react';
const links=[{href:'/admin',label:'Dashboard',icon:LayoutDashboard},{href:'/admin/menu',label:'Menu items',icon:UtensilsCrossed},{href:'/admin/qr',label:'QR codes',icon:QrCode},{href:'/admin/reservations',label:'Reservations',icon:CalendarCheck}];
export function AdminShell({children}:{children:React.ReactNode}){
 const path=usePathname(); const router=useRouter();
 if(path==='/admin/login') return <>{children}</>;
 const logout=async()=>{ await fetch('/api/admin/logout',{method:'POST'}); router.push('/admin/login'); router.refresh(); };
 return <div className="min-h-dvh bg-zinc-950 lg:grid lg:grid-cols-[260px_1fr]">
  <aside className="border-b border-white/10 p-5 lg:border-b-0 lg:border-r">
   <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-amber-400">Admin only</p>
   <h1 className="mt-1 font-sans font-bold tracking-tight text-2xl text-white">Restaurant Menus</h1>
   <p className="text-xs text-zinc-500">Johor Bahru · prices & dishes</p>
   <nav className="mt-6 flex gap-2 lg:flex-col">
    {links.map(l=>{const Icon=l.icon; const active=path===l.href; return (
     <Link key={l.href} href={l.href} className={cn('flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold',active?'bg-amber-500 text-black':'text-zinc-300 hover:bg-white/10')}>
      <Icon className="h-4 w-4"/>{l.label}</Link>);})}
   </nav>
   <Separator className="my-6"/>
   <DropdownMenu>
    <DropdownMenuTrigger className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-semibold text-zinc-200 outline-none hover:bg-white/10">
      Admin account <ChevronsUpDown className="h-4 w-4 text-zinc-500"/>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-56">
      <DropdownMenuLabel>Signed in as admin</DropdownMenuLabel>
      <DropdownMenuSeparator/>
      <DropdownMenuItem asChild><Link href="/"><ExternalLink className="h-4 w-4"/> View site</Link></DropdownMenuItem>
      <DropdownMenuItem onSelect={logout}><LogOut className="h-4 w-4"/> Log out</DropdownMenuItem>
    </DropdownMenuContent>
   </DropdownMenu>
  </aside>
  <div className="min-w-0 p-5 sm:p-8">{children}</div>
 </div>;
}
