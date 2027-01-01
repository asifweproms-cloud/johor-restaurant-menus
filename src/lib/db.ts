import { PrismaClient } from '@prisma/client';
import { seedDb } from './seed-db';

// On Vercel (serverless) SQLite writes don't persist, so reads/admin run
// on the embedded verified seed data (508 items). Set DATA_SOURCE=seed to
// force this anywhere; set a real Postgres DATABASE_URL + provider for
// persistent admin edits in production (see README).
const useSeed = process.env.DATA_SOURCE === 'seed' || !!process.env.VERCEL || !process.env.DATABASE_URL;
const g = globalThis as unknown as { prisma?: PrismaClient };
export const db: PrismaClient = useSeed
  ? (seedDb as unknown as PrismaClient)
  : (g.prisma ?? new PrismaClient());
if (!useSeed && process.env.NODE_ENV !== 'production') g.prisma = db;
