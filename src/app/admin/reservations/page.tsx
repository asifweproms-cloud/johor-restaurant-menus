import { db } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const reservations = await db.reservation.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  return <div>
    <h1 className="font-sans font-bold tracking-tight text-3xl text-white">Reservations</h1>
    <p className="mt-1 text-sm text-zinc-400">Table requests from the customer menus. On the Vercel test deployment these are in-memory only — connect Postgres/Supabase for durable storage.</p>
    <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
      {reservations.length === 0 && <p className="bg-zinc-900 px-5 py-8 text-center text-sm text-zinc-400">No reservation requests yet.</p>}
      {reservations.map(r => (
        <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-zinc-900 px-5 py-4 last:border-0">
          <div>
            <p className="font-semibold text-white">{r.name} · party of {r.partySize}</p>
            <p className="text-xs text-zinc-500">{r.restaurantSlug} · {r.date} at {r.time} · {r.phone}</p>
          </div>
          <Badge variant="secondary">{r.status}</Badge>
        </div>))}
    </div>
  </div>;
}
