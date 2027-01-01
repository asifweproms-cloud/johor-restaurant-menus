import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
export const SESSION_COOKIE = 'admin_session';
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-me-32-chars-minimum');
export async function createSession(email: string) {
  const token = await new SignJWT({ email, role: 'admin' }).setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt().setExpirationTime('12h').sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60*60*12 });
}
export async function destroySession() { (await cookies()).delete(SESSION_COOKIE); }
export async function verifyToken(token?: string) {
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, secret()); return payload.role === 'admin' ? payload : null; }
  catch { return null; }
}
export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifyToken(token);
}
