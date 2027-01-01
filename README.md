# Restaurant Menus — Johor Bahru (Next.js)

Premium QR menus for three restaurants opening together in Johor Bahru, Malaysia:
**Singgah Selalu**, **Bundoo Khan** and **Al Tarbouch**, plus one shared beverage menu.

- 508 verified draft items (Singgah Selalu 75, Bundoo Khan 142, Al Tarbouch 203
  including its 22 Traditional Beverages inside the food menu, shared drinks 88).
- One link + one QR code per restaurant: `/singgah-selalu`, `/bundoo-khan`, `/al-tarbouch`.
- Customers only view. **Dishes and prices are changed by admin only**, behind login.
  There is no edit UI on customer pages and admin APIs reject unauthenticated requests.
- Prices in RM with exact PDF price labels. Dishes priced "TBC" in the draft
  (55, all Al Tarbouch) show **no price** and no "TBC" text.
- Photos are PDF reference photos for testing; replace with the client's own
  photos before go-live. PDF footer notes are not copied.
- No phone/address/hours are shown — website details are pending confirmation.

## Stack

Next.js (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui components
(Radix primitives: Sheet, Dialog, Tabs, Select, Dropdown, Table, Badge, Card,
Skeleton, Separator) with `components.json`, lucide-react icons, framer-motion,
Sonner toasts, zod validation, `qrcode`, Prisma ORM.
Admin auth: bcrypt password hash + signed JWT session cookie (`jose`, httpOnly),
middleware protecting `/admin/*` and `/api/admin/*`, login rate-limiting.

## Local setup

```bash
npm install
cp .env.example .env.local   # then edit values (see below)
npx prisma generate
npx prisma db push           # creates prisma/dev.db (SQLite)
npm run db:seed              # imports all 508 items (idempotent)
npm run dev                  # http://localhost:3000
```

### Local test admin login

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` in `.env.local` (local) or in
your host's env vars (deployment). Never commit real credentials. Generate a new hash with:

```bash
node -e "console.log(require('bcryptjs').hashSync('YOUR-NEW-PASSWORD', 10))"
```

and put it in `ADMIN_PASSWORD_HASH`, escaping every `$` as `\$`
(dotenv would otherwise expand parts of the hash as variables). Set `AUTH_SECRET` to a long random value:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Prisma database URL (`file:./dev.db` locally) |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password |
| `AUTH_SECRET` | Secret signing admin session cookies (32+ chars) |
| `NEXT_PUBLIC_BASE_URL` | Public base URL used to build QR codes, e.g. `https://menu.example.com` |

## Admin

- `/admin/login` — sign in
- `/admin` — dashboard (counts, items without price, recent updates)
- `/admin/menu` — filter/search all items; edit name, description, price
  (clear the price to show no price), category, visibility, signature;
  add and delete dishes
- `/admin/qr` — per-restaurant QR codes (PNG download) from `NEXT_PUBLIC_BASE_URL`

- `/admin/reservations` — reservation requests from the customer drawer
  (party size, date, time, name, phone)

Customer menu extras: category photo tiles, Food/Beverage underline tabs,
and an **Ingredients-you-avoid filter** (Dairy/Egg/Gluten/Nuts/Seafood/
Sesame/Soy). The draft PDFs have no allergen data, so the filter is
keyword-based on dish name/description only — it is **not** certified
allergen information. On the Vercel test deployment reservation requests
are accepted and shown in admin in-memory only (not persistent); connect
Postgres/Supabase for durable reservations and admin edits.

Shared drinks are edited once under **Drinks (shared)** and appear in every
restaurant's Beverage menu.

## Production / deploy notes

- Deploy on Vercel (or any Node host): set the env vars above, run
  `npx prisma generate` in build (already in `npm run build`).
- **Vercel test deployment limitation:** serverless filesystems don't persist
  SQLite writes, so on Vercel the app automatically runs on the embedded
  verified seed data (`src/lib/seed-db.ts`, all 508 items). Customer menus
  render reliably and admin login works, but admin edits are in-memory only
  and do **not** persist across restarts/deployments. Connect Postgres/
  Supabase (below) for persistent admin edits.
- Photos live base64-encoded in `assets/images/**.b64` and are decoded into
  `public/images/` by `scripts/decode-images.mjs` on `predev`/`build`
  (the repo is pushed through text-only tooling).
- Database: local/test uses SQLite. For production switch Prisma to Postgres
  (e.g. Supabase): in `prisma/schema.prisma` change the datasource provider to
  `postgresql`, set `DATABASE_URL` to the Postgres connection string, then
  `npx prisma db push && npm run db:seed`. The models migrate as-is.
- Set `NEXT_PUBLIC_BASE_URL` to the real domain **before printing QR codes**.
- Replace reference photos in `public/images/` with the client's final photos,
  and re-check draft prices (TBC items) before go-live.
- Keep `.env.local` out of git; rotate `AUTH_SECRET` and the admin password
  if they were ever shared.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint` ·
`npm run typecheck` · `npm run db:push` · `npm run db:seed` · `npm run db:studio`
