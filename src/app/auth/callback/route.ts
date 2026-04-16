import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { type NextRequest } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? null;

  // Use the actual request origin so redirects work on both
  // agroguard2361.builtwithrocket.new and agroai.online
  const siteUrl = origin;

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        // If this is a password recovery flow, redirect to reset-password page
        if (next === '/reset-password') {
          return NextResponse.redirect(`${siteUrl}/reset-password`);
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();

        // Check if there's a pending role from the register page (stored in a cookie)
        const pendingRole = request.cookies.get('pending_signup_role')?.value;

        let role =
          user?.user_metadata?.role ||
          user?.raw_user_meta_data?.role ||
          user?.app_metadata?.role;

        // If no role set yet and we have a pending role from signup, apply it
        if (!role && pendingRole && (pendingRole === 'farmer' || pendingRole === 'admin')) {
          role = pendingRole;
          // Update user metadata with the role
          await supabase.auth.updateUser({
            data: { role: pendingRole },
          });
        }

        role = role || 'farmer';

        // If there's a 'next' param (e.g. user was redirected to login from a protected page),
        // send them there after OAuth login instead of the default dashboard
        const defaultPath = role === 'admin' ? '/admin-dashboard' : '/farmer-dashboard';
        const redirectPath = next && next !== '/reset-password' ? next : defaultPath;

        const response = NextResponse.redirect(`${siteUrl}${redirectPath}`);
        // Clear the pending role cookie
        response.cookies.set('pending_signup_role', '', { maxAge: 0, path: '/' });
        return response;
      }
    } catch (err) {
      console.error('Auth callback error:', err);
    }
  }

  return NextResponse.redirect(`${siteUrl}/login?error=auth_callback_failed`);
}
