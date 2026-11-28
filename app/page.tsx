'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

function ProductCard({
  id,
  name,
  brand,
  price,
  volume,
  image = '/images/product-img.png',
  isHighlighted = false,
}: {
  id: string;
  name: string;
  brand: string;
  price: string;
  volume: string;
  image?: string;
  isHighlighted?: boolean;
}) {
  return (
    <Link
      href={`/products/${id}`}
      style={{
        width: 240,
        height: 383,
        backgroundColor: '#fcfbfd',
        borderRadius: 10,
        overflow: 'hidden',
        border: isHighlighted ? '1px solid #e4be44' : '1px solid transparent',
        cursor: 'pointer',
        position: 'relative',
        flexShrink: 0,
        textDecoration: 'none',
        display: 'block',
      }}
    >
      <div
        style={{
          width: '100%',
          height: 250,
          position: 'relative',
          borderRadius: 10,
          overflow: 'hidden',
        }}
      >
        <Image src={image} alt={name} fill style={{ objectFit: 'contain' }} />
      </div>

      <div style={{ padding: '12px 11px 0 11px' }}>
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 24,
            color: '#1f181d',
            marginBottom: 4,
          }}
        >
          {brand}
        </div>
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: 20,
            color: '#1f181d',
            marginBottom: 8,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 24,
              color: '#6d3b47',
            }}
          >
            {price}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 300,
              fontSize: 14,
              color: '#8c8484',
              backgroundColor: 'rgba(252,251,253,0.4)',
              border: '1px solid #ece8e8',
              borderRadius: 10,
              padding: '4px 8px',
            }}
          >
            {volume}
          </div>
        </div>
      </div>
    </Link>
  );
}

