'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/app/_components/StoreUX';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoggedIn } = useStore();
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || '/admin/products')}`);
      return;
    }
    if (!isAdmin) {
      toast({
        tone: 'error',
        title: 'Admin only',
        message: 'You do not have admin access.',
      });
      router.replace(`/login?redirect=${encodeURIComponent(pathname || '/admin/products')}`);
    }
  }, [isAdmin, isLoggedIn, pathname, router, toast]);

  if (!isLoggedIn || !isAdmin) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fcfbfd' }}>
        <div style={{ fontSize: 15, color: '#665b63' }}>Redirecting to login...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="admin" />

      <div
        style={{
          marginLeft: 'var(--sidebar-width, 360px)',
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1, minWidth: 0 }}>
          {children}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}