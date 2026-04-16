'use client';
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

/**
 * usePageLoader — wraps router.push with a full-screen loader.
 * Usage:
 *   const { navigate, loading } = usePageLoader();
 *   <button onClick={() => navigate('/dashboard')}>Go</button>
 */
export function usePageLoader() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('লোড হচ্ছে...');

  const navigate = useCallback(
    (href: string, loaderMessage?: string) => {
      setMessage(loaderMessage || 'লোড হচ্ছে...');
      setLoading(true);
      // Small delay so the loader renders before navigation
      setTimeout(() => {
        router.push(href);
      }, 80);
    },
    [router]
  );

  return { navigate, loading, message };
}