const HERO_SLIDES = [
  {
    title: '20% OFF',
    subtitle: 'For Bundling Purchases',
    date: '17 - 25 DES 2026',
    terms: 'S&K Berlaku.',
    ctaHref: '/catalogue',
  },
  {
    title: 'NEW IN',
    subtitle: 'PDRN Glass Skin Essentials',
    date: 'LIMITED EDITION',
    terms: 'S&K Berlaku.',
    ctaHref: '/categories/skincare',
  },
  {
    title: 'BEST DEAL',
    subtitle: 'Up to 40% Off Top Skincare',
    date: 'END OF SEASON',
    terms: 'S&K Berlaku.',
    ctaHref: '/bestsellers',
  },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { isLoggedIn, beautyProfile } = useStore();

  const slide = HERO_SLIDES[currentSlide % HERO_SLIDES.length];

  const products = [
    { id: 'the-ordinary-niacinamide', brand: 'The Ordinary', name: 'Ordinary Niacinami...', price: 'Rp 92.000', volume: '30 mL', image: '/images/product-img.png', isHighlighted: true },
    { id: 'the-ordinary-niacinamide', brand: 'The Ordinary', name: 'Ordinary Niacinami...', price: 'Rp 92.000', volume: '30 mL', image: '/images/product-img.png', isHighlighted: true },
    { id: 'skintific-niacinamide-serum', brand: 'SKINTIFIC', name: '10% Niacinamide Serum', price: 'Rp117.000', volume: '20 mL', image: '/images/skintific-serum-new.png' },
    { id: 'make-over-two-way-cake', brand: 'Make Over', name: 'Perfect Cover Two...', price: 'Rp 87.000', volume: '12 gr', image: '/images/skintific-cleanser.png' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="home" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '0 60px', flex: 1 }}>
          {/* Hero Banner */}
          <section
            style={{
              position: 'relative',
              backgroundColor: '#6d3b47',
              borderRadius: 10,
              height: 480,
              marginTop: 30,
              overflow: 'hidden',
              border: '2px solid #f4eff3',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: -50,
                top: -30,
                width: 646,
                height: 611,
                filter: 'blur(3px)',
                transform: 'rotate(127deg) scaleY(-1)',
                borderRadius: 180,
                overflow: 'hidden',
                pointerEvents: 'none',
              }}
            >
              <Image src="/images/branch.png" alt="" fill style={{ objectFit: 'cover' }} />
            </div>

            <div
              style={{
                position: 'absolute',
                right: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 420,
                height: 420,
                pointerEvents: 'none',
              }}
            >
              <Image src="/images/hero-banner.png" alt="" fill style={{ objectFit: 'cover' }} />
            </div>

            <div style={{ position: 'absolute', left: 146, top: 80 }}>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 128,
                  color: '#fcfbfd',
                  letterSpacing: '-7.68px',
                  lineHeight: 1,
                }}
              >
                {slide.title}
              </div>
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 400,
                  fontSize: 32,
                  color: '#fcfbfd',
                  marginTop: 16,
                }}
              >
                {slide.subtitle}
              </div>
            </div>

            <Link
              href={slide.ctaHref}
              style={{
                position: 'absolute',
                left: 180,
                top: 280,
                width: 293,
                height: 70,
                backgroundColor: '#e4be44',
                border: '2px solid #f4eff3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                textDecoration: 'none',
              }}
            >
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 32,
                  color: '#1f181d',
                }}
              >
                Shop Now
              </span>
            </Link>

            <div
              style={{
                position: 'absolute',
                left: 190,
                top: 368,
                display: 'flex',
                alignItems: 'baseline',
                gap: 8,
              }}
            >
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 500,
                  fontSize: 24,
                  color: '#fcfbfd',
                }}
              >
                {slide.date}
              </span>
              <span style={{ color: '#fcfbfd', fontSize: 24 }}>|</span>
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 500,
                  fontSize: 14,
                  color: '#fcfbfd',
                }}
              >
                {slide.terms}
              </span>
            </div>

            <button
              onClick={() => setCurrentSlide((currentSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              style={{
                position: 'absolute',
                left: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 52,
                height: 52,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(252,251,253,0.85)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                color: '#1f181d',
                fontWeight: 500,
              }}
            >
              &#8249;
            </button>
            <button
              onClick={() => setCurrentSlide((currentSlide + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              style={{
                position: 'absolute',
                right: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 52,
                height: 52,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(252,251,253,0.85)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                color: '#1f181d',
                fontWeight: 500,
              }}
            >
              &#8250;
            </button>

            <div
              style={{
                position: 'absolute',
                bottom: 20,
                left: 36,
                backgroundColor: 'rgba(31,24,29,0.7)',
                borderRadius: 70,
                padding: '6px 12px',
                display: 'flex',
                gap: 6,
                alignItems: 'center',
              }}
            >
              {[0, 1, 2, 3, 4].map(i => (
                <div
                  key={i}
                  onClick={() => setCurrentSlide(i % HERO_SLIDES.length)}
                  style={{
                    width: i === currentSlide ? 46 : i === 1 ? 8 : 6,
                    height: 8,
                    borderRadius: 70,
                    backgroundColor: i === currentSlide ? '#d9d9d9' : 'rgba(217,217,217,0.45)',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                  }}
                />
              ))}
            </div>
          </section>

          {/* Beauty Quiz Banner */}
          <section
            style={{
              marginTop: 30,
              backgroundColor: '#e5dce2',
              borderRadius: 10,
              height: 120,
              display: 'flex',
              alignItems: 'center',
              padding: '0 30px',
              gap: 30,
            }}
          >
            <div style={{ position: 'relative', width: 160, height: 118, flexShrink: 0 }}>
              <Image src="/images/category-makeup.png" alt="Makeup" fill style={{ objectFit: 'contain' }} />
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 40,
                  color: '#1f181d',
                }}
              >
                Know your skin, find your perfect shade
              </div>
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 400,
                  fontSize: 32,
                  color: '#1f181d',
                }}
              >
                Take the Beauty Quiz <strong>NOW!!</strong>
              </div>
            </div>

            <Link
              href="/quiz"
              style={{
                backgroundColor: '#e4be44',
                border: '2px solid #f4eff3',
                width: 210,
                height: 70,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#1f181d',
                }}
              >
                Beauty Quiz
              </span>
            </Link>
          </section>

          {/* Product Category */}
          <section style={{ marginTop: 40 }}>
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 32,
                color: '#1f181d',
                marginBottom: 20,
              }}
            >
              Product Category
            </div>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <Link
                href="/categories/makeup"
                style={{
                  width: 419,
                  height: 179,
                  backgroundColor: '#e5dce2',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  padding: '0 30px',
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                <div style={{ position: 'relative', width: 150, height: 149, borderRadius: '50%', overflow: 'hidden' }}>
                  <Image src="/images/category-skincare.png" alt="Make Up" fill style={{ objectFit: 'cover' }} />
                </div>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 40,
                    color: '#1f181d',
                  }}
                >
                  Make Up
                </span>
              </Link>

              <Link
                href="/categories/skincare"
                style={{
                  width: 419,
                  height: 179,
                  backgroundColor: '#e5dce2',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  padding: '0 30px',
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                <div style={{ position: 'relative', width: 150, height: 149, borderRadius: '50%', overflow: 'hidden' }}>
                  <Image src="/images/category-skincare-new.png" alt="Skin Care" fill style={{ objectFit: 'cover' }} />
                </div>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 40,
                    color: '#1f181d',
                  }}
                >
                  Skin Care
                </span>
              </Link>

              <div
                style={{
                  width: 300,
                  height: 179,
                  backgroundColor: '#e5dce2',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 40,
                    color: 'rgba(31,24,29,0.6)',
                    textAlign: 'center',
                  }}
                >
                  Coming
                  <br />
                  Soon
                </span>
              </div>
            </div>
          </section>

          {/* Recommendation Section */}
          <section
            style={{
              marginTop: 40,
              backgroundColor: '#6d3b47',
              border: '2px solid #f4eff3',
              padding: '40px 50px',
              marginLeft: -60,
              marginRight: -60,
            }}
          >
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: 40,
                color: '#fcfbfd',
                marginBottom: 8,
                textAlign: 'center',
              }}
            >
              Recommendation From Your Beauty Profile
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 400,
                fontSize: 20,
                color: '#fcfbfd',
                marginBottom: 32,
                textAlign: 'center',
              }}
            >
              {isLoggedIn ? (
                <>
                  Tailored for your profile ({beautyProfile.concerns.join(', ')}).{' '}
                  <Link href="/profile/beauty" style={{ color: '#e4be44', textDecoration: 'underline' }}>
                    View Beauty Profile
                  </Link>
                </>
              ) : (
                <>
                  Create an account and get a personalized recommendations!{' '}
                  <Link href="/login" style={{ color: '#e5dce2', textDecoration: 'underline' }}>
                    Login Now
                  </Link>
                </>
              )}
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <button
                style={{
                  position: 'absolute',
                  left: 10,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 40,
                  color: '#fcfbfd',
                  fontWeight: 500,
                  zIndex: 2,
                }}
              >
                &#8249;
              </button>

              <div style={{ display: 'flex', gap: 32, overflowX: 'auto', padding: '4px 0' }}>
                {products.map((product, i) => (
                  <ProductCard key={i} {...product} />
                ))}
              </div>

              <button
                style={{
                  position: 'absolute',
                  right: 10,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 40,
                  color: '#fcfbfd',
                  fontWeight: 500,
                  zIndex: 2,
                }}
              >
                &#8250;
              </button>
            </div>
          </section>

          {/* What's Trending Section */}
          <section style={{ marginTop: 50, marginBottom: 60 }}>
            <div
              style={{
                fontFamily: "'Merriweather', serif",
                fontWeight: 700,
                fontSize: 64,
                color: '#1f181d',
                letterSpacing: '-1.28px',
                marginBottom: 32,
              }}
            >
              {`What's Trending ?`}
            </div>

            <Link
              href="/products/skintific-niacinamide-serum"
              style={{
                backgroundColor: '#e5dce2',
                borderRadius: 302,
                height: 604,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 48,
                  top: 90,
                  width: 277,
                  height: 273,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ position: 'relative', width: 227, height: 222, transform: 'rotate(-15deg)' }}>
                  <Image src="/images/starburst.png" alt="" fill style={{ objectFit: 'contain' }} />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    textAlign: 'center',
                    transform: 'rotate(-25deg)',
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 24,
                    color: '#1f181d',
                    width: 144,
                  }}
                >
                  MOST TRENDING
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: '40%',
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 200,
                    color: '#1f181d',
                    letterSpacing: '-12px',
                    lineHeight: '100px',
                  }}
                >
                  PDRN
                </div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 48,
                    color: '#1f181d',
                    textAlign: 'center',
                    marginTop: 60,
                  }}
                >
                  {`The "Insider's Secret" Approach`}
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  width: 489,
                  height: 602,
                }}
              >
                <Image src="/images/skincare-photo.png" alt="Skincare" fill style={{ objectFit: 'cover' }} />
              </div>
            </Link>
          </section>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}
