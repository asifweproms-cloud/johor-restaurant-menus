"use client";
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export type AdminItem = { id:string; number:number; name:string; description:string; priceLabel:string|null; priceTbc:boolean;
  menuType:string; visible:boolean; signature:boolean; restaurant:{slug:string;name:string}; category:{id:string;name:string} };
export type AdminCategory = { id:string; name:string; menuType:string; restaurantSlug:string };
const RESTAURANTS = [
  {slug:'singgah-selalu',name:'Singgah Selalu'},{slug:'bundoo-khan',name:'Bundoo Khan'},
  {slug:'al-tarbouch',name:'Al Tarbouch'},{slug:'drinks',name:'Drinks (shared)'}];

export function MenuManager({ items, categories, initialRestaurant }: { items:AdminItem[]; categories:AdminCategory[]; initialRestaurant:string }) {
  const router = useRouter();
  const [restaurant,setRestaurant]=useState(initialRestaurant||'all');
  const [type,setType]=useState('all');
  const [category,setCategory]=useState('all');
  const [query,setQuery]=useState('');
  const [editing,setEditing]=useState<AdminItem|null>(null);
  const [adding,setAdding]=useState(false);
  const [busy,setBusy]=useState(false);

  const catOptions = useMemo(()=>categories.filter(c=>(restaurant==='all'||c.restaurantSlug===restaurant)&&(type==='all'||c.menuType===type)),[categories,restaurant,type]);
  const filtered = useMemo(()=>items.filter(i=>
    (restaurant==='all'||i.restaurant.slug===restaurant) &&
    (type==='all'||i.menuType===type) &&
    (category==='all'||i.category.name===category) &&
    (!query || (i.name+' '+i.description).toLowerCase().includes(query.toLowerCase()))
  ),[items,restaurant,type,category,query]);

  const notify=(m:string,ok=true)=>{ if(ok) toast.success(m); else toast.error(m); };
  const patch=async(id:string,data:Record<string,unknown>,msg:string)=>{
    setBusy(true);
    const res=await fetch(`/api/admin/items/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    setBusy(false);
    if(!res.ok){ notify('Save failed. Please try again.',false); return false; }
    notify(msg); router.refresh(); return true;
  };
  const remove=async(item:AdminItem)=>{
    if(!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    const res=await fetch(`/api/admin/items/${item.id}`,{method:'DELETE'});
    if(res.ok){ notify('Dish deleted.'); router.refresh(); } else notify('Delete failed.',false);
  };

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-sans font-bold tracking-tight text-3xl text-white">Menu items</h1>
      <p className="mt-1 text-sm text-zinc-400">{filtered.length} of {items.length} items · admin changes appear on customer menus immediately.</p></div>
      <Button onClick={()=>setAdding(true)}><Plus className="h-4 w-4"/> Add dish</Button>
    </div>

    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Select value={restaurant} onValueChange={v=>{setRestaurant(v);setCategory('all');}}>
        <SelectTrigger aria-label="Restaurant"><SelectValue/></SelectTrigger>
        <SelectContent><SelectItem value="all">All restaurants</SelectItem>
        {RESTAURANTS.map(r=><SelectItem key={r.slug} value={r.slug}>{r.name}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={type} onValueChange={v=>{setType(v);setCategory('all');}}>
        <SelectTrigger aria-label="Menu type"><SelectValue/></SelectTrigger>
        <SelectContent><SelectItem value="all">Food + Beverage</SelectItem><SelectItem value="food">Food</SelectItem><SelectItem value="beverage">Beverage</SelectItem></SelectContent>
      </Select>
      <Select value={category} onValueChange={setCategory}>
        <SelectTrigger aria-label="Category"><SelectValue/></SelectTrigger>
        <SelectContent><SelectItem value="all">All categories</SelectItem>
        {[...new Set(catOptions.map(c=>c.name))].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
      </Select>
      <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"/>
        <Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search dishes…" className="pl-9"/></label>
    </div>

    <div className="mt-6 rounded-3xl border border-white/10">
      <Table className="min-w-[760px]">
        <TableHeader><TableRow><TableHead>Dish</TableHead><TableHead>Restaurant / Category</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {filtered.map(i=>(
            <TableRow key={i.id} className={cn('bg-zinc-950',!i.visible&&'opacity-50')}>
              <TableCell className="max-w-xs">
                <p className="font-semibold text-white">{i.number}. {i.name} {i.signature&&<Sparkles className="inline h-3.5 w-3.5 text-amber-400"/>}</p>
                <p className="line-clamp-1 text-xs text-zinc-500">{i.description}</p></TableCell>
              <TableCell className="text-zinc-300">{i.restaurant.name}<br/><span className="text-xs text-zinc-500">{i.category.name} · {i.menuType}</span></TableCell>
              <TableCell className="font-bold text-amber-400">{i.priceTbc?'— no price':i.priceLabel}</TableCell>
              <TableCell><Badge variant={i.visible?'success':'secondary'}>{i.visible?'Visible':'Hidden'}</Badge></TableCell>
              <TableCell>
                <div className="flex justify-end gap-1.5">
                  <button title="Edit" onClick={()=>setEditing(i)} className="rounded-lg bg-white/5 p-2 text-zinc-200 hover:bg-white/15"><Pencil className="h-4 w-4"/></button>
                  <button title={i.visible?'Hide':'Show'} disabled={busy} onClick={()=>patch(i.id,{visible:!i.visible},i.visible?'Dish hidden from customers.':'Dish is now visible.')} className="rounded-lg bg-white/5 p-2 text-zinc-200 hover:bg-white/15">{i.visible?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button>
                  <button title="Delete" onClick={()=>remove(i)} className="rounded-lg bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"><Trash2 className="h-4 w-4"/></button>
                </div></TableCell>
            </TableRow>))}
          {filtered.length===0 && <TableRow><TableCell colSpan={5} className="py-14 text-center text-zinc-500">No dishes match these filters.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>


    <DishDialog open={!!editing} onClose={()=>setEditing(null)} title="Edit dish"
      item={editing} categories={categories} busy={busy}
      onSave={async(data)=>{ if(editing && await patch(editing.id,data,'Dish saved.')) setEditing(null); }} />
    <DishDialog open={adding} onClose={()=>setAdding(false)} title="Add dish" item={null} categories={categories} busy={busy}
      onSave={async(data)=>{
        setBusy(true);
        const res=await fetch('/api/admin/items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
        setBusy(false);
        if(res.ok){ notify('Dish added.'); setAdding(false); router.refresh(); } else notify('Add failed. Check the fields.',false);
      }} />
  </div>;
}

function DishDialog({open,onClose,title,item,categories,busy,onSave}:{
  open:boolean; onClose:()=>void; title:string; item:AdminItem|null; categories:AdminCategory[]; busy:boolean;
  onSave:(data:Record<string,unknown>)=>Promise<void> }) {
  const [form,setForm]=useState({name:'',description:'',priceLabel:'',categoryId:'',restaurantSlug:'singgah-selalu',menuType:'food',visible:true,signature:false});
  const [seededFor,setSeededFor]=useState<string|null>(null);
  const key = item?.id ?? 'new';
  if(open && seededFor!==key){
    setSeededFor(key);
    setForm(item ? { name:item.name, description:item.description, priceLabel:item.priceLabel??'', categoryId:item.category.id,
        restaurantSlug:item.restaurant.slug, menuType:item.menuType, visible:item.visible, signature:item.signature }
      : { name:'',description:'',priceLabel:'',categoryId:'',restaurantSlug:'singgah-selalu',menuType:'food',visible:true,signature:false });
  }
  const catOpts = categories.filter(c=>c.restaurantSlug===form.restaurantSlug && c.menuType===form.menuType);
  const submit=async(e:React.FormEvent)=>{ e.preventDefault();
    const base={ name:form.name, description:form.description, priceLabel:form.priceLabel.trim()||null,
      categoryId:form.categoryId||catOpts[0]?.id, visible:form.visible, signature:form.signature };
    await onSave(item ? base : { ...base, restaurantSlug:form.restaurantSlug, menuType:form.menuType });
  };
  return <Dialog open={open} onOpenChange={o=>{ if(!o) onClose(); }}>
    <DialogContent>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>Leave price empty to show the dish without a price.</DialogDescription>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {!item && <div className="grid grid-cols-2 gap-3">
          <div><Label>Restaurant</Label>
            <Select value={form.restaurantSlug} onValueChange={v=>setForm({...form,restaurantSlug:v,categoryId:''})}>
              <SelectTrigger className="mt-1.5"><SelectValue/></SelectTrigger>
              <SelectContent>{RESTAURANTS.map(r=><SelectItem key={r.slug} value={r.slug}>{r.name}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Menu</Label>
            <Select value={form.menuType} onValueChange={v=>setForm({...form,menuType:v,categoryId:''})}>
              <SelectTrigger className="mt-1.5"><SelectValue/></SelectTrigger>
              <SelectContent><SelectItem value="food">Food</SelectItem><SelectItem value="beverage">Beverage</SelectItem></SelectContent></Select></div>
        </div>}
        <div><Label>Dish name</Label><Input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-1.5"/></div>
        <div><Label>Description</Label>
          <Textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} className="mt-1.5"/></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Price label (RM)</Label><Input value={form.priceLabel} onChange={e=>setForm({...form,priceLabel:e.target.value})} placeholder="RM 25.00" className="mt-1.5"/></div>
          <div><Label>Category</Label>
            <Select value={form.categoryId||catOpts[0]?.id||''} onValueChange={v=>setForm({...form,categoryId:v})}>
              <SelectTrigger className="mt-1.5"><SelectValue/></SelectTrigger>
              <SelectContent>{catOpts.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <div className="flex gap-6 text-sm text-zinc-200">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.visible} onChange={e=>setForm({...form,visible:e.target.checked})} className="h-4 w-4 accent-amber-500"/> Visible to customers</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.signature} onChange={e=>setForm({...form,signature:e.target.checked})} className="h-4 w-4 accent-amber-500"/> Signature</label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy?'Saving…':'Save dish'}</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}
