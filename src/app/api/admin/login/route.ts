import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createSession } from '@/lib/auth';
const schema=z.object({email:z.string().email(),password:z.string().min(1)});
const attempts=new Map<string,{count:number;until:number}>();
export async function POST(req:NextRequest){
 const ip=req.headers.get('x-forwarded-for')||'local';
 const rec=attempts.get(ip);
 if(rec && rec.count>=8 && Date.now()<rec.until) return NextResponse.json({error:'Too many attempts. Try again later.'},{status:429});
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:'Invalid email or password.'},{status:401});
 const {email,password}=parsed.data;
 const okEmail=email.toLowerCase()===(process.env.ADMIN_EMAIL||'').toLowerCase();
 const hash=process.env.ADMIN_PASSWORD_HASH||'';
 const okPass=hash ? await bcrypt.compare(password,hash) : false;
 if(!okEmail||!okPass){
   const r=attempts.get(ip)??{count:0,until:0}; r.count++; r.until=Date.now()+15*60*1000; attempts.set(ip,r);
   return NextResponse.json({error:'Invalid email or password.'},{status:401});
 }
 attempts.delete(ip);
 await createSession(email);
 return NextResponse.json({ok:true});
}
