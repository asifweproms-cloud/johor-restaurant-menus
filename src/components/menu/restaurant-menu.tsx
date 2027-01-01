"use client";
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowUp, CalendarCheck, Check, ChevronRight, Globe, Info, Instagram, Lock, Menu as MenuIcon, QrCode, Search, ShieldCheck, SlidersHorizontal, Sun, Moon, X, LayoutGrid, Rows3, Columns2, Columns3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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
type Lang='en'|'tr'|'ar';
const T:Record<Lang,Record<string,string>>={
 en:{menu:'Menu',food:'Food',beverage:'Beverage',foodMenu:'Food Menu',beverageMenu:'Beverage Menu',search:'Search dishes…',selectMenu:'Select a Menu',items:'items · prices in RM',language:'Language',reservation:'Make a Reservation',privacy:'Privacy Settings',filter:'Filter',clearAll:'Clear All',avoid:'Ingredients you avoid',filterNote:'Dishes mentioning these in their name or description will be hidden. Based on menu wording only, not certified allergen information.',showFull:'Show the full menu',noMatch:'No dishes match your search.',scan:'Scan for Menu',sister:'Sister restaurants',comingSoon:'Instagram — coming soon',guests:'how many guests?',next:'Next',back:'Back',details:'Your details',tableFor:'Table for',date:'Date',time:'Time',name:'Name',phone:'Phone',yourName:'Your name',phoneNumber:'Phone number',requestTable:'Request table',sending:'Sending…',received:'Request received',done:'Done',thankYou:'Thank you',confirm:'We will confirm shortly.',privacyText:'We do not track you, set advertising cookies, or ask for an account. Reservation requests you send are used only to arrange your table.',selectLanguage:'Select Language',signature:'Signature',refPhotos:'Reference photos — final photos coming before go-live.',couldNot:'Could not send your request. Please try again.',categories:'Categories'},
 tr:{menu:'Menü',food:'Yemek',beverage:'İçecek',foodMenu:'Yemek Menüsü',beverageMenu:'İçecek Menüsü',search:'Yemek ara…',selectMenu:'Menü Seçin',items:'ürün · fiyatlar RM',language:'Dil',reservation:'Rezervasyon Yap',privacy:'Gizlilik Ayarları',filter:'Filtrele',clearAll:'Tümünü Temizle',avoid:'Kaçındığınız malzemeler',filterNote:'Adında veya açıklamasında bunlardan bahsedilen yemekler gizlenir. Yalnızca menü ifadesine dayanır, sertifikalı alerjen bilgisi değildir.',showFull:'Tüm menüyü göster',noMatch:'Aramanıza uyan yemek yok.',scan:'Menü için Tarayın',sister:'Kardeş restoranlar',comingSoon:'Instagram — yakında',guests:'kaç misafir?',next:'İleri',back:'Geri',details:'Bilgileriniz',tableFor:'Masa',date:'Tarih',time:'Saat',name:'İsim',phone:'Telefon',yourName:'Adınız',phoneNumber:'Telefon numarası',requestTable:'Masa İste',sending:'Gönderiliyor…',received:'İstek alındı',done:'Tamam',thankYou:'Teşekkürler',confirm:'Kısa süre içinde onaylayacağız.',privacyText:'Sizi takip etmeyiz, reklam çerezi koymayız ve hesap istemeyiz. Gönderdiğiniz rezervasyon istekleri yalnızca masanızı ayarlamak için kullanılır.',selectLanguage:'Dil Seçin',signature:'İmza',refPhotos:'Özel test menüsü. Referans fotoğraflar — final fotoğraflar yayından önce gelecek.',couldNot:'İsteğiniz gönderilemedi. Lütfen tekrar deneyin.',categories:'Kategoriler'},
 ar:{menu:'القائمة',food:'طعام',beverage:'مشروبات',foodMenu:'قائمة الطعام',beverageMenu:'قائمة المشروبات',search:'ابحث عن الأطباق…',selectMenu:'اختر قائمة',items:'عنصر · الأسعار بالرينغيت',language:'اللغة',reservation:'احجز طاولة',privacy:'إعدادات الخصوصية',filter:'تصفية',clearAll:'مسح الكل',avoid:'المكونات التي تتجنبها',filterNote:'سيتم إخفاء الأطباق التي تذكر هذه المكونات في اسمها أو وصفها. يعتمد على نص القائمة فقط، وليس معلومات حساسية معتمدة.',showFull:'عرض القائمة كاملة',noMatch:'لا توجد أطباق مطابقة لبحثك.',scan:'امسح لعرض القائمة',sister:'المطاعم الشقيقة',comingSoon:'إنستغرام — قريباً',guests:'كم عدد الضيوف؟',next:'التالي',back:'رجوع',details:'بياناتك',tableFor:'طاولة لـ',date:'التاريخ',time:'الوقت',name:'الاسم',phone:'الهاتف',yourName:'اسمك',phoneNumber:'رقم الهاتف',requestTable:'اطلب طاولة',sending:'جارٍ الإرسال…',received:'تم استلام الطلب',done:'تم',thankYou:'شكراً لك',confirm:'سنؤكد قريباً.',privacyText:'لا نتتبعك ولا نضع ملفات تعريف إعلانية ولا نطلب حساباً. تُستخدم طلبات الحجز فقط لترتيب طاولتك.',selectLanguage:'اختر اللغة',signature:'مميز',refPhotos:'قائمة اختبار خاصة. صور مرجعية — الصور النهائية قبل الإطلاق.',couldNot:'تعذر إرسال طلبك. حاول مرة أخرى.',categories:'الفئات'},
};
const CAT_T:Record<string,[string,string]>={'Starters & Soups':['Başlangıçlar ve Çorbalar','المقبلات والشوربات'],'Soups & Starters':['Çorbalar ve Başlangıçlar','الشوربات والمقبلات'],'Soups & Salads':['Çorbalar ve Salatalar','الشوربات والسلطات'],'Salads & Raita':['Salatalar ve Raita','السلطات والرايتا'],'Cold Mezze':['Soğuk Mezeler','مقبلات باردة'],'Hot Mezze & Breakfast':['Sıcak Mezeler ve Kahvaltı','مقبلات ساخنة وفطور'],'Desserts':['Tatlılar','الحلويات'],'Sweet Traditions':['Tatlı Gelenekler','حلويات تقليدية'],'Fresh Juices':['Taze Meyve Suları','عصائر طازجة'],'Soft Drinks & Water':['Gazlı İçecekler ve Su','مشروبات غازية وماء'],'Traditional Beverages':['Geleneksel İçecekler','مشروبات تقليدية'],'Seafood':['Deniz Ürünleri','مأكولات بحرية'],'Fish & Seafood':['Balık ve Deniz Ürünleri','أسماك ومأكولات بحرية'],'Fish':['Balık','أسماك'],'Live Crab':['Canlı Yengeç','سلطعون حي'],'Prawns & Squid':['Karides ve Kalamar','روبيان وحبار'],'Charcoal Grills':['Köz Izgaralar','مشويات على الفحم'],'Signature Grills':['İmza Izgaralar','مشويات مميزة'],'Western Grill':['Batı Izgarası','مشويات غربية'],'Vegetarian':['Vejetaryen','نباتي'],'Vegetables & Tofu':['Sebzeler ve Tofu','خضروات وتوفو'],'Rice & Noodles':['Pirinç ve Erişte','أرز ونودلز'],'Biryani & Rice':['Biryani ve Pirinç','برياني وأرز'],'Mandi, Kabsa & Rice':['Mandi, Kabsa ve Pirinç','مندي وكبسة وأرز'],'Sides':['Yan Ürünler','أطباق جانبية'],'Shawarma':['Şavurma','شاورما'],'Tandoor Breads':['Tandır Ekmekleri','خبز التندور'],'Pide & Levantine Bakery':['Pide ve Levant Fırını','بيده ومخبوزات شامية'],'Sharing Platters':['Paylaşım Tabakları','أطباق للمشاركة'],'Royal Sharing Feasts':['Kraliyet Paylaşım Ziyafetleri','ولائم ملكية للمشاركة'],'Royal Roasts':['Kraliyet Kızartmaları','مشويات ملكية'],'Stews & Tagines':['Güveçler ve Tajinler','يخنات وطواجن'],'Persian Kebab House':['İran Kebap Evi','كباب فارسي'],'Local Delights':['Yerel Lezzetler','أطباق محلية'],'Malaysian & Asian Favourites':['Malezya ve Asya Favorileri','أطباق ماليزية وآسيوية'],'Classic & Iced Teas':['Klasik ve Buzlu Çaylar','شاي كلاسيكي ومثلج'],'Middle Eastern Tea & Coffee':['Orta Doğu Çayı ve Kahvesi','شاي وقهوة شرقية'],'Café & Chocolate':['Kafe ve Çikolata','قهوة وشوكولاتة'],'Mocktails & Fruit Blends':['Mocktail ve Meyve Karışımları','موكتيلات وخلطات فواكه'],'Lassi, Shakes & Coolers':['Lassi, Milkshake ve Serinleticiler','لاسي وميلك شيك ومنعشات']};

