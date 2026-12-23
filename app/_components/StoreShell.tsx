'use client';

import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/catalogue', label: 'All Products', icon: '🛍️' },
  { href: '/categories', label: 'Categories', icon: '📂' },
  { href: '/brands', label: 'Brands', icon: '🏷️' },
  { href: '/bestsellers', label: 'Bestsellers', icon: '⭐' },
  { href: '/quiz', label: 'Beauty Quiz', icon: '💄' },
  { href: '/profile', label: 'Profile', icon: '👤' },
];

const ACCOUNT_NAV_ITEMS = [
  { href: '/profile', label: 'My Profile', icon: '👤' },
  { href: '/profile/beauty', label: 'Beauty Profile', icon: '💄' },
  { href: '/cart', label: 'Cart', icon: '🛒' },
  { href: '/checkout', label: 'Checkout', icon: '💳' },
];

export function StoreSidebar({
  activePage,
  showAccountNav,
  children,
}: {
  activePage: string;
  showAccountNav?: boolean;
  children?: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = showAccountNav ? ACCOUNT_NAV_ITEMS : NAV_ITEMS;

  return (
    <aside
      style={{
        width: 360,
        backgroundColor: '#fcfbfd',
        borderRight: '1px solid #ece8e8',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        overflowY: 'auto',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: '24px 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          borderBottom: '1px solid #ece8e8',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            backgroundColor: '#6d3b47',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fcfbfd',
            fontWeight: 700,
          }}
        >
          RR
        </div>
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 24,
            color: '#1f181d',
          }}
        >
          Rona Raga
        </div>
      </div>

      {children ? <div style={{ paddingTop: 16 }}>{children}</div> : null}

      <nav style={{ padding: '24px 26px', flex: 1, overflowY: 'auto' }}>
        {navItems.map(item => {
          const isActive =
            activePage === item.href.split('/')[1] ||
            activePage === item.label.toLowerCase().replace(' ', '-');
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 8,
                color: isActive ? '#6d3b47' : '#665b63',
                backgroundColor: isActive ? '#f3ebef' : 'transparent',
                textDecoration: 'none',
                marginBottom: 8,
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 16,
                fontWeight: isActive ? 600 : 400,
                transition: 'background-color 0.2s, color 0.2s',
              }}
            >
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          background: 'none',
          border: 'none',
          padding: '16px 26px',
          cursor: 'pointer',
          fontFamily: "'Montserrat', sans-serif",
          fontSize: 14,
          color: '#6d3b47',
          width: '100%',
          textAlign: 'left',
          borderTop: '1px solid #ece8e8',
        }}
      >
        {collapsed ? 'Expand Menu' : 'Collapse Menu'}
      </button>
    </aside>
  );
}

export function StoreHeader({ placeholder }: { placeholder?: string }) {
  const [search, setSearch] = useState('');

  return (
    <header
      style={{
        height: 80,
        borderBottom: '1px solid #ece8e8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        backgroundColor: '#fcfbfd',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, flex: 1 }}>
        <button
          onClick={() => {}}
          style={{
            background: 'none',
            border: 'none',
            padding: 8,
            cursor: 'pointer',
            color: '#1f181d',
            fontSize: 24,
          }}
        >
          ☰
        </button>
        <div
          style={{
            flex: 1,
            maxWidth: 600,
            backgroundColor: '#f5f1f3',
            borderRadius: 8,
            border: '1px solid #e5dce2',
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
          }}
        >
          <Image src="/images/search-icon.png" alt="Search" width={20} height={20} style={{ opacity: 0.6 }} />
          <input
            type="text"
            placeholder={placeholder || 'Search beauty products'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            onSubmit={e => e.preventDefault()}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 15,
              color: '#1f181d',
            }}
          />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <a href="/profile" style={{ textDecoration: 'none', color: '#6d3b47', fontWeight: 600, fontSize: 15 }}>
          My profile
        </a>
        <a href="/cart" style={{ textDecoration: 'none', color: '#1f181d', position: 'relative' }}>
          🛒
        </a>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer
      style={{
        backgroundColor: '#1f181d',
        color: '#fcfbfd',
        padding: '40px 60px 24px',
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40, marginBottom: 40 }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, marginBottom: 16 }}>
            Rona Raga
          </div>
          <div style={{ fontSize: 14, color: '#d9ccd3', lineHeight: 1.6 }}>
            Your Beauty, Your Way.<br />
            Skincare &amp; makeup that truly understands your skin.
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Customer Care</div>
          <div style={{ fontSize: 14, color: '#d9ccd3', lineHeight: 1.8 }}>
            Layanan Pengaduan Konsumen PT Rona Raga<br />
            Ruko Indonesia<br />
            cs@roraraga.com<br />
            roraraga.com<br />
            Ikuti kami di media sosial kami
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Payment Method</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 14, color: '#d9ccd3' }}>
              Bank BNI, BCA, BRI, Mandiri, Visa, Mastercard, GoPay, OVO, DANA
            </div>
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Newsletter</div>
          <div style={{ fontSize: 14, color: '#d9ccd3', lineHeight: 1.8 }}>
            Subscribe to our newsletter for the latest beauty tips and promotions.
          </div>
        </div>
      </div>
      <div
        style={{
          borderTop: '1px solid #3a2e33',
          paddingTop: 20,
          fontSize: 13,
          color: '#9d8994',
          textAlign: 'center',
        }}
      >
        © 2026 Rona Raga Beauty. All rights reserved.
      </div>
    </footer>
  );
}