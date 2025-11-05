'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/firebase';

export function useAuthSession() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isUserLoading) {
      return; // Wait until user status is resolved
    }

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (user && isAuthPage) {
      router.replace('/dashboard');
    } else if (!user && !isAuthPage && pathname !== '/') {
      router.replace('/login');
    }
  }, [user, isUserLoading, router, pathname]);

  return { user, isUserLoading };
}
