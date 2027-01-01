import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getAdmin } from '@/lib/auth';
const createSchema=z.object({
 restaurantSlug:z.string().min(1), categoryId:z.string().min(1), name:z.string().min(1).max(160),
 description:z.string().max(600).default(''), priceLabel:z.string().max(60).nullable().optional(),
 menuType:z.enum(['food','beverage']), signature:z.boolean().default(false), visible:z.boolean().default(true)});
export async function GET(){
 if(!await getAdmin()) return NextResponse.json({error:'Unauthorized'},{status:401});
 const items=await db.menuItem.findMany({include:{restaurant:true,category:true},orderBy:[{restaurant:{sortOrder:'asc'}},{sortOrder:'asc'}]});
 return NextResponse.json({items});
}
export async function POST(req:NextRequest){
 if(!await getAdmin()) return NextResponse.json({error:'Unauthorized'},{status:401});
 const parsed=createSchema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:'Invalid dish data.'},{status:400});
 const d=parsed.data;
 const restaurant=await db.restaurant.findUnique({where:{slug:d.restaurantSlug}});
 if(!restaurant) return NextResponse.json({error:'Restaurant not found.'},{status:404});
 const max=await db.menuItem.aggregate({where:{restaurantId:restaurant.id},_max:{number:true,sortOrder:true}});
 const item=await db.menuItem.create({data:{ number:(max._max.number??0)+1, sortOrder:(max._max.sortOrder??0)+1,
   name:d.name, description:d.description, priceLabel:d.priceLabel?.trim()||null, priceTbc:!d.priceLabel?.trim(),
   menuType:d.menuType, signature:d.signature, visible:d.visible, restaurantId:restaurant.id, categoryId:d.categoryId }});
 return NextResponse.json({item},{status:201});
}
