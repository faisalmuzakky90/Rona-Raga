'use client';

import Link from 'next/link';
import Image from 'next/image';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { useState } from 'react';

export default function BestSellersPage() {
  const { addToCart } = useStore();
  const [addedIndex, setAddedIndex] = useState<number | null>(null);

  const handleAdd = (idx: number) => {
    addToCart({
      id: 'the-ordinary-niacinamide',
      brand: 'The Ordinary',
      name: 'Ordinary Niacinamide 10% + Zinc 1% Serum',
      price: 92000,
      qty: 1,
      image: '/images/product-img.png',
    });
    setAddedIndex(idx);
    setTimeout(() => setAddedIndex(null), 1500);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="bestsellers" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 18,
              color: 'rgba(102, 91, 99, 0.6)',
              marginBottom: 24,
            }}
          >
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              Home
            </Link>{' '}
            / Best Sellers
          </div>

          {/* Top 3 Best Seller Products */}
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 32,
              color: '#1f181d',
              margin: '0 0 24px 0',
            }}
          >
            Top 3 Best Seller Products
          </h1>

          {/* Podium Banner */}
          <section
            style={{
              position: 'relative',
              borderRadius: 10,
              overflow: 'hidden',
              backgroundColor: '#6d3b47',
              padding: '44px 60px 52px 60px',
              marginBottom: 60,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: 44,
            }}
          >
            <Image
              src="/images/bestseller-bg.png"
              alt=""
              fill
              style={{ objectFit: 'cover', opacity: 0.35, pointerEvents: 'none' }}
            />

            {/* #2 */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 240,
                backgroundColor: '#fcfbfd',
                borderRadius: 10,
                padding: '16px 14px 20px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 14,
                  width: 44,
                  height: 52,
                  backgroundColor: '#9b969a',
                  color: '#fcfbfd',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  zIndex: 3,
                }}
              >
                2
              </div>
              <div style={{ position: 'relative', width: '100%', height: 200, marginBottom: 12 }}>
                <Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} />
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>
                The Ordinary
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 14, color: '#1f181d', marginBottom: 14 }}>
                Ordinary Niacinamide 10...
              </div>
              <Link
                href="/products/the-ordinary-niacinamide"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  backgroundColor: '#e5dce2',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 16,
                  padding: '8px 0',
                  borderRadius: 6,
                  textDecoration: 'none',
                }}
              >
                Check Details
              </Link>
            </div>

            {/* #1 */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 276,
                backgroundColor: '#fcfbfd',
                borderRadius: 10,
                padding: '20px 16px 24px',
                boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
                border: '2px solid #e4be44',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 16,
                  width: 50,
                  height: 60,
                  backgroundColor: '#e4be44',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  zIndex: 3,
                }}
              >
                1
              </div>
              <div style={{ position: 'relative', width: '100%', height: 240, marginBottom: 12 }}>
                <Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} />
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, color: '#1f181d' }}>
                The Ordinary
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#1f181d', marginBottom: 16 }}>
                Ordinary Niacinamide 10% + ...
              </div>
              <Link
                href="/products/the-ordinary-niacinamide"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  backgroundColor: '#e5dce2',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 18,
                  padding: '10px 0',
                  borderRadius: 6,
                  textDecoration: 'none',
                }}
              >
                Check Details
              </Link>
            </div>

            {/* #3 */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 240,
                backgroundColor: '#fcfbfd',
                borderRadius: 10,
                padding: '16px 14px 20px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 14,
                  width: 44,
                  height: 52,
                  backgroundColor: '#9b7b6a',
                  color: '#fcfbfd',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  zIndex: 3,
                }}
              >
                3
              </div>
              <div style={{ position: 'relative', width: '100%', height: 200, marginBottom: 12 }}>
                <Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} />
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>
                The Ordinary
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 14, color: '#1f181d', marginBottom: 14 }}>
                Ordinary Niacinamide...
              </div>
              <Link
                href="/products/the-ordinary-niacinamide"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  backgroundColor: '#e5dce2',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 16,
                  padding: '8px 0',
                  borderRadius: 6,
                  textDecoration: 'none',
                }}
              >
                Check Details
              </Link>
            </div>
          </section>

          {/* TOP RATED MAKE UP */}
          <section style={{ marginBottom: 60 }}>
            <div
              style={{
                backgroundColor: '#6d3b47',
                padding: '18px 0',
                textAlign: 'center',
                marginBottom: 32,
              }}
            >
              <span
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 36,
                  color: '#fcfbfd',
                  letterSpacing: '0.04em',
                }}
              >
                TOP RATED MAKE UP
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8249;</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28, flex: 1 }}>
                {[0, 1, 2, 3].map(i => (
                  <Link
                    key={i}
                    href="/products/make-over-two-way-cake"
                    style={{
                      backgroundColor: '#fcfbfd',
                      borderRadius: 10,
                      padding: 12,
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 12 }}>
                      <Image src="/images/skintific-cleanser.png" alt="Make Over" fill style={{ objectFit: 'contain' }} />
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>
                      Make Over
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d', marginBottom: 10 }}>
                      Perfect Cover Two ...
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>
                        Rp 87.000
                      </span>
                      <span style={{ fontSize: 13, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '3px 8px' }}>
                        12 gr
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8250;</span>
            </div>

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <Link
                href="/categories/makeup"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#e4be44',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 20,
                  padding: '10px 32px',
                  textDecoration: 'none',
                }}
              >
                See All
              </Link>
            </div>
          </section>

          {/* TOP RATED SKINCARE */}
          <section style={{ marginBottom: 60 }}>
            <div
              style={{
                backgroundColor: '#6d3b47',
                padding: '18px 0',
                textAlign: 'center',
                marginBottom: 32,
              }}
            >
              <span
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 36,
                  color: '#fcfbfd',
                  letterSpacing: '0.04em',
                }}
              >
                TOP RATED SKINCARE
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8249;</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28, flex: 1 }}>
                {[0, 1, 2, 3].map(i => (
                  <Link
                    key={i}
                    href="/products/the-ordinary-niacinamide"
                    style={{
                      backgroundColor: '#fcfbfd',
                      borderRadius: 10,
                      padding: 12,
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 12 }}>
                      <Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} />
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>
                      The Ordinary
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d', marginBottom: 10 }}>
                      Ordinary Niacinami...
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>
                        Rp 92.000
                      </span>
                      <span style={{ fontSize: 13, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '3px 8px' }}>
                        30 mL
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8250;</span>
            </div>

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <Link
                href="/categories/skincare"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#e4be44',
                  color: '#1f181d',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 20,
                  padding: '10px 32px',
                  textDecoration: 'none',
                }}
              >
                See All
              </Link>
            </div>
          </section>

          {/* Top Reviewed Products Recently */}
          <section
            style={{
              backgroundColor: '#e5dce2',
              borderRadius: 10,
              padding: '36px 48px 48px',
            }}
          >
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 36,
                color: '#1f181d',
                textAlign: 'center',
                margin: '0 0 32px 0',
              }}
            >
              Top Reviewed Products Recently
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8249;</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, flex: 1 }}>
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    style={{
                      backgroundColor: '#fcfbfd',
                      borderRadius: 10,
                      padding: 20,
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Link href="/products/the-ordinary-niacinamide" style={{ position: 'relative', height: 220, marginBottom: 14, display: 'block' }}>
                      <Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} />
                    </Link>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, color: '#1f181d' }}>
                      The Ordinary
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#1f181d', marginBottom: 10 }}>
                      Ordinary Niacinamide 10% + Zinc 1% Serum
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <Image src="/images/icon-star.svg" alt="Star" width={20} height={20} />
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>
                        5
                      </span>
                    </div>
                    <p
                      style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 13,
                        color: '#665b63',
                        lineHeight: 1.45,
                        margin: '0 0 18px 0',
                        flex: 1,
                      }}
                    >
                      Jujur, awalnya aku ragu karena harganya yang sangat terjangkau dan katanya teksturnya agak &quot;benyek&quot;...{' '}
                      <Link href="/products/the-ordinary-niacinamide" style={{ color: '#6d3b47', fontWeight: 600, textDecoration: 'none' }}>
                        (Read More)
                      </Link>
                    </p>
                    <button
                      onClick={() => handleAdd(i)}
                      style={{
                        width: '100%',
                        height: 44,
                        backgroundColor: '#e4be44',
                        border: 'none',
                        borderRadius: 6,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 700,
                        fontSize: 16,
                        color: '#1f181d',
                      }}
                    >
                      <Image src="/images/icon-cart-add.svg" alt="" width={20} height={20} />
                      <span>{addedIndex === i ? 'Added!' : 'Add To Cart'}</span>
                    </button>
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer' }}>&#8250;</span>
            </div>
          </section>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}
