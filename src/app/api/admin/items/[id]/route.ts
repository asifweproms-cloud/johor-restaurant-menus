import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getAdmin } from '@/lib/auth';
const patchSchema=z.object({
 name:z.string().min(1).max(160).optional(), description:z.string().max(600).optional(),
 priceLabel:z.string().max(60).nullable().optional(), categoryId:z.string().min(1).optional(),
 visible:z.boolean().optional(), signature:z.boolean().optional()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await getAdmin()) return NextResponse.json({error:'Unauthorized'},{status:401});
 const parsed=patchSchema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:'Invalid dish data.'},{status:400});
 const d=parsed.data; const {id}=await params;
 const data:Record<string,unknown>={...d};
 if('priceLabel' in d){ const v=d.priceLabel?.trim()||null; data.priceLabel=v; data.priceTbc=!v; }
 try{ const item=await db.menuItem.update({where:{id},data}); return NextResponse.json({item}); }
 catch{ return NextResponse.json({error:'Dish not found.'},{status:404}); }
}
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await getAdmin()) return NextResponse.json({error:'Unauthorized'},{status:401});
 const {id}=await params;
 try{ await db.menuItem.delete({where:{id}}); return NextResponse.json({ok:true}); }
 catch{ return NextResponse.json({error:'Dish not found.'},{status:404}); }
}
