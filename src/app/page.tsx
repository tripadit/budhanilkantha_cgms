'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      const roleRoutes = {
        CITIZEN: '/citizen',
        ADMIN: '/admin',
        OFFICER: '/officer',
        SUPER_ADMIN: '/super-admin',
        SUPPORT: '/support',
        AUDITOR: '/auditor',
      };
      router.push(roleRoutes[user.role]);
    } else {
      router.push('/login');
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="h-12 w-12 bg-primary rounded-full" />
        <p className="text-muted-foreground">Redirecting...</p>
      </div>
    </div>
  );
}
