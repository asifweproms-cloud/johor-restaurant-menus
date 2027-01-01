"use client";
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
function LoginForm(){
 const router=useRouter(); const params=useSearchParams();
 const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
 const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
 const submit=async(e:React.FormEvent)=>{ e.preventDefault(); setBusy(true); setError('');
  const res=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  setBusy(false);
  if(!res.ok){ const d=await res.json().catch(()=>({})); setError(d.error||'Invalid email or password.'); return; }
  router.push(params.get('next')||'/admin'); router.refresh(); };
 return <main className="flex min-h-dvh items-center justify-center bg-zinc-950 px-5">
  <form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-zinc-900 p-8 shadow-2xl">
   <span className="inline-flex rounded-2xl bg-amber-500/15 p-3 text-amber-400"><Lock className="h-6 w-6"/></span>
   <h1 className="mt-4 font-sans font-bold tracking-tight text-3xl text-white">Admin login</h1>
   <p className="mt-1 text-sm text-zinc-400">Only admin can change dishes and prices. Customers never see this page from the menu.</p>
   <div className="mt-6 space-y-4">
    <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required className="mt-1.5"/></div>
    <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required className="mt-1.5"/></div>
   </div>
   {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
   <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">{busy?'Signing in…':'Sign in'}</Button>
  </form></main>;
}
export default function Page(){ return <Suspense><LoginForm/></Suspense>; }
