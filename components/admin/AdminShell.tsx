'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';

const NAV_ITEMS = [
  { href: '/admin/products', label: 'Products', icon: '📦' },
  { href: '/admin/orders', label: 'Orders', icon: '🧾' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside
      style={{
        width: 280,
        backgroundColor: '#1f181d',
        color: '#fcfbfd',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        flexShrink: 0,
      }}
    >
      <div style={{ padding: '24px 22px', borderBottom: '1px solid #3a2e33' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              backgroundColor: '#e4be44',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#1f181d',
              fontWeight: 700,
            }}
          >
            RR
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20 }}>
              Rona Raga
            </div>
            <div style={{ fontSize: 12, color: '#9d8994' }}>Admin Panel</div>
          </div>
        </div>
      </div>

      <nav style={{ padding: '16px 14px', flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 8,
                color: active ? '#e4be44' : '#d9ccd3',
                backgroundColor: active ? '#3a2e33' : 'transparent',
                textDecoration: 'none',
                marginBottom: 6,
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 15,
                fontWeight: active ? 600 : 400,
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '16px 14px', borderTop: '1px solid #3a2e33', fontSize: 12, color: '#9d8994' }}>
        Demo admin · v1
      </div>
    </aside>
  );
}

export function AdminHeader() {
  const { admin, logout } = useAdminAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/admin/login');
  };

  return (
    <header
      style={{
        height: 72,
        borderBottom: '1px solid #ece8e8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        backgroundColor: '#fcfbfd',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 16, color: '#1f181d' }}>
        Admin Panel
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 14, color: '#665b63' }}>{admin?.name ?? 'Admin'}</span>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: 'transparent',
            border: '1px solid #d9ccd3',
            borderRadius: 6,
            padding: '8px 16px',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 13,
            fontWeight: 600,
            color: '#6d3b47',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <AdminSidebar />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AdminHeader />
        <main style={{ padding: '32px 40px 80px', flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}