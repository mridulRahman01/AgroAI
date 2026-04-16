import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function getProjectRef(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return url.match(/https:\/\/([^.]+)\./)?.[1] ?? '';
}

function injectTokenFromHeader(request: NextRequest): void {
  const token = request.headers.get('x-sb-token');
  if (!token) return;
  const hasCookie = request.cookies
    .getAll()
    .some((c) => c.name.includes('auth-token'));
  if (hasCookie) return;
  request.cookies.set(`sb-${getProjectRef()}-auth-token`, token);
}

const PROTECTED_PATHS = ['/farmer-dashboard', '/admin-dashboard', '/crop-analysis-page', '/ai-chat-page'];
const ADMIN_ONLY_PATHS = ['/admin-dashboard', '/admin-user-management'];
const FARMER_ONLY_PATHS = ['/farmer-dashboard'];
const AUTH_PATHS = ['/login', '/register'];

export async function middleware(request: NextRequest) {
  injectTokenFromHeader(request);
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  let user: any = null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (
      error &&
      (error.message?.includes('Refresh Token Not Found') ||
        error.message?.includes('Invalid Refresh Token') ||
        (error as any).code === 'refresh_token_not_found')
    ) {
      // Stale session — clear all auth cookies and treat as unauthenticated
      const response = NextResponse.next({ request });
      request.cookies.getAll().forEach((cookie) => {
        if (cookie.name.includes('auth-token') || cookie.name.startsWith('sb-')) {
          response.cookies.set(cookie.name, '', { maxAge: 0, path: '/' });
        }
      });
      user = null;
      const pathname = request.nextUrl.pathname;
      const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
      if (isProtected) {
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        url.searchParams.set('next', pathname);
        const redirectResponse = NextResponse.redirect(url);
        request.cookies.getAll().forEach((cookie) => {
          if (cookie.name.includes('auth-token') || cookie.name.startsWith('sb-')) {
            redirectResponse.cookies.set(cookie.name, '', { maxAge: 0, path: '/' });
          }
        });
        return redirectResponse;
      }
      return response;
    }
    user = data?.user ?? null;
  } catch {
    user = null;
  }

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));

  // Redirect unauthenticated users from protected routes
  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  if (user && isAuthPage) {
    const role =
      user.user_metadata?.role ||
      user.raw_user_meta_data?.role ||
      user.app_metadata?.role ||
      'farmer';
    const url = request.nextUrl.clone();
    url.pathname = role === 'admin' ? '/admin-dashboard' : '/farmer-dashboard';
    return NextResponse.redirect(url);
  }

  // Role-based route protection: prevent farmers from accessing admin routes
  if (user) {
    const role =
      user.user_metadata?.role ||
      user.raw_user_meta_data?.role ||
      user.app_metadata?.role ||
      'farmer';

    const isAdminOnly = ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p));
    const isFarmerOnly = FARMER_ONLY_PATHS.some((p) => pathname.startsWith(p));

    if (isAdminOnly && role !== 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/farmer-dashboard';
      return NextResponse.redirect(url);
    }

    if (isFarmerOnly && role === 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin-dashboard';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
