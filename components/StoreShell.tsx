'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export type ActiveNav =
  | 'home'
  | 'categories'
  | 'brands'
  | 'quiz'
  | 'bestsellers'
  | 'profile'
  | 'beauty-profile';

export function StoreSidebar({
  activePage = 'home',
  showAccountNav = false,
  children,
}: {
  activePage?: ActiveNav;
  showAccountNav?: boolean;
  children?: React.ReactNode;
}) {
  const { isLoggedIn } = useStore();
  const displayAccount = showAccountNav || isLoggedIn;

  const navItems: { key: ActiveNav; label: string; href: string; icon: string }[] = [
    { key: 'home', label: 'Home', href: '/', icon: '/images/icon-home.svg' },
    { key: 'categories', label: 'Categories', href: '/categories', icon: '/images/icon-categories.svg' },
    { key: 'brands', label: 'Brands', href: '/brands', icon: '/images/icon-brands.svg' },
    { key: 'quiz', label: 'Beauty Quiz', href: '/quiz', icon: '/images/icon-quiz.svg' },
    { key: 'bestsellers', label: 'Best Sellers', href: '/bestsellers', icon: '/images/icon-bestseller.svg' },
  ];

  return (
    <aside
      style={{
        width: 360,
        minHeight: '100vh',
        backgroundColor: '#f4eff3',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        padding: '53px 0 32px 0',
        overflowY: 'auto',
      }}
    >
      <div style={{ paddingLeft: 76 }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 48,
              color: '#1f181d',
              letterSpacing: '-2.88px',
            }}
          >
            Rona Raga
          </span>
        </Link>
      </div>

      <nav style={{ marginTop: 65, paddingLeft: 26, paddingRight: 26 }}>
        {navItems.map(item => {
          const isActive = activePage === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                height: 75,
                paddingLeft: 38,
                borderRadius: 10,
                backgroundColor: isActive ? '#e5dce2' : 'transparent',
                marginBottom: 4,
                textDecoration: 'none',
                transition: 'background-color 0.15s',
              }}
            >
              <Image src={item.icon} alt={item.label} width={50} height={50} />
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 24,
                  color: isActive ? '#665b63' : '#1f181d',
                }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {displayAccount && (
        <div style={{ marginTop: 28, paddingLeft: 40, paddingRight: 40 }}>
          <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 24 }} />
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: '0.08em',
              color: '#665b63',
              paddingLeft: 24,
              marginBottom: 14,
            }}
          >
            MY ACCOUNT
          </div>
          <Link
            href="/profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              height: 56,
              paddingLeft: 24,
              borderRadius: 10,
              backgroundColor: activePage === 'profile' ? '#e5dce2' : 'transparent',
              textDecoration: 'none',
              marginBottom: 4,
            }}
          >
            <Image src="/images/icon-person.svg" alt="My profile" width={28} height={28} />
            <span
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: activePage === 'profile' ? 600 : 400,
                fontSize: 20,
                color: '#1f181d',
              }}
            >
              My profile
            </span>
          </Link>
          <Link
            href="/profile/beauty"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              height: 56,
              paddingLeft: 24,
              borderRadius: 10,
              backgroundColor: activePage === 'beauty-profile' ? '#e5dce2' : 'transparent',
              textDecoration: 'none',
            }}
          >
            <Image src="/images/icon-quiz.svg" alt="Beauty profile" width={28} height={28} />
            <span
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: activePage === 'beauty-profile' ? 600 : 400,
                fontSize: 20,
                color: '#1f181d',
              }}
            >
              Beauty profile
            </span>
          </Link>
        </div>
      )}

      {children}
    </aside>
  );
}

