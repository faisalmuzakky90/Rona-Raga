'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import Carousel from '@/app/_components/Carousel';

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
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Link
      href={`/products/${id}`}
      className="rr-card"
      aria-label={`Lihat produk ${brand} ${name}`}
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
        transition: 'transform 0.1s, box-shadow 0.1s',
      }}
    >
      {/* Efek pressed saat tombol diklik */}
      <span
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 10,
          backgroundColor: isPressed ? 'rgba(109, 59, 71, 0.1)' : 'transparent',
          pointerEvents: 'none',
          transition: 'background-color 0.1s',
        }}
      />
      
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

// Animasi slide in untuk product cards
const productSlideIn = `
  @keyframes productSlideIn {
    from {
      opacity: 0;
      transform: translateX(30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .product-slide-in { animation: none !important; }
  }
`;

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const [hovered, setHovered] = useState(false); // mouse sedang di atas banner
  const [userPaused, setUserPaused] = useState(false); // dijeda lewat tombol
  const isPaused = hovered || userPaused;


  // ─── STATE UNTUK CAROUSEL REKOMENDASI ──────────────────────────────
  const [recPage, setRecPage] = useState(0);
  const PRODUCTS_PER_PAGE = 4; // Tampil 4 produk per halaman

  // Gulir otomatis: ganti slide tiap 5 detik (ubah angka 5000 kalau mau lebih cepat/lambat).
  // Berhenti saat mouse di atas banner atau saat dijeda lewat tombol.

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, currentSlide]);
  
  const { isLoggedIn, beautyProfile } = useStore();

  const slide = HERO_SLIDES[currentSlide % HERO_SLIDES.length];

  const concerns =
    beautyProfile.concerns.length > 0
      ? beautyProfile.concerns
      : ['Acne', 'Acne marks / dark spots'];

  // Aku tambahin 8 produk dummy biar bisa ngetes slider (2 halaman)
  const products = [
    { id: 'the-ordinary-niacinamide', brand: 'The Ordinary', name: 'Ordinary Niacinami...', price: 'Rp 92.000', volume: '30 mL', image: '/images/product-img.png', isHighlighted: true },
    { id: 'the-ordinary-niacinamide-2', brand: 'The Ordinary', name: 'Ordinary Niacinami...', price: 'Rp 92.000', volume: '30 mL', image: '/images/product-img.png', isHighlighted: true },
    { id: 'skintific-niacinamide-serum', brand: 'SKINTIFIC', name: '10% Niacinamide Serum', price: 'Rp117.000', volume: '20 mL', image: '/images/skintific-serum-new.png' },
    { id: 'make-over-two-way-cake', brand: 'Make Over', name: 'Perfect Cover Two...', price: 'Rp 87.000', volume: '12 gr', image: '/images/skintific-cleanser.png' },

    // Produk dummy tambahan biar slider bisa dites (halaman ke-2)
    { id: 'dummy-5', brand: 'Somethinc', name: 'Niacinamide + Moisture', price: 'Rp 99.000', volume: '20 mL', image: '/images/product-img.png' },
    { id: 'dummy-6', brand: 'Avoskin', name: 'Miraculous Retinol', price: 'Rp 120.000', volume: '30 mL', image: '/images/product-img.png' },
    { id: 'dummy-7', brand: 'Azarine', name: 'Sunscreen SPF 50', price: 'Rp 65.000', volume: '50 mL', image: '/images/product-img.png' },
    { id: 'dummy-8', brand: 'Wardah', name: 'UV Shield Aqua', price: 'Rp 55.000', volume: '40 mL', image: '/images/product-img.png' },
  ];


  // ─── LOGIKA CAROUSEL PRODUK ────────────────────────────────────────
  const totalRecPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);

  // Bagi produk jadi halaman-halaman (4 produk per halaman) supaya bisa digeser dengan animasi
  const productPages = Array.from({ length: totalRecPages }, (_, p) =>
    products.slice(p * PRODUCTS_PER_PAGE, (p + 1) * PRODUCTS_PER_PAGE)
  );

  const nextRecPage = () => setRecPage((prev) => (prev + 1 >= totalRecPages ? 0 : prev + 1));
  const prevRecPage = () => setRecPage((prev) => (prev === 0 ? totalRecPages - 1 : prev - 1));

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh / var(--scale, 1))', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="home" />

      <div style={{ marginLeft: 360, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '0 60px', flex: 1, minWidth: 0 }}>
          {/* Animasi pergantian slide banner */}
          <style>{`
            @keyframes heroSlideIn {
              from { opacity: 0; transform: translateX(40px); }
              to   { opacity: 1; transform: translateX(0); }
            }
            @keyframes productSlideIn {
              from {
                opacity: 0;
                transform: translateX(30px);
              }
              to {
                opacity: 1;
                transform: translateX(0);
              }
            }
            @media (prefers-reduced-motion: reduce) {
              .hero-slide-content { animation: none !important; }
              .rec-track { transition: none !important; }

            }
          `}</style>

          {/* Hero Banner */}
          <section
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              position: 'relative',
              backgroundColor: '#6d3b47',
              borderRadius: 10,
              minHeight: 480,
              marginTop: 30,
              overflow: 'hidden',
              border: '2px solid #f4eff3',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '24px 40px',
              padding: '60px 100px 70px',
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
              key={currentSlide}
              className="hero-slide-content"
              style={{
                position: 'relative',
                zIndex: 1,
                flex: '1 1 420px',
                minWidth: 0,
                animation: 'heroSlideIn 0.7s ease-out',
              }}
            >
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 128,
                  color: '#fcfbfd',
                  letterSpacing: '-7.68px',
                  lineHeight: 1,
                  overflowWrap: 'break-word',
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

              <Link
                href={slide.ctaHref}
                className="rr-press"
                style={{
                  marginTop: 32,
                  minWidth: 293,
                  maxWidth: '100%',
                  height: 70,
                  padding: '0 24px',
                  backgroundColor: '#e4be44',
                  border: '2px solid #f4eff3',
                  display: 'inline-flex',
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
                    whiteSpace: 'nowrap',
                  }}
                >
                  Shop Now
                </span>
              </Link>

              <div
                style={{
                  marginTop: 24,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'baseline',
                  gap: 8,
                }}
              >
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 24, color: '#fcfbfd' }}>
                  {slide.date}
                </span>
                <span style={{ color: '#fcfbfd', fontSize: 24 }}>|</span>
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 14, color: '#fcfbfd' }}>
                  {slide.terms}
                </span>
              </div>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                flex: '0 1 480px',
                width: 480,
                maxWidth: '100%',
                aspectRatio: '1 / 1',
                margin: '-30px 0',
                transform: 'translate(30px, 30px)',
                pointerEvents: 'none',
              }}
            >
              <Image src="/images/hero-banner.png" alt="" fill style={{ objectFit: 'cover' }} />
            </div>

            <button
              onClick={() => setCurrentSlide((currentSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              style={{
                position: 'absolute',
                zIndex: 2,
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
                zIndex: 2,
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
                zIndex: 2,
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
              <button
                onClick={() => setUserPaused(p => !p)}
                aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
                title={userPaused ? 'Putar' : 'Jeda'}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#d9d9d9',
                  fontSize: 12,
                  width: 20,
                  height: 20,
                  padding: 0,
                  marginRight: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {userPaused ? '\u25B6' : '\u275A\u275A'}
              </button>
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentSlide(i)}
                  aria-label={`Buka banner ${i + 1}`}
                  aria-current={i === currentSlide ? 'true' : undefined}
                  style={{
                    width: i === currentSlide ? 46 : 8,
                    height: 8,
                    border: 'none',
                    padding: 0,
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
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              padding: '12px 30px',
              gap: '12px 30px',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'relative', width: 160, height: 118, flexShrink: 0 }}>
              <Image src="/images/makeover-twc-baru.png" alt="Makeup" fill sizes="160px" style={{ objectFit: 'contain' }} />
            </div>

            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 40,
                  lineHeight: 1.2,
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
                  lineHeight: 1.3,
                  color: '#1f181d',
                }}
              >
                Take the Beauty Quiz <strong>NOW!!</strong>
              </div>
            </div>

            <Link
              href="/quiz"
              className="rr-press"
              style={{
                backgroundColor: '#e4be44',
                border: '2px solid #f4eff3',
                minWidth: 210,
                height: 70,
                padding: '0 20px',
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
                  whiteSpace: 'nowrap',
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
                  maxWidth: '100%',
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
                <div style={{ position: 'relative', width: 150, height: 149, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                  <Image src="/images/category-skincare.png" alt="Make Up" fill style={{ objectFit: 'cover' }} />
                </div>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 40,
                    color: '#1f181d',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Make Up
                </span>
              </Link>

              <Link
                href="/categories/skincare"
                style={{
                  width: 419,
                  maxWidth: '100%',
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
                <div style={{ position: 'relative', width: 150, height: 149, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                  <Image src="/images/category-skincare-new.png" alt="Skin Care" fill style={{ objectFit: 'cover' }} />
                </div>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 40,
                    color: '#1f181d',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Skin Care
                </span>
              </Link>

              <div
                style={{
                  width: 300,
                  maxWidth: '100%',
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

          {/* Recommendation Section (CAROUSEL) */}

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
                  Tailored for your profile ({concerns.join(', ')}).{' '}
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
              {/* Tombol Kiri */}
              <button
                onClick={prevRecPage}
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
                  userSelect: 'none',
                }}
              >
                &#8249;
              </button>

              {/* Jendela carousel: halaman digeser lewat translateX */}
              <div style={{ overflow: 'hidden', width: '100%' }}>
                <div
                  className="rec-track"
                  style={{
                    display: 'flex',
                    transform: `translateX(-${recPage * 100}%)`,
                    transition: 'transform 0.5s ease-in-out',
                  }}
                >
                  {productPages.map((pageProducts, pageIdx) => (
                    <div
                      key={pageIdx}
                      style={{
                        flex: '0 0 100%',
                        display: 'flex',
                        gap: 32,
                        justifyContent: 'center',
                        padding: '4px 0',
                      }}
                    >
                      {pageProducts.map((product, i) => (
                        <ProductCard key={`${product.id}-${i}`} {...product} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tombol Kanan */}
              <button
                onClick={nextRecPage}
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
                  userSelect: 'none',
                }}
              >
                &#8250;
              </button>
            </div>

            {/* Dots Navigasi */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32, gap: 8 }}>
              {Array.from({ length: totalRecPages }).map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => setRecPage(idx)}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: recPage === idx ? '#e4be44' : 'rgba(252,251,253,0.3)',
                    cursor: 'pointer',
                    transition: 'background-color 0.3s',
                  }}
                />
              ))}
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
                borderRadius: 300,
                minHeight: 560,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px 24px',
                padding: '48px min(489px, 42%) 48px 48px',
                textDecoration: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bottom: 0,
                  width: 'min(560px, 48%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 40%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, #000 40%)',
                  pointerEvents: 'none',
                }}
              >
                <Image src="/images/skincare-photo.png" alt="Skincare" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
              </div>

              <div
                style={{
                  position: 'relative',
                  width: 220,
                  height: 216,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ position: 'relative', width: 200, height: 196, transform: 'rotate(-15deg)' }}>
                  <Image src="/images/starburst.png" alt="" fill style={{ objectFit: 'contain' }} />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    textAlign: 'center',
                    transform: 'rotate(-25deg)',
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#1f181d',
                    width: 130,
                  }}
                >
                  MOST TRENDING
                </div>
              </div>

              <div style={{ position: 'relative', flex: '1 1 380px', minWidth: 0, textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 200,
                    color: '#1f181d',
                    letterSpacing: '-12px',
                    lineHeight: 1,
                    overflowWrap: 'break-word',
                  }}
                >
                  PDRN
                </div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: 36,
                    color: '#1f181d',
                    marginTop: 16,
                  }}
                >
                  {`The "Insider's Secret" Approach`}
                </div>
              </div>
            </Link>
          </section>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}