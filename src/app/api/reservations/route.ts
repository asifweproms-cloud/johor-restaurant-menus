import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
const schema = z.object({
  restaurantSlug: z.enum(['singgah-selalu', 'bundoo-khan', 'al-tarbouch']),
  partySize: z.number().int().min(1).max(100),
  date: z.string().min(4).max(20), time: z.string().min(3).max(10),
  name: z.string().trim().min(1).max(120), phone: z.string().trim().min(5).max(30),
});
const attempts = new Map<string, { count: number; until: number }>();
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rec = attempts.get(ip);
  if (rec && rec.count >= 10 && Date.now() < rec.until)
    return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid reservation details.' }, { status: 400 });
  const r = attempts.get(ip) ?? { count: 0, until: 0 };
  r.count++; r.until = Date.now() + 15 * 60 * 1000; attempts.set(ip, r);
  const reservation = await db.reservation.create({ data: parsed.data });
  return NextResponse.json({ ok: true, id: reservation.id }, { status: 201 });
}
