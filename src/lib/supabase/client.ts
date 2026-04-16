import { createBrowserClient } from '@supabase/ssr';

let clientInstance: ReturnType<typeof createBrowserClient> | null = null;

export function createClient() {
  if (clientInstance) return clientInstance;

  clientInstance = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        debug: false,
      },
    }
  );

  return clientInstance;
}

/**
 * Call once at app startup (in AuthProvider) to silence Supabase's internal
 * console.error calls for stale refresh-token errors.
 */
export function suppressSupabaseAuthErrors() {
  if (typeof window === 'undefined') return;

  const _origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const msg = String(args[0] ?? '');
    if (
      msg.includes('AuthApiError') ||
      msg.includes('Refresh Token Not Found') ||
      msg.includes('Invalid Refresh Token') ||
      msg.includes('refresh_token_not_found') ||
      msg.includes('invalid_grant') ||
      msg.includes('rate limit') ||
      msg.includes('Rate limit')
    ) {
      return; // swallow silently
    }
    _origError(...args);
  };

  const _origWarn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    const msg = String(args[0] ?? '');
    if (
      msg.includes('Refresh Token Not Found') ||
      msg.includes('Invalid Refresh Token') ||
      msg.includes('refresh_token_not_found') ||
      msg.includes('AuthApiError')
    ) {
      return;
    }
    _origWarn(...args);
  };
}
