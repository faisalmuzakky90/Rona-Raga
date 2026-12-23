'use client';

import React, { useEffect, useState } from 'react';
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
  | 'beauty-profile'
  | 'admin';

const COMPACT_BREAKPOINT = 1200;
const SIDEBAR_FULL = 360;
const SIDEBAR_COLLAPSED = 200;

function useIsNarrowWindow(breakpointPx = COMPACT_BREAKPOINT) {
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const check = () => setIsNarrow(window.innerWidth <= breakpointPx);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [breakpointPx]);

  return isNarrow;
}

export function StoreSidebar({
  activePage = 'home',
  showAccountNav = false,
  children,
}: {
  activePage?: ActiveNav;
  showAccountNav?: boolean;
  children?: React.ReactNode;
}) {
  const { isLoggedIn, isAdmin } = useStore();
  const isNarrow = useIsNarrowWindow();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const displayAccount = showAccountNav || isLoggedIn;

  const showMenuItems = !isNarrow || isMenuOpen;

  const layoutWidth = isNarrow ? SIDEBAR_COLLAPSED : SIDEBAR_FULL;
  const asideWidth = isNarrow && !isMenuOpen ? SIDEBAR_COLLAPSED : SIDEBAR_FULL;

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', `${layoutWidth}px`);
  }, [layoutWidth]);

  useEffect(() => {
    if (!isNarrow) setIsMenuOpen(false);
  }, [isNarrow]);

  const navItems: { key: ActiveNav; label: string; href: string; icon: string }[] = [
    { key: 'home', label: 'Home', href: '/', icon: '/images/icon-home.svg' },
    { key: 'categories', label: 'Categories', href: '/categories', icon: '/images/icon-categories.svg' },
    { key: 'brands', label: 'Brands', href: '/brands', icon: '/images/icon-brands.svg' },
    { key: 'quiz', label: 'Beauty Quiz', href: '/quiz', icon: '/images/icon-quiz.svg' },
    { key: 'bestsellers', label: 'Best Sellers', href: '/bestsellers', icon: '/images/icon-bestseller.svg' },
  ];

  const closeIfNarrow = () => {
    if (isNarrow) setIsMenuOpen(false);
  };

  return (
    <>
      {isNarrow && isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 25, backgroundColor: 'rgba(0,0,0,0.15)' }}
        />
      )}

      <aside
        style={{
          width: asideWidth,
          height: 'calc(100vh / var(--scale, 1))',
          backgroundColor: '#f4eff3',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          padding: isNarrow ? '36px 0 32px 0' : '53px 0 32px 0',
          overflowY: 'auto',
          overflowX: 'hidden',
          boxSizing: 'border-box',
          borderRight: '1px solid #e5dce2',
          transition: 'width 0.2s ease',
        }}
      >
        <div style={{ paddingLeft: isNarrow ? 20 : 76 }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <span
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: isNarrow ? 36 : 48,
                color: '#1f181d',
                letterSpacing: isNarrow ? '-2px' : '-2.88px',
                whiteSpace: 'nowrap',
                display: 'block',
              }}
            >
              Rona Raga
            </span>
          </Link>
        </div>

        {isNarrow && (
          <div style={{ marginTop: 24, paddingLeft: 20 }}>
            <button
              type="button"
              onClick={() => setIsMenuOpen(prev => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={isMenuOpen}
              style={{
                width: 76,
                height: 68,
                backgroundColor: '#e5dce2',
                border: '1px solid rgba(31, 24, 29, 0.18)',
                borderRadius: 14,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span style={{ width: 36, height: 4, backgroundColor: '#1f181d', borderRadius: 2 }} />
              <span style={{ width: 36, height: 4, backgroundColor: '#1f181d', borderRadius: 2 }} />
              <span style={{ width: 36, height: 4, backgroundColor: '#1f181d', borderRadius: 2 }} />
            </button>
          </div>
        )}

        {showMenuItems && (
          <nav style={{ marginTop: isNarrow ? 32 : 65, padding: '0 26px', width: '100%', boxSizing: 'border-box' }}>
            {navItems.map(item => {
              const isActive = activePage === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={closeIfNarrow}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 22,
                    height: 75,
                    paddingLeft: 38,
                    paddingRight: 16,
                    borderRadius: 10,
                    backgroundColor: isActive ? '#e5dce2' : 'transparent',
                    marginBottom: 4,
                    textDecoration: 'none',
                    boxSizing: 'border-box',
                  }}
                >
                  <Image src={item.icon} alt={item.label} width={50} height={50} style={{ flexShrink: 0 }} />
                  <span
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: isActive ? 600 : 400,
                      fontSize: 24,
                      color: isActive ? '#665b63' : '#1f181d',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}

        {showMenuItems && displayAccount && (
          <div style={{ marginTop: 28, padding: '0 40px', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 14 }} />
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 600,
                fontSize: 12,
                letterSpacing: '0.08em',
                color: '#665b63',
                paddingLeft: 24,
                marginBottom: 10,
              }}
            >
              MY ACCOUNT
            </div>
            {[
              { key: 'profile', href: '/profile', icon: '/images/icon-person.svg', label: 'My profile' },
              { key: 'beauty-profile', href: '/profile/beauty', icon: '/images/icon-quiz.svg', label: 'Beauty profile' },
            ].map(item => (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeIfNarrow}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  height: 56,
                  paddingLeft: 24,
                  paddingRight: 16,
                  borderRadius: 10,
                  backgroundColor: activePage === item.key ? '#e5dce2' : 'transparent',
                  textDecoration: 'none',
                  marginBottom: 4,
                  boxSizing: 'border-box',
                }}
              >
                <Image src={item.icon} alt={item.label} width={24} height={24} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: activePage === item.key ? 600 : 400,
                    fontSize: 20,
                    color: '#1f181d',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* ===== Admin Panel (hanya kalau role admin) ===== */}
        {showMenuItems && isAdmin && (
          <div style={{ marginTop: 28, padding: '0 40px', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 14 }} />
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 600,
                fontSize: 12,
                letterSpacing: '0.08em',
                color: '#6d3b47',
                paddingLeft: 24,
                marginBottom: 10,
              }}
            >
              ADMIN PANEL
            </div>
            {[
              { key: 'admin-products', href: '/admin/products', icon: '/images/icon-categories.svg', label: 'Kelola Produk' },
              { key: 'admin-orders', href: '/admin/orders', icon: '/images/icon-bestseller.svg', label: 'Kelola Pesanan' },
            ].map(item => (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeIfNarrow}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  height: 56,
                  paddingLeft: 24,
                  paddingRight: 16,
                  borderRadius: 10,
                  backgroundColor: activePage === 'admin' ? '#e5dce2' : 'transparent',
                  textDecoration: 'none',
                  marginBottom: 4,
                  boxSizing: 'border-box',
                }}
              >
                <Image src={item.icon} alt={item.label} width={24} height={24} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: activePage === 'admin' ? 600 : 400,
                    fontSize: 20,
                    color: '#1f181d',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        )}

        {children}
      </aside>
    </>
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
        boxSizing: 'border-box',
      }}
    >
      <form
        onSubmit={handleSearch}
        style={{
          flex: 1,
          minWidth: 0,
          height: 62,
          backgroundColor: '#e5dce2',
          border: '2px solid #f4eff3',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 10,
          paddingRight: 12,
          gap: 10,
          boxSizing: 'border-box',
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
            minWidth: 0,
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
              gap: 8,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 500,
              fontSize: 22,
              color: '#1f181d',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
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
              whiteSpace: 'nowrap',
            }}
          >
            Login
          </Link>
        )}

        <Link href="/cart" style={{ position: 'relative', width: 57, height: 63, display: 'block', flexShrink: 0 }}>
          <Image src="/images/shopping-bag.png" alt="Shopping Bag" fill style={{ objectFit: 'contain' }} />
          {totalCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 2,
                right: -4,
                minWidth: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: '#6d3b47',
                color: '#fcfbfd',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: 11,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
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
          padding: '40px 48px',
          marginTop: 'auto',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, marginBottom: 32 }}>
          <div>
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 48,
                color: '#1f181d',
                letterSpacing: '-2.88px',
                lineHeight: 1,
              }}
            >
              Rona Raga
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 400,
                fontSize: 20,
                color: 'rgba(31,24,29,0.6)',
                marginTop: 8,
              }}
            >
              Your Beauty, Your Way
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: 8 }}>
            <Image src="/images/icon-instagram.svg" alt="Instagram" width={48} height={48} />
            <Image src="/images/icon-twitter.svg" alt="Twitter/X" width={48} height={48} />
            <Image src="/images/icon-tiktok.svg" alt="TikTok" width={48} height={48} />
          </div>
        </div>

        <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 32 }} />

        <div style={{ display: 'flex', gap: 36 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 22, color: '#1f181d', marginBottom: 16 }}>
              Payment Method
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <Image src="/images/pay-bri.png" alt="BRI" width={100} height={54} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-bni.png" alt="BNI" width={72} height={40} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-bca.png" alt="BCA" width={96} height={70} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-mandiri.png" alt="Mandiri" width={72} height={44} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-spay.png" alt="ShopeePay" width={82} height={36} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-gopay.png" alt="GoPay" width={96} height={96} style={{ objectFit: 'contain' }} />
              <Image src="/images/pay-ovo.png" alt="OVO" width={80} height={80} style={{ objectFit: 'contain' }} />
            </div>
          </div>

          <div style={{ width: 380 }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 22, color: '#1f181d', marginBottom: 12 }}>
              Customer Care
            </div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 300, fontSize: 15, color: '#665b63', marginBottom: 8 }}>
              Layanan Pengaduan Konsumen PT Rona Raga Ritel Indonesia
            </div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 15, color: '#6d3b47', marginBottom: 8 }}>
              cs@sociolla.com
              <br />
              0811987881 (WhatsApp)
            </div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 300, fontSize: 13, color: '#665b63', lineHeight: 1.5 }}>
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