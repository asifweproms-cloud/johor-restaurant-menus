"use client";
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowUp, CalendarCheck, Check, ChevronRight, Globe, Instagram, Menu as MenuIcon, QrCode, Search, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';

export type Dish = { id:string; number:number; name:string; description:string; priceLabel:string|null; category:string; signature:boolean; imageUrl:string|null };
export type RestaurantInfo = { slug:string; name:string; subtitle:string; cuisine:string; accent:string; deep:string; heroImage:string; logoImage:string|null };

// Keyword-based ingredient avoidance. The draft PDFs contain no allergen
// data, so this hides dishes whose name/description mentions matching
// keywords — it is NOT certified allergen information.
const AVOID: Record<string,string[]> = {
  Dairy:['milk','cheese','butter','cream','yoghurt','yogurt','ghee'],
  Egg:['egg'], Gluten:['wheat','flour','bread','noodle','pasta'],
  Nuts:['nut','almond','cashew','peanut','pistachio'],
  Seafood:['fish','prawn','shrimp','crab','squid','mussel','oyster','scallop','lobster'],
  Sesame:['sesame'], Soy:['soy','tofu'],
};
export function RestaurantMenu({ restaurant, food, beverage, qrDataUrl }: { restaurant:RestaurantInfo; food:Dish[]; beverage:Dish[]; qrDataUrl:string }) {
  const [sheetOpen,setSheetOpen]=useState(false);
  const [drawerOpen,setDrawerOpen]=useState(false);
  const [type,setType]=useState<'food'|'beverage'>('food');
  const [query,setQuery]=useState('');
  const [activeCat,setActiveCat]=useState('');
  const [selected,setSelected]=useState<Dish|null>(null);
  const [visibleCats,setVisibleCats]=useState(2);
  const [showTop,setShowTop]=useState(false);
  const [filterOpen,setFilterOpen]=useState(false);
  const [avoid,setAvoid]=useState<string[]>([]);
  const [draftAvoid,setDraftAvoid]=useState<string[]>([]);
  const [privacyOpen,setPrivacyOpen]=useState(false);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [resOpen,setResOpen]=useState(false);
  const [resStep,setResStep]=useState(1);
  const [party,setParty]=useState(2);
  const [resForm,setResForm]=useState({date:'',time:'',name:'',phone:''});
  const [resDone,setResDone]=useState(false);
  const [resBusy,setResBusy]=useState(false);
  const [resError,setResError]=useState('');
  const items = type==='food'?food:beverage;
  const categories = useMemo(()=>[...new Set(items.map(i=>i.category))],[items]);
  const filtered = useMemo(()=>{
    const keywords = avoid.flatMap(a=>AVOID[a]??[]);
    return items.filter(i=>{
      const text=(i.name+' '+i.description+' '+i.category).toLowerCase();
      if(query.trim() && !text.includes(query.toLowerCase())) return false;
      if(keywords.some(k=>text.includes(k))) return false;
      return true;
    });
  },[items,query,avoid]);
  const catTiles = useMemo(()=> categories.map(c=>({name:c,image:items.find(i=>i.category===c)?.imageUrl??null})),[categories,items]);
  const grouped = useMemo(()=> categories.map(c=>({name:c, dishes:filtered.filter(i=>i.category===c)})).filter(g=>g.dishes.length),[categories,filtered]);
  const shownGroups = (query||avoid.length) ? grouped : grouped.slice(0,visibleCats);
  const accent = restaurant.accent;

  useEffect(()=>{ setVisibleCats(2); setActiveCat(categories[0]??''); },[type]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{
    const onScroll=()=>{ setShowTop(window.scrollY>700);
      if(window.innerHeight+window.scrollY>document.body.scrollHeight-1200) setVisibleCats(v=>Math.min(v+2,grouped.length)); };
    window.addEventListener('scroll',onScroll,{passive:true}); return ()=>window.removeEventListener('scroll',onScroll);
  },[grouped.length]);
  useEffect(()=>{
    const obs=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) setActiveCat(e.target.getAttribute('data-cat')??''); }),{rootMargin:'-30% 0px -60% 0px'});
    document.querySelectorAll('[data-cat]').forEach(el=>obs.observe(el)); return ()=>obs.disconnect();
  },[shownGroups.length,type,query]);

  const jump=(c:string)=>{ setVisibleCats(grouped.length); requestAnimationFrame(()=>setTimeout(()=>{
    document.getElementById('cat-'+c.replace(/[^a-z0-9]+/gi,'-'))?.scrollIntoView({behavior:'smooth',block:'start'}); },60)); };
  const choose=(t:'food'|'beverage')=>{ setType(t); setSheetOpen(false);
    setTimeout(()=>document.getElementById('menu')?.scrollIntoView({behavior:'smooth'}),80); };

  const submitReservation=async()=>{
    setResBusy(true); setResError('');
    try{
      const r=await fetch('/api/reservations',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({restaurantSlug:restaurant.slug,partySize:party,...resForm})});
      if(!r.ok) throw new Error('failed');
      setResDone(true);
    }catch{ setResError('Could not send your request. Please try again.'); }
    finally{ setResBusy(false); }
  };
  return <main className="min-h-dvh" style={{background:restaurant.deep, ['--accent' as string]:accent}}>
    <section className="relative flex min-h-dvh flex-col overflow-hidden">
      <div className="absolute inset-0"><Image src={restaurant.heroImage} alt="" fill priority sizes="100vw" className="kenburns object-cover"/></div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-black/90"/>
      <header className="relative z-10 flex items-center justify-between p-5">
        <button aria-label="Open menu drawer" onClick={()=>setDrawerOpen(true)} className="rounded-full bg-black/40 p-2.5 text-white backdrop-blur"><MenuIcon className="h-5 w-5"/></button>
        <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"><Globe className="h-3.5 w-3.5"/> English{restaurant.slug==='al-tarbouch'?' · العربية':''}</span>
      </header>
      <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:'easeOut'}} className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {restaurant.logoImage && <Image src={restaurant.logoImage} alt={`${restaurant.name} logo`} width={220} height={160} className="mb-5 max-h-36 w-auto rounded-2xl object-contain drop-shadow-2xl"/>}
        <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{color:accent}}>Johor Bahru · Malaysia</p>
        <h1 className="mt-3 font-serif text-5xl font-bold leading-tight text-white sm:text-7xl">{restaurant.name}</h1>
        <p className="mt-3 max-w-md text-sm text-zinc-200 sm:text-base">{restaurant.cuisine}</p>
        <div className="mx-auto mt-6 h-px w-24" style={{background:accent}}/>
        <button onClick={()=>setSheetOpen(true)} className="mt-8 rounded-full px-10 py-4 text-sm font-black uppercase tracking-[0.3em] text-white shadow-2xl transition hover:scale-105" style={{background:accent}}>Menu</button>
        <div className="mt-4 flex gap-3">
          <button onClick={()=>choose('food')} className="rounded-full border border-white/40 bg-black/30 px-5 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">Food</button>
          <button onClick={()=>choose('beverage')} className="rounded-full border border-white/40 bg-black/30 px-5 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">Beverage</button>
        </div>
      </motion.div>
      <p className="relative z-10 pb-6 text-center text-[11px] uppercase tracking-[0.3em] text-zinc-400">Private test · Draft menu</p>
    </section>

    <section className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{color:accent}}>Welcome to {restaurant.name}</p>
      <h2 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">{restaurant.subtitle}</h2>
      <div className="mt-6 flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {[`${food.length} dishes`,`${new Set(food.map(i=>i.category)).size} categories`,`${beverage.length} beverages`,'Prices in RM'].map(s=>
          <span key={s} className="shrink-0 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200">{s}</span>)}
      </div>
      <h3 className="mt-10 flex items-center gap-2 font-serif text-2xl text-white"><Sparkles className="h-5 w-5" style={{color:accent}}/> Signature dishes</h3>
      <div className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2 no-scrollbar">
        {food.filter(i=>i.signature).slice(0,8).map(d=>(
          <button key={d.id} onClick={()=>setSelected(d)} className="w-56 shrink-0 snap-start overflow-hidden rounded-3xl bg-zinc-900 text-left shadow-xl">
            {d.imageUrl && <Image src={d.imageUrl} alt="" width={448} height={300} loading="lazy" className="h-36 w-full object-cover"/>}
            <div className="p-4"><p className="line-clamp-2 font-semibold text-white">{d.name}</p>
            {d.priceLabel && <p className="mt-1 font-bold" style={{color:accent}}>{d.priceLabel}</p>}</div>
          </button>))}
      </div>
    </section>

    <section id="menu" className="mx-auto max-w-6xl scroll-mt-4 px-4 pb-16 sm:px-5">
      <div className="sticky top-0 z-30 -mx-4 px-4 py-3 backdrop-blur-xl sm:-mx-5 sm:px-5" style={{background:`${restaurant.deep}e6`}}>
        <Tabs value={type} onValueChange={v=>setType(v as 'food'|'beverage')}>
          <TabsList className="w-full justify-start gap-6 rounded-none bg-transparent p-0">
            <TabsTrigger value="food" className="rounded-none border-b-2 border-transparent px-1 pb-2.5 text-sm normal-case tracking-normal data-[state=active]:bg-transparent" style={type==='food'?{borderColor:accent,color:accent}:{}}>Food Menu</TabsTrigger>
            <TabsTrigger value="beverage" className="rounded-none border-b-2 border-transparent px-1 pb-2.5 text-sm normal-case tracking-normal data-[state=active]:bg-transparent" style={type==='beverage'?{borderColor:accent,color:accent}:{}}>Beverage Menu</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="mt-3 flex items-center gap-2">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"/>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search dishes…" className="h-11 w-full rounded-full border border-white/15 bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-white/40"/>
          </label>
          <button aria-label="Filter by ingredients you avoid" onClick={()=>{setDraftAvoid(avoid);setFilterOpen(true);}}
            className="relative shrink-0 rounded-full border border-white/15 bg-white/5 p-3 text-white">
            <SlidersHorizontal className="h-5 w-5"/>
            {avoid.length>0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white" style={{background:accent}}>{avoid.length}</span>}
          </button>
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {catTiles.map(t=>(
            <button key={t.name} onClick={()=>jump(t.name)} className="w-20 shrink-0 text-center">
              <span className="block overflow-hidden rounded-2xl border-2" style={{borderColor:activeCat===t.name?accent:'transparent'}}>
                {t.image && <Image src={t.image} alt="" width={160} height={160} loading="lazy" className="aspect-square w-full object-cover"/>}
              </span>
              <span className={cn('mt-1.5 block truncate text-[11px] font-semibold',activeCat===t.name?'text-white':'text-zinc-400')}>{t.name}</span>
              <span className="mx-auto mt-1 block h-0.5 w-8 rounded" style={{background:activeCat===t.name?accent:'transparent'}}/>
            </button>))}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map(c=>(
            <button key={c} onClick={()=>jump(c)} className={cn('shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition',activeCat===c?'text-white':'border-white/25 text-zinc-200')}
              style={activeCat===c?{background:accent,borderColor:accent}:{}}>{c}</button>))}
        </div>
      </div>

      {shownGroups.length===0 && <p className="py-16 text-center text-zinc-400">No dishes match your search.</p>}
      {shownGroups.map(g=>(
        <div key={g.name} id={'cat-'+g.name.replace(/[^a-z0-9]+/gi,'-')} data-cat={g.name} className="scroll-mt-36 pt-10">
          <h3 className="font-serif text-2xl font-semibold text-white sm:text-3xl">{g.name}</h3>
          <div className="mt-2 h-0.5 w-14 rounded" style={{background:accent}}/>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {g.dishes.map(d=>(
              <button key={d.id} onClick={()=>setSelected(d)} className="group overflow-hidden rounded-3xl bg-zinc-900/90 text-left shadow-lg ring-1 ring-white/5 transition hover:-translate-y-0.5">
                <div className="relative">
                  {d.imageUrl && <Image src={d.imageUrl} alt="" width={600} height={420} loading="lazy" sizes="(max-width:640px) 50vw, 25vw" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"/>}
                  {d.signature && <Badge className="absolute left-2 top-2 text-[10px] font-black uppercase tracking-wider text-white" style={{background:accent}}>Signature</Badge>}
                </div>
                <div className="p-3.5 sm:p-4">
                  <p className="line-clamp-2 min-h-10 font-semibold leading-snug text-white">{d.name}</p>
                  <p className="mt-1 line-clamp-2 hidden text-xs text-zinc-400 sm:block">{d.description}</p>
                  {d.priceLabel && <p className="mt-2 font-extrabold" style={{color:accent}}>{d.priceLabel}</p>}
                </div>
              </button>))}
          </div>
        </div>))}
      {!query && !avoid.length && visibleCats<grouped.length && (
        <button onClick={()=>setVisibleCats(grouped.length)} className="mx-auto mt-10 block rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white">Show the full menu</button>)}
    </section>

    <section className="border-t border-white/10 py-14">
      <div className="mx-auto flex max-w-md flex-col items-center px-5 text-center">
        <QrCode className="h-6 w-6" style={{color:accent}}/>
        <h3 className="mt-2 font-serif text-2xl text-white">Scan for Menu</h3>
        <p className="mt-1 text-sm text-zinc-400">{restaurant.name} · Johor Bahru</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrDataUrl} alt={`QR code for ${restaurant.name} menu`} className="mt-5 w-44 rounded-3xl bg-white p-3"/>
        <p className="mt-4 text-xs text-zinc-500">Private test menu. Reference photos — final photos coming before go-live.</p>
      </div>
    </section>
    <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
      {restaurant.name} · Johor Bahru · Sister restaurants: Singgah Selalu · Bundoo Khan · Al Tarbouch
    </footer>

    {showTop && <button aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
      className="fixed bottom-5 right-5 z-40 rounded-full p-3.5 text-white shadow-2xl" style={{background:accent}}><ArrowUp className="h-5 w-5"/></button>}

    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="bottom" className="mx-auto max-w-lg pb-10">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20"/>
        <SheetTitle>Select a Menu</SheetTitle>
        <SheetDescription>{restaurant.name} · Johor Bahru</SheetDescription>
        {([['food','Food Menu',food.length],['beverage','Beverage Menu',beverage.length]] as const).map(([t,label,count])=>(
          <button key={t} onClick={()=>choose(t)} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-left transition hover:bg-white/10">
            <span><span className="block font-semibold text-white">{label}</span><span className="text-xs text-zinc-400">{count} items · prices in RM</span></span>
            <ChevronRight className="h-5 w-5" style={{color:accent}}/>
          </button>))}
      </SheetContent>
    </Sheet>

    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="left" className="flex flex-col">
        {restaurant.logoImage && <Image src={restaurant.logoImage} alt="" width={140} height={100} className="max-h-24 w-auto rounded-xl object-contain"/>}
        <SheetTitle className="mt-4">{restaurant.name}</SheetTitle>
        <SheetDescription>{restaurant.cuisine}</SheetDescription>
        <nav className="mt-8 space-y-1 text-[15px] font-semibold text-zinc-100">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);setLanguageOpen(true);}}>
            <Globe className="h-5 w-5"/> Language (EN) <ChevronRight className="ml-auto h-4 w-4 text-zinc-500"/></button>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);setResStep(1);setResDone(false);setResOpen(true);}}>
            <CalendarCheck className="h-5 w-5"/> Make a Reservation</button>
          <button className="block w-full rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);choose('food');}}>Food Menu</button>
          <button className="block w-full rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);choose('beverage');}}>Beverage Menu</button>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);setPrivacyOpen(true);}}>
            <ShieldCheck className="h-5 w-5"/> Privacy Settings</button>
        </nav>
        <div className="mt-auto text-sm leading-relaxed text-zinc-300">
          <p className="font-semibold text-white">{restaurant.name}</p>
          Johor Bahru, Malaysia<br/>
          <span className="text-zinc-500">Sister restaurants: Singgah Selalu · Bundoo Khan · Al Tarbouch</span>
          <span className="mt-4 flex items-center gap-2 text-zinc-500"><Instagram className="h-5 w-5"/> Instagram — coming soon</span>
          <span className="mt-2 block text-xs text-zinc-600">Private test · Draft menu</span>
        </div>
      </SheetContent>
    </Sheet>

    <Sheet open={!!selected} onOpenChange={o=>{ if(!o) setSelected(null); }}>
      <SheetContent side="bottom" className="mx-auto max-w-lg overflow-hidden p-0">
        {selected && <>
          {selected.imageUrl && <Image src={selected.imageUrl} alt="" width={900} height={560} className="h-60 w-full object-cover"/>}
          <div className="p-6 pb-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{color:accent}}>{selected.category} · No. {selected.number}</p>
            <SheetTitle className="mt-2 text-3xl">{selected.name}</SheetTitle>
            <SheetDescription className="mt-2 leading-relaxed text-zinc-300">{selected.description}</SheetDescription>
            {selected.priceLabel && <p className="mt-4 text-2xl font-extrabold" style={{color:accent}}>{selected.priceLabel}</p>}
          </div>
        </>}
      </SheetContent>
    </Sheet>

    <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
      <SheetContent side="bottom" className="mx-auto max-w-lg pb-10">
        <div className="flex items-center justify-between">
          <SheetTitle>Filter</SheetTitle>
          <button className="text-sm font-semibold" style={{color:accent}} onClick={()=>setDraftAvoid([])}>Clear All</button>
        </div>
        <SheetDescription className="mt-1">Ingredients you avoid — dishes mentioning these in their name or description will be hidden. Based on menu wording only, not certified allergen information.</SheetDescription>
        <div className="mt-5 space-y-1">
          {Object.keys(AVOID).map(name=>{
            const on=draftAvoid.includes(name);
            return <button key={name} onClick={()=>setDraftAvoid(on?draftAvoid.filter(a=>a!==name):[...draftAvoid,name])}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left font-semibold text-white hover:bg-white/5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border" style={on?{background:accent,borderColor:accent}:{borderColor:'rgba(255,255,255,0.35)'}}>
                {on && <Check className="h-4 w-4 text-white"/>}</span>{name}</button>;})}
        </div>
        <button onClick={()=>{setAvoid(draftAvoid);setFilterOpen(false);}}
          className="mt-6 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>Filter</button>
      </SheetContent>
    </Sheet>

    <Sheet open={languageOpen} onOpenChange={setLanguageOpen}>
      <SheetContent side="bottom" className="mx-auto max-w-lg pb-10">
        <SheetTitle>Select Language</SheetTitle>
        <div className="mt-5 space-y-1 text-[15px] font-semibold text-white">
          <p className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3.5">English <Check className="h-5 w-5" style={{color:accent}}/></p>
          <p className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-zinc-400">العربية <span className="text-xs font-bold uppercase tracking-wider">Soon</span></p>
          <p className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-zinc-400">Türkçe <span className="text-xs font-bold uppercase tracking-wider">Soon</span></p>
        </div>
      </SheetContent>
    </Sheet>

    <Sheet open={privacyOpen} onOpenChange={setPrivacyOpen}>
      <SheetContent side="bottom" className="mx-auto max-w-lg pb-10">
        <SheetTitle>Privacy Settings</SheetTitle>
        <SheetDescription className="mt-3 leading-relaxed">
          This is a private test menu. We do not track you, set advertising
          cookies, or ask for an account. Reservation requests you send are
          used only to arrange your table.
        </SheetDescription>
      </SheetContent>
    </Sheet>

    <Sheet open={resOpen} onOpenChange={setResOpen}>
      <SheetContent side="bottom" className="mx-auto max-h-[94dvh] max-w-lg overflow-y-auto pb-10">
        {resDone ? <div className="py-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{background:accent}}><Check className="h-8 w-8 text-white"/></span>
          <SheetTitle className="mt-5">Request received</SheetTitle>
          <SheetDescription className="mt-2">Thank you, {resForm.name}. Table for {party} at {restaurant.name} on {resForm.date} at {resForm.time}. We will confirm shortly.</SheetDescription>
          <button onClick={()=>setResOpen(false)} className="mt-7 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>Done</button>
        </div> : resStep===1 ? <>
          <SheetTitle>Make a Reservation</SheetTitle>
          <SheetDescription className="mt-1">{restaurant.name} · Johor Bahru — how many guests?</SheetDescription>
          <div className="mt-6 grid grid-cols-5 gap-2.5">
            {Array.from({length:30},(_,i)=>i+1).map(n=>(
              <button key={n} onClick={()=>setParty(n)}
                className="rounded-2xl border py-3.5 font-bold text-white transition"
                style={party===n?{borderColor:accent,background:`${accent}26`,color:accent}:{borderColor:'rgba(255,255,255,0.15)'}}>{n===30?'30+':n}</button>))}
          </div>
          <button onClick={()=>setResStep(2)} className="mt-7 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>Next</button>
        </> : <>
          <SheetTitle>Your details</SheetTitle>
          <SheetDescription className="mt-1">Table for {party} · {restaurant.name}</SheetDescription>
          <div className="mt-6 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">Date
              <input type="date" value={resForm.date} onChange={e=>setResForm({...resForm,date:e.target.value})} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none [color-scheme:dark]"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">Time
              <input type="time" value={resForm.time} onChange={e=>setResForm({...resForm,time:e.target.value})} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none [color-scheme:dark]"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">Name
              <input value={resForm.name} onChange={e=>setResForm({...resForm,name:e.target.value})} placeholder="Your name" className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none placeholder:text-zinc-500"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">Phone
              <input type="tel" value={resForm.phone} onChange={e=>setResForm({...resForm,phone:e.target.value})} placeholder="Phone number" className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none placeholder:text-zinc-500"/></label>
          </div>
          {resError && <p className="mt-3 text-sm font-semibold text-red-400">{resError}</p>}
          <div className="mt-7 flex gap-3">
            <button onClick={()=>setResStep(1)} className="rounded-full border border-white/25 px-6 py-4 font-bold text-white">Back</button>
            <button disabled={resBusy||!resForm.date||!resForm.time||!resForm.name.trim()||!resForm.phone.trim()} onClick={submitReservation}
              className="flex-1 rounded-full py-4 font-black uppercase tracking-widest text-white disabled:opacity-40" style={{background:accent}}>{resBusy?'Sending…':'Request table'}</button>
          </div>
        </>}
      </SheetContent>
    </Sheet>
  </main>;
}