const TAGLINE:Record<string,Record<Lang,string>>={
 'singgah-selalu':{en:'Seafood Restaurant',tr:'Deniz Ürünleri Restoranı',ar:'مطعم مأكولات بحرية'},
 'bundoo-khan':{en:'Pakistani & Indian Royal Fine Dining · Since 1948',tr:'Pakistan ve Hint Kraliyet Mutfağı · 1948’den beri',ar:'مطبخ باكستاني وهندي ملكي · منذ 1948'},
 'al-tarbouch':{en:'Turkish & Middle Eastern Fine Dining',tr:'Türk ve Orta Doğu Mutfağı',ar:'مطبخ تركي وشرق أوسطي فاخر'},
};
export function RestaurantMenu({ restaurant, food, beverage, qrDataUrl }: { restaurant:RestaurantInfo; food:Dish[]; beverage:Dish[]; qrDataUrl:string }) {
  const [lang,setLang]=useState<Lang>('en');
  const [mode,setMode]=useState<'day'|'night'>('night');
  const [view,setView]=useState<'grid'|'list'>('grid');
  const [cols,setCols]=useState<2|3>(3);
  const chooseCols=(c:2|3)=>{setCols(c);try{localStorage.setItem('menu-cols',String(c));}catch{}};
  useEffect(()=>{try{const c=localStorage.getItem('menu-cols');if(c==='2'||c==='3')setCols(Number(c) as 2|3);}catch{}},[]);
  const chooseView=(v:'grid'|'list')=>{setView(v);try{localStorage.setItem('menu-view',v);}catch{}};
  useEffect(()=>{try{const v=localStorage.getItem('menu-view');if(v==='grid'||v==='list')setView(v);}catch{}},[]);
  const toggleMode=()=>{const m=mode==='night'?'day':'night';setMode(m);try{localStorage.setItem('menu-mode',m);}catch{}};
  useEffect(()=>{try{const m=localStorage.getItem('menu-mode');if(m==='day'||m==='night')setMode(m);}catch{}},[]);
  useEffect(()=>{document.documentElement.classList.toggle('day-mode',mode==='day');},[mode]);
  const t=T[lang]; const tagline=TAGLINE[restaurant.slug]?.[lang]??restaurant.cuisine;
  const catName=(c:string)=>lang==='en'?c:(CAT_T[c]?.[lang==='tr'?0:1]??c);
  const chooseLang=(l:Lang)=>{setLang(l);try{localStorage.setItem('menu-lang',l);}catch{} setLanguageOpen(false);};
  useEffect(()=>{try{const l=localStorage.getItem('menu-lang');if(l==='en'||l==='tr'||l==='ar')setLang(l);}catch{}},[]);
  const [sheetOpen,setSheetOpen]=useState(false);
  const [menuRevealed,setMenuRevealed]=useState(false);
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
  const [privacy,setPrivacy]=useState({marketing:false,analytics:false});
  const [draftPrivacy,setDraftPrivacy]=useState({marketing:false,analytics:false});
  const [privacySaved,setPrivacySaved]=useState(false);
  useEffect(()=>{try{const p=JSON.parse(localStorage.getItem('privacy-settings')??'null');if(p&&typeof p==='object')setPrivacy({marketing:!!p.marketing,analytics:!!p.analytics});}catch{}},[]);
  const openPrivacy=()=>{setDraftPrivacy(privacy);setPrivacySaved(false);setPrivacyOpen(true);};
  const savePrivacy=()=>{setPrivacy(draftPrivacy);try{localStorage.setItem('privacy-settings',JSON.stringify(draftPrivacy));}catch{} setPrivacySaved(true);setTimeout(()=>setPrivacyOpen(false),650);};
  const [videoAllowed,setVideoAllowed]=useState(false);
  const [videoReady,setVideoReady]=useState(false);
  useEffect(()=>{try{const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
    if(!reduced&&!conn?.saveData)setVideoAllowed(true);}catch{}},[]);
  const [infoOpen,setInfoOpen]=useState(false);
  const [languageOpen,setLanguageOpen]=useState(false);
  const [resOpen,setResOpen]=useState(false);
  const [resStep,setResStep]=useState(1);
  const [party,setParty]=useState(2);
  const [resForm,setResForm]=useState({date:'',time:'',name:'',phone:''});
  const [resDone,setResDone]=useState(false);
  const [resBusy,setResBusy]=useState(false);
  const [resError,setResError]=useState('');
  const items = type==='food'?food:beverage;
  const searching = query.trim().length>0;
  const searchItems = searching ? [...food,...beverage] : items;
  const categories = useMemo(()=>[...new Set(items.map(i=>i.category))],[items]);
  const filtered = useMemo(()=>{
    const keywords = avoid.flatMap(a=>AVOID[a]??[]);
    const norm=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
    const words=norm(query).split(' ').filter(Boolean);
    return searchItems.filter(i=>{
      const text=norm(i.name+' '+i.description+' '+i.category);
      if(words.length && !words.every(w=>text.includes(w))) return false;
      if(keywords.some(k=>text.includes(k))) return false;
      return true;
    });
  },[searchItems,query,avoid]);
  const catTiles = useMemo(()=> categories.map(c=>({name:c,image:items.find(i=>i.category===c)?.imageUrl??null})),[categories,items]);
  const grouped = useMemo(()=>{ const cats=searching?[...new Set(filtered.map(i=>i.category))]:categories; return cats.map(c=>({name:c, dishes:filtered.filter(i=>i.category===c)})).filter(g=>g.dishes.length); },[categories,filtered,searching]);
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
  const choose=(t:'food'|'beverage')=>{ setType(t); setSheetOpen(false); setMenuRevealed(true);
    setTimeout(()=>window.scrollTo({top:0,behavior:'instant' as ScrollBehavior}),80); };

  const submitReservation=async()=>{
    setResBusy(true); setResError('');
    try{
      const r=await fetch('/api/reservations',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({restaurantSlug:restaurant.slug,partySize:party,...resForm})});
      if(!r.ok) throw new Error('failed');
      setResDone(true);
    }catch{ setResError(t.couldNot); }
    finally{ setResBusy(false); }
  };
  return <main dir={lang==='ar'?'rtl':'ltr'} className={`min-h-dvh ${mode==='day'?'day-mode':''}`} style={{background:mode==='day'?'#faf6ee':restaurant.deep, ['--accent' as string]:accent}}>
    {!menuRevealed && <section className="splash relative flex min-h-dvh flex-col overflow-hidden">
      <div className="absolute inset-0"><Image src={restaurant.heroImage} alt="" fill priority sizes="100vw" className="kenburns object-cover"/></div>
      {videoAllowed && <video key={restaurant.slug} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoReady?'opacity-100':'opacity-0'}`}
        src={`/videos/${restaurant.slug}.mp4`} poster={restaurant.heroImage} autoPlay muted loop playsInline preload="auto"
        aria-hidden="true" onCanPlay={()=>setVideoReady(true)}/>}
      <div className="absolute inset-0" style={{background:`radial-gradient(ellipse 90% 60% at 50% 38%, ${accent}2e, transparent 65%),linear-gradient(to bottom, rgba(0,0,0,.78), rgba(0,0,0,.42) 45%, rgba(0,0,0,.9))`}}/>
      <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center p-5">
        <span/>
        {restaurant.logoImage ? <Image src={restaurant.logoImage} alt={`${restaurant.name} logo`} width={160} height={100} className="max-h-20 w-auto rounded-2xl bg-[#f7f0e1] p-2.5 object-contain shadow-xl ring-1 ring-black/10"/> : <span className="font-sans tracking-tight text-xl font-bold text-white">{restaurant.name}</span>}
        <span className="flex items-center justify-end gap-2">
          <button aria-label="Toggle day night mode" onClick={toggleMode} className="rounded-full bg-black/40 p-2.5 text-white backdrop-blur">{mode==='night'?<Sun className="h-5 w-5"/>:<Moon className="h-5 w-5"/>}</button>
          <button aria-label="Open menu drawer" onClick={()=>setDrawerOpen(true)} className="rounded-full bg-black/40 p-2.5 text-white backdrop-blur"><MenuIcon className="h-5 w-5"/></button>
        </span>
      </header>
      <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.7,ease:'easeOut'}} className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.35em]" style={{color:accent}}>{lang==='ar'?'جوهور بهرو · ماليزيا':'Johor Bahru · Malaysia'}</p>
        <h1 className="mt-3 font-sans tracking-tight text-5xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.9)] sm:text-7xl">{restaurant.name}</h1>
        <p className="mt-3 max-w-md text-sm font-medium text-zinc-100 drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)] sm:text-base">{tagline}</p>
        <div className="mx-auto mt-6 h-px w-24" style={{background:accent}}/>
        <button onClick={()=>setSheetOpen(true)} className="mt-8 rounded-full px-10 py-4 text-sm font-black uppercase tracking-[0.3em] text-white shadow-2xl transition hover:scale-105" style={{background:accent}}>{t.menu}</button>
      </motion.div>
    </section>}

    {menuRevealed && <>
    <header className="sticky top-0 z-40 grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 px-4 py-2 backdrop-blur-xl" style={{background:mode==='day'?'#faf6eef2':`${restaurant.deep}f2`}}>
      <span/>
      {restaurant.logoImage ? <Image src={restaurant.logoImage} alt={`${restaurant.name} logo`} width={140} height={80} className="max-h-12 w-auto rounded-xl bg-[#f7f0e1] p-1.5 object-contain shadow-lg ring-1 ring-black/10"/> : <span className="font-sans tracking-tight text-lg font-bold text-white">{restaurant.name}</span>}
      <span className="flex items-center justify-end gap-2">
        <button aria-label="Toggle day night mode" onClick={toggleMode} className="rounded-full bg-white/5 p-2.5 text-white ring-1 ring-white/15">{mode==='night'?<Sun className="h-5 w-5"/>:<Moon className="h-5 w-5"/>}</button>
        <button aria-label="Open menu drawer" onClick={()=>setDrawerOpen(true)} className="rounded-full bg-white/5 p-2.5 text-white ring-1 ring-white/15"><MenuIcon className="h-5 w-5"/></button>
      </span>
    </header>
    <section id="menu" className="mx-auto max-w-6xl scroll-mt-4 px-4 pb-16 pt-6 sm:px-5 lg:flex lg:max-w-[1560px] lg:gap-12 lg:px-10 lg:pt-9">
      <aside className="no-scrollbar sticky top-[64px] hidden h-[calc(100dvh-64px)] w-[272px] shrink-0 flex-col overflow-y-auto pb-8 pe-1 pt-1 lg:flex">
        <p className="text-[32px] font-extrabold leading-[1.08] tracking-tight text-white">{restaurant.name}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button onClick={()=>setInfoOpen(true)} className="flex items-center gap-1.5 text-sm font-semibold" style={{color:accent}}><Info className="h-4 w-4"/>{lang==='tr'?'Daha Fazla Bilgi':lang==='ar'?'مزيد من المعلومات':'More Info'}</button>
          <button onClick={()=>{setResStep(1);setResDone(false);setResOpen(true);}} className="flex items-center gap-1.5 text-sm font-semibold" style={{color:accent}}><CalendarCheck className="h-4 w-4"/>{t.reservation}</button>
        </div>
        <h2 className="mt-9 text-lg font-bold tracking-tight text-white">{type==='food'?t.foodMenu:t.beverageMenu}</h2>
        <p className="mt-1 text-sm text-zinc-400">{tagline}</p>
        <div className="mt-5 flex gap-6">
          {([['food',t.foodMenu],['beverage',t.beverageMenu]] as const).map(([tp,label])=>(
            <button key={tp} onClick={()=>setType(tp)} className="border-b-2 pb-2.5 text-[15px] font-semibold" style={type===tp?{borderColor:accent,color:accent}:{borderColor:'transparent',color:mode==='day'?'#44403c':'#a1a1aa'}}>{label}</button>))}
        </div>
        <div className="mt-5 flex items-center gap-2">
          <label className="relative min-w-0 flex-1">
            <Search className="absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"/>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} className="h-11 w-full rounded-full border bg-white/5 ps-11 pe-10 text-sm font-medium text-white placeholder:text-zinc-500 outline-none" style={{borderColor:mode==='day'?'#d6d3d1':`${accent}66`}}/>
            {query && <button type="button" aria-label="Clear search" onClick={()=>setQuery('')} className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-1 text-white"><X className="h-4 w-4"/></button>}
          </label>
          <button aria-label="Filter" onClick={()=>{setDraftAvoid(avoid);setFilterOpen(true);}} className="relative shrink-0 rounded-full p-2.5 text-white">
            <SlidersHorizontal className="h-5 w-5"/>
            {avoid.length>0 && <span className="absolute -end-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white" style={{background:accent}}>{avoid.length}</span>}
          </button>
        </div>
        <nav className="mt-5 space-y-0.5">
          {categories.map(c=>(
            <button key={c} onClick={()=>jump(c)} className="block w-full rounded-lg px-3.5 py-2.5 text-left text-[15px] font-medium transition hover:bg-white/5"
              style={activeCat===c?{color:accent,background:`${accent}1f`,fontWeight:700}:{color:mode==='day'?'#292524':'#e4e4e7'}}>{catName(c)}</button>))}
        </nav>
        <button onClick={()=>setLanguageOpen(true)} className="mt-auto flex items-center gap-2 pt-8 text-sm font-semibold text-zinc-300"><Globe className="h-4 w-4"/> {lang==='en'?'English':lang==='tr'?'Türkçe':'العربية'}</button>
      </aside>
      <div className="min-w-0 flex-1">
      <div className="hidden items-center justify-between gap-4 border-b border-white/10 pb-4 lg:flex">
        <p className="text-sm font-semibold text-zinc-400">{type==='food'?t.foodMenu:t.beverageMenu} <span className="mx-1 opacity-50">·</span> {items.length} {t.items}</p>
        <div aria-label="Cards per row" className="flex shrink-0 items-center gap-1 rounded-full border p-1" style={{borderColor:mode==='day'?'#d6d3d1':'rgba(255,255,255,.15)',background:mode==='day'?'#fff':'rgba(255,255,255,.05)'}}>
          {([2,3] as const).map(c=>{const Icon=c===2?Columns2:Columns3;return(
            <button key={c} aria-label={`${c} cards per row`} title={`${c} cards per row`} onClick={()=>chooseCols(c)} className="flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-black transition" style={cols===c?{background:accent,color:'#fff'}:{color:mode==='day'?'#44403c':'#d4d4d8'}}><Icon className="h-4 w-4"/>{c}</button>);})}
        </div>
      </div>
      <div className="sticky top-[72px] z-30 -mx-4 px-4 py-3 backdrop-blur-xl sm:-mx-5 sm:px-5 lg:hidden" style={{background:mode==='day'?'#faf6eee6':`${restaurant.deep}e6`}}>
        <Tabs value={type} onValueChange={v=>setType(v as 'food'|'beverage')}>
          <TabsList className="w-full justify-start gap-6 rounded-none bg-transparent p-0">
            <TabsTrigger value="food" className="rounded-none border-b-2 border-transparent px-1 pb-2.5 text-sm normal-case tracking-normal data-[state=active]:bg-transparent" style={type==='food'?{borderColor:accent,color:accent}:{}}>{t.foodMenu}</TabsTrigger>
            <TabsTrigger value="beverage" className="rounded-none border-b-2 border-transparent px-1 pb-2.5 text-sm normal-case tracking-normal data-[state=active]:bg-transparent" style={type==='beverage'?{borderColor:accent,color:accent}:{}}>{t.beverageMenu}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="mt-3 flex items-center gap-2">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"/>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} className="h-11 w-full rounded-full border border-white/15 bg-white/5 pl-9 pr-10 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-white/40"/>
            {query && <button type="button" aria-label="Clear search" onClick={()=>setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-1 text-white"><X className="h-4 w-4"/></button>}
          </label>
          <button aria-label="Filter by ingredients you avoid" onClick={()=>{setDraftAvoid(avoid);setFilterOpen(true);}}
            className="relative shrink-0 rounded-full border border-white/15 bg-white/5 p-3 text-white">
            <SlidersHorizontal className="h-5 w-5"/>
            {avoid.length>0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white" style={{background:accent}}>{avoid.length}</span>}
          </button>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1">
          <button aria-label="Grid view" data-mobile="1" onClick={()=>chooseView('grid')} className="rounded-full p-2 lg:hidden" style={view==='grid'?{background:accent,color:'#fff'}:{color:'#a1a1aa'}}><LayoutGrid className="h-5 w-5"/></button>
          <button aria-label="List view" onClick={()=>chooseView('list')} className="rounded-full p-2 lg:hidden" style={view==='list'?{background:accent,color:'#fff'}:{color:'#a1a1aa'}}><Rows3 className="h-5 w-5"/></button>
        </div>
        <div className="mt-1 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {catTiles.map(t=>(
            <button key={t.name} onClick={()=>jump(t.name)} className="w-20 shrink-0 text-center">
              <span className="block overflow-hidden rounded-none" style={{borderColor:activeCat===t.name?accent:'transparent'}}>
                {t.image && <Image src={t.image} alt="" width={160} height={160} loading="lazy" className="aspect-square w-full bg-black/20 object-contain"/>}
              </span>
              <span className={cn('mt-1.5 block truncate text-[11px] font-semibold',activeCat===t.name?'text-white':'text-zinc-400')}>{catName(t.name)}</span>
              <span className="mx-auto mt-1 block h-0.5 w-8 rounded" style={{background:activeCat===t.name?accent:'transparent'}}/>
            </button>))}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map(c=>(
            <button key={c} onClick={()=>jump(c)} className={cn('shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition',activeCat===c?'text-white':'border-white/25 text-zinc-200')}
              style={activeCat===c?{background:accent,borderColor:accent}:{}}>{catName(c)}</button>))}
        </div>
      </div>

      {shownGroups.length===0 && <div className="py-16 text-center"><p className="text-zinc-400">{t.noMatch}</p>{query && <button onClick={()=>setQuery('')} className="mt-4 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white">{t.clearAll}</button>}</div>}
      {searching && filtered.length>0 && <p className="pt-6 text-sm text-zinc-400">{filtered.length} {t.items.split('·')[0]}</p>}
      {shownGroups.map((g,gi)=>(
        <div key={g.name} id={'cat-'+g.name.replace(/[^a-z0-9]+/gi,'-')} data-cat={g.name} className={`scroll-mt-24 pt-10 ${gi===0?'lg:pt-7':'lg:pt-14'}`}>
          <div className="flex items-end justify-between gap-4"><h3 className="font-sans text-2xl font-bold tracking-tight text-white sm:text-[28px]">{catName(g.name)}</h3><span className="hidden pb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 lg:block">{g.dishes.length} {t.items.split('·')[0]}</span></div>
          <div className="mt-2 h-0.5 w-14 rounded" style={{background:accent}}/>
          <div className={`mt-6 grid gap-3 sm:gap-5 lg:mt-7 lg:gap-5 ${cols===2?'lg:grid-cols-2':'lg:grid-cols-3'} ${view==='list'?'grid-cols-1':'grid-cols-2'}`}>
            {g.dishes.map(d=>(
              <button key={d.id} onClick={()=>setSelected(d)} className={`group dish-card overflow-hidden rounded-none text-start transition duration-300 lg:flex lg:flex-col lg:hover:-translate-y-1 ${view==='list'?'flex flex-row-reverse items-stretch':''}`}>
                <div className={`relative lg:w-full ${view==='list'?'w-1/2 shrink-0 lg:w-full':''}`}>
                  {d.imageUrl && <Image src={d.imageUrl} alt="" width={900} height={560} loading="lazy" sizes="(max-width:640px) 50vw, (max-width:1280px) 40vw, 560px" className={`w-full object-center transition duration-500 lg:group-hover:scale-[1.03] ${type==='beverage'?'object-contain':'object-cover'} lg:aspect-[16/10] ${view==='list'?'h-full min-h-28':'aspect-[4/3]'}`} style={{background:type==='beverage'?'#0c0c0e':(mode==='day'?'#f3ead9':'#2a2a31')}}/>}
                  {d.signature && <Badge className="absolute start-2 top-2 text-[10px] font-black uppercase tracking-wider text-white" style={{background:accent}}>{t.signature}</Badge>}
                </div>
                <div className={`p-3.5 sm:p-4 lg:flex lg:flex-1 lg:flex-col lg:p-5 ${view==='list'?'flex w-1/2 flex-col':''}`}>
                  <p className="line-clamp-2 min-h-10 font-semibold leading-snug text-white lg:min-h-0 lg:text-lg">{d.name}</p>
                  <p className="mt-1 line-clamp-2 hidden text-xs leading-relaxed text-zinc-400 sm:block lg:mt-2 lg:line-clamp-3 lg:text-sm">{d.description}</p>
                  {d.priceLabel && <p className="mt-2 font-extrabold lg:mt-auto lg:pt-3 lg:text-lg" style={{color:accent}}>{d.priceLabel}</p>}
                </div>
              </button>))}
          </div>
        </div>))}
      {!query && !avoid.length && visibleCats<grouped.length && (
        <button onClick={()=>setVisibleCats(grouped.length)} className="mx-auto mt-10 block rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white">{t.showFull}</button>)}
      </div>
    </section>

    <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
      {restaurant.name} · Johor Bahru · {t.sister}: Singgah Selalu · Bundoo Khan · Al Tarbouch
    </footer>
    </>}

    {showTop && <button aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
      className="fixed bottom-5 right-5 z-40 rounded-full p-3.5 text-white shadow-2xl" style={{background:accent}}><ArrowUp className="h-5 w-5"/></button>}

    <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20"/>
        <DialogTitle>{t.selectMenu}</DialogTitle>
        <DialogDescription>{restaurant.name} · Johor Bahru</DialogDescription>
        {([['food',t.foodMenu,food.length],['beverage',t.beverageMenu,beverage.length]] as const).map(([tp,label,count])=>(
          <button key={tp} onClick={()=>choose(tp)} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-left transition hover:bg-white/10">
            <span><span className="block font-semibold text-white">{label}</span><span className="text-xs text-zinc-400">{count} {t.items}</span></span>
            <ChevronRight className="h-5 w-5" style={{color:accent}}/>
          </button>))}
      </DialogContent>
    </Dialog>

    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="flex flex-col">
        {restaurant.logoImage && <Image src={restaurant.logoImage} alt="" width={140} height={100} className="max-h-28 w-auto rounded-2xl bg-[#f7f0e1] p-3 object-contain shadow-xl ring-1 ring-black/10"/>}
        <SheetTitle className="mt-4">{restaurant.name}</SheetTitle>
        <SheetDescription>{tagline}</SheetDescription>
        <nav className="mt-8 space-y-1 text-[15px] font-semibold text-zinc-100">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);setLanguageOpen(true);}}>
            <Globe className="h-5 w-5"/> {t.language} ({lang.toUpperCase()}) <ChevronRight className="ml-auto h-4 w-4 text-zinc-500"/></button>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);setResStep(1);setResDone(false);setResOpen(true);}}>
            <CalendarCheck className="h-5 w-5"/> {t.reservation}</button>
          <button className="block w-full rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);choose('food');}}>{t.foodMenu}</button>
          <button className="block w-full rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);choose('beverage');}}>{t.beverageMenu}</button>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/10" onClick={()=>{setDrawerOpen(false);openPrivacy();}}>
            <ShieldCheck className="h-5 w-5"/> {t.privacy}</button>
        </nav>
        <div className="mt-auto text-sm leading-relaxed text-zinc-300">
          <p className="font-semibold text-white">{restaurant.name}</p>
          Johor Bahru, Malaysia<br/>
          <span className="text-zinc-500">{t.sister}: Singgah Selalu · Bundoo Khan · Al Tarbouch</span>
          <span className="mt-4 flex items-center gap-2 text-zinc-500"><Instagram className="h-5 w-5"/> {t.comingSoon}</span>
          <span className="mt-6 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt={`${restaurant.name} menu QR code`} className="h-20 w-20 rounded-xl bg-white p-1.5"/>
            <span className="text-sm"><span className="flex items-center gap-1.5 font-bold text-white"><QrCode className="h-4 w-4" style={{color:accent}}/>{t.scan}</span><span className="mt-1 block text-zinc-400">{restaurant.name} · Johor Bahru</span></span>
          </span>
        </div>
      </SheetContent>
    </Sheet>

    <Dialog open={!!selected} onOpenChange={o=>{ if(!o) setSelected(null); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-0">
        {selected && <>
          {selected.imageUrl && <Image src={selected.imageUrl} alt="" width={900} height={560} className="max-h-[48dvh] w-full rounded-none object-contain object-center" style={{background:mode==='day'?'#f3ead9':'#17171c'}}/>}
          <div className="p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em]" style={{color:accent}}>{catName(selected.category)} · No. {selected.number}</p>
            <DialogTitle className="mt-2 text-3xl">{selected.name}</DialogTitle>
            <DialogDescription className="mt-2 leading-relaxed text-zinc-300">{selected.description}</DialogDescription>
            {selected.priceLabel && <p className="mt-4 text-2xl font-extrabold" style={{color:accent}}>{selected.priceLabel}</p>}
          </div>
        </>}
      </DialogContent>
    </Dialog>

    <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between pe-12">
          <DialogTitle>{t.filter}</DialogTitle>
          <button className="text-sm font-semibold" style={{color:accent}} onClick={()=>setDraftAvoid([])}>{t.clearAll}</button>
        </div>
        <DialogDescription className="mt-1">{t.avoid} — {t.filterNote}</DialogDescription>
        <div className="mt-5 space-y-1">
          {Object.keys(AVOID).map(name=>{
            const on=draftAvoid.includes(name);
            return <button key={name} onClick={()=>setDraftAvoid(on?draftAvoid.filter(a=>a!==name):[...draftAvoid,name])}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left font-semibold text-white hover:bg-white/5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border" style={on?{background:accent,borderColor:accent}:{borderColor:mode==='day'?'rgba(0,0,0,0.45)':'rgba(255,255,255,0.35)'}}>
                {on && <Check className="h-4 w-4 text-white"/>}</span>{name}</button>;})}
        </div>
        <button onClick={()=>{setAvoid(draftAvoid);setFilterOpen(false);}}
          className="mt-6 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>{t.filter}</button>
      </DialogContent>
    </Dialog>

    <Dialog open={languageOpen} onOpenChange={setLanguageOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>{t.selectLanguage}</DialogTitle>
        <div className="mt-5 space-y-1 text-[15px] font-semibold text-white">
          {([['en','English'],['tr','Türkçe'],['ar','العربية']] as [Lang,string][]).map(([l,label])=>(
            <button key={l} onClick={()=>chooseLang(l)} className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left hover:bg-white/10" style={lang===l?{background:'rgba(255,255,255,0.08)'}:{}}>
              {label}{lang===l && <Check className="h-5 w-5" style={{color:accent}}/>}</button>))}
        </div>
      </DialogContent>
    </Dialog>

    <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto text-center">
        {restaurant.logoImage && <Image src={restaurant.logoImage} alt="" width={140} height={100} className="mx-auto max-h-28 w-auto rounded-2xl bg-[#f7f0e1] p-3 object-contain shadow-xl ring-1 ring-black/10"/>}
        <DialogTitle className="mt-4 text-3xl">{restaurant.name}</DialogTitle>
        <DialogDescription className="mt-1">{tagline}</DialogDescription>
        <div className="mt-6 space-y-4 text-left text-sm leading-relaxed text-zinc-300">
          <p><span className="block text-[11px] font-black uppercase tracking-[0.25em]" style={{color:accent}}>{lang==='tr'?'Adres':lang==='ar'?'العنوان':'Address'}</span>Johor Bahru, Malaysia</p>
          <p><span className="block text-[11px] font-black uppercase tracking-[0.25em]" style={{color:accent}}>{lang==='tr'?'Yardıma mı ihtiyacınız var?':lang==='ar'?'تحتاج مساعدة؟':'Need Help?'}</span>{lang==='tr'?'Rezervasyon için lütfen rezervasyon formunu kullanın.':lang==='ar'?'للحجز، يرجى استخدام نموذج الحجز.':'For a table, please use the reservation form.'}</p>
        </div>
        <div className="mt-7 flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt={`${restaurant.name} menu QR code`} className="h-28 w-28 rounded-2xl bg-white p-2"/>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-white"><QrCode className="h-4 w-4" style={{color:accent}}/>{t.scan}</p>
        </div>
        <button onClick={()=>{setInfoOpen(false);setResStep(1);setResDone(false);setResOpen(true);}} className="mt-7 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>{t.reservation}</button>
      </DialogContent>
    </Dialog>

    <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle className="flex items-center gap-2.5"><ShieldCheck className="h-6 w-6" style={{color:accent}}/>{t.privacy}</DialogTitle>
        <DialogDescription className="mt-3 leading-relaxed">
          {t.privacyText}
        </DialogDescription>
        <div className="mt-6 space-y-3">
          {([
            {key:'necessary' as const,locked:true,on:true,
             title:lang==='tr'?'Kesinlikle Gerekli':lang==='ar'?'ضرورية للغاية':'Strictly Necessary',
             desc:lang==='tr'?'Menünün çalışması için gereklidir, kapatılamaz.':lang==='ar'?'مطلوبة لعمل القائمة ولا يمكن إيقافها.':'Required for the menu to work. Always on.'},
            {key:'marketing' as const,locked:false,on:draftPrivacy.marketing,
             title:lang==='tr'?'Pazarlama':lang==='ar'?'التسويق':'Marketing',
             desc:lang==='tr'?'Size uygun teklifler göstermek için kullanılır.':lang==='ar'?'تُستخدم لعرض عروض مناسبة لك.':'Used to show you relevant offers.'},
            {key:'analytics' as const,locked:false,on:draftPrivacy.analytics,
             title:lang==='tr'?'Analitik':lang==='ar'?'التحليلات':'Analytics',
             desc:lang==='tr'?'Menüyü iyileştirmemize yardımcı olur.':lang==='ar'?'تساعدنا على تحسين القائمة.':'Helps us improve the menu experience.'},
          ]).map(row=>(
            <div key={row.key} className="flex items-center justify-between gap-4 rounded-2xl bg-white/5 px-4 py-3.5 ring-1 ring-white/10">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-bold text-white">{row.title}{row.locked && <Lock className="h-3.5 w-3.5" style={{color:accent}}/>}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{row.desc}</p>
              </div>
              <button type="button" role="switch" aria-checked={row.on} aria-label={row.title} disabled={row.locked}
                onClick={()=>{if(!row.locked)setDraftPrivacy(p=>({...p,[row.key]:!p[row.key as 'marketing'|'analytics']}));}}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${row.locked?'cursor-not-allowed opacity-80':''}`}
                style={{background:row.on?accent:'rgba(127,127,127,.45)'}}>
                <span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all" style={{insetInlineStart:row.on?'calc(100% - 1.5rem)':'0.25rem'}}/>
              </button>
            </div>))}
        </div>
        <button onClick={savePrivacy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 font-black uppercase tracking-widest text-white transition hover:brightness-110" style={{background:accent}}>
          {privacySaved ? <><Check className="h-5 w-5"/>{lang==='tr'?'Kaydedildi':lang==='ar'?'تم الحفظ':'Saved'}</> : (lang==='tr'?'Ayarları Kaydet':lang==='ar'?'حفظ الإعدادات':'Save Settings')}
        </button>
      </DialogContent>
    </Dialog>

    <Dialog open={resOpen} onOpenChange={setResOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        {resDone ? <div className="py-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{background:accent}}><Check className="h-8 w-8 text-white"/></span>
          <DialogTitle className="mt-5">{t.received}</DialogTitle>
          <DialogDescription className="mt-2">Thank you, {resForm.name}. {t.tableFor} {party} at {restaurant.name} on {resForm.date} at {resForm.time}. {t.confirm}</DialogDescription>
          <button onClick={()=>setResOpen(false)} className="mt-7 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>{t.done}</button>
        </div> : resStep===1 ? <>
          <DialogTitle>{t.reservation}</DialogTitle>
          <DialogDescription className="mt-1">{restaurant.name} · Johor Bahru — {t.guests}</DialogDescription>
          <div className="mt-6 grid grid-cols-4 gap-2.5">
            {Array.from({length:30},(_,i)=>i+1).map(n=>(
              <button key={n} onClick={()=>setParty(n)}
                className="rounded-2xl border py-3.5 font-bold text-white transition"
                style={party===n?{borderColor:accent,background:`${accent}26`,color:accent}:{borderColor:'rgba(255,255,255,0.15)'}}>{n===30?'30+':n}</button>))}
          </div>
          <p className="mt-5 text-center text-xs leading-relaxed text-zinc-400">{lang==='tr'?'Büyük gruplar için lütfen iletişim bilgilerinizi bırakın, size ulaşalım.':lang==='ar'?'للمجموعات الكبيرة، يرجى ترك بيانات الاتصال وسنتواصل معك.':'For large parties, please leave your contact details and we will get in touch.'}</p>
          <button onClick={()=>setResStep(2)} className="mt-5 w-full rounded-full py-4 font-black uppercase tracking-widest text-white" style={{background:accent}}>{t.next}</button>
        </> : <>
          <DialogTitle>{t.details}</DialogTitle>
          <DialogDescription className="mt-1">{t.tableFor} {party} · {restaurant.name}</DialogDescription>
          <div className="mt-6 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">{t.date}
              <input type="date" value={resForm.date} onChange={e=>setResForm({...resForm,date:e.target.value})} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none [color-scheme:dark]"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">{t.time}
              <input type="time" value={resForm.time} onChange={e=>setResForm({...resForm,time:e.target.value})} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none [color-scheme:dark]"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">{t.name}
              <input value={resForm.name} onChange={e=>setResForm({...resForm,name:e.target.value})} placeholder={t.yourName} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none placeholder:text-zinc-500"/></label>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">{t.phone}
              <input type="tel" value={resForm.phone} onChange={e=>setResForm({...resForm,phone:e.target.value})} placeholder={t.phoneNumber} className="mt-1.5 h-12 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-white outline-none placeholder:text-zinc-500"/></label>
          </div>
          {resError && <p className="mt-3 text-sm font-semibold text-red-400">{resError}</p>}
          <div className="mt-7 flex gap-3">
            <button onClick={()=>setResStep(1)} className="rounded-full border border-white/25 px-6 py-4 font-bold text-white">{t.back}</button>
            <button disabled={resBusy||!resForm.date||!resForm.time||!resForm.name.trim()||!resForm.phone.trim()} onClick={submitReservation}
              className="flex-1 rounded-full py-4 font-black uppercase tracking-widest text-white disabled:opacity-40" style={{background:accent}}>{resBusy?t.sending:t.requestTable}</button>
          </div>
        </>}
      </DialogContent>
    </Dialog>
  </main>;
}
