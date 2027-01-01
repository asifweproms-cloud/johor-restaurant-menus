import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === '/admin/login' || pathname === '/api/admin/login';
  if (isLogin) return NextResponse.next();
  const token = req.cookies.get('admin_session')?.value;
  let ok = false;
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-me-32-chars-minimum');
      const { payload } = await jwtVerify(token, secret);
      ok = payload.role === 'admin';
    } catch { ok = false; }
  }
  if (ok) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const url = req.nextUrl.clone(); url.pathname = '/admin/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