export function StoreHeader({ placeholder = 'Search Your Desire Products' }: { placeholder?: string }) {
  const router = useRouter();
  const { isLoggedIn, cart, searchQuery, setSearchQuery } = useStore();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/catalogue${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`);
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 360,
        right: 0,
        height: 151,
        backgroundColor: '#fcfbfd',
        boxShadow: '0px 4px 4px rgba(0,0,0,0.25)',
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        padding: '0 60px',
        gap: 24,
      }}
    >
      <form
        onSubmit={handleSearch}
        style={{
          flex: 1,
          height: 62,
          backgroundColor: '#e5dce2',
          border: '2px solid #f4eff3',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 12,
          paddingRight: 16,
          gap: 14,
        }}
      >
        <button
          type="submit"
          aria-label="Search"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            position: 'relative',
            width: 44,
            height: 38,
            flexShrink: 0,
          }}
        >
          <Image src="/images/search-icon.png" alt="Search" fill style={{ objectFit: 'contain', opacity: 0.6 }} />
        </button>
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: 26,
            color: '#1f181d',
          }}
        />
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
        {isLoggedIn ? (
          <Link
            href="/profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 500,
              fontSize: 22,
              color: '#1f181d',
              textDecoration: 'none',
            }}
          >
            <Image src="/images/icon-person.svg" alt="My profile" width={36} height={36} />
            <span>My profile</span>
          </Link>
        ) : (
          <Link
            href="/login"
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 400,
              fontSize: 24,
              color: '#1f181d',
              textDecoration: 'none',
            }}
          >
            Login
          </Link>
        )}

        <Link
          href="/cart"
          style={{
            position: 'relative',
            width: 57,
            height: 63,
            display: 'block',
            flexShrink: 0,
          }}
        >
          <Image src="/images/shopping-bag.png" alt="Shopping Bag" fill style={{ objectFit: 'contain' }} />
          {totalCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 4,
                right: -4,
                minWidth: 22,
                height: 22,
                borderRadius: '50%',
                backgroundColor: '#6d3b47',
                color: '#fcfbfd',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 5px',
              }}
            >
              {totalCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <>
      <footer
        style={{
          backgroundColor: '#fcfbfd',
          boxShadow: '0px -4px 4px rgba(0,0,0,0.25)',
          padding: '40px 72px',
          marginTop: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <div>
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 64,
                color: '#1f181d',
                letterSpacing: '-3.84px',
                lineHeight: 1,
              }}
            >
              Rona Raga
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 400,
                fontSize: 24,
                color: 'rgba(31,24,29,0.6)',
                marginTop: 8,
              }}
            >
              Your Beauty, Your Way
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: 8 }}>
            <Image src="/images/icon-instagram.svg" alt="Instagram" width={60} height={60} />
            <Image src="/images/icon-twitter.svg" alt="Twitter/X" width={60} height={60} />
            <Image src="/images/icon-tiktok.svg" alt="TikTok" width={60} height={60} />
          </div>
        </div>

        <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 32 }} />

        <div style={{ display: 'flex', gap: 48 }}>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 500,
                fontSize: 24,
                color: '#1f181d',
                marginBottom: 16,
              }}
            >
              Payment Method
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <Image src="/images/pay-bri.png" alt="BRI" width={120} height={64} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-bni.png" alt="BNI" width={80} height={45} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-bca.png" alt="BCA" width={110} height={82} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-mandiri.png" alt="Mandiri" width={80} height={48} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-spay.png" alt="ShopeePay" width={90} height={40} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-gopay.png" alt="GoPay" width={110} height={110} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-ovo.png" alt="OVO" width={90} height={90} style={{ objectFit: 'contain' }} />
            </div>
          </div>

          <div style={{ width: 1, backgroundColor: '#d9ccd3' }} />

          <div style={{ width: 420 }}>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 500,
                fontSize: 24,
                color: '#1f181d',
                marginBottom: 12,
              }}
            >
              Customer Care
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 300,
                fontSize: 16,
                color: '#665b63',
                marginBottom: 8,
              }}
            >
              Layanan Pengaduan Konsumen PT Rona Raga Ritel Indonesia
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 600,
                fontSize: 16,
                color: '#6d3b47',
                marginBottom: 8,
              }}
            >
              cs@sociolla.com
              <br />
              0811987881 (WhatsApp)
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 300,
                fontSize: 14,
                color: '#665b63',
                lineHeight: 1.5,
              }}
            >
              Direktorat Jenderal Perlindungan Konsumen dan Tertib Niaga
              <br />
              Kementerian Perdagangan
              <br />
              Republik Indonesia
              <br />
              <span style={{ fontWeight: 600, color: 'rgba(102,91,99,0.7)' }}>0853-1111-1010 (WhatsApp)</span>
            </div>
          </div>
        </div>
      </footer>
      <div style={{ height: 65, backgroundColor: '#6d3b47', width: '100%' }} />
    </>
  );
}
