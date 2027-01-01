'use client';

import Link from 'next/link';
import Image from 'next/image';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { useEffect, useState } from 'react';
import { normalizeApiProduct } from '@/lib/products';

// ─── DATA DUMMY (8 Produk per Kategori biar ada 2 Halaman/Slide) ─────
const DUMMY_MAKEUP = Array.from({ length: 8 }).map((_, i) => ({
  id: `makeup-${i}`,
  brand: 'Make Over',
  name: 'Perfect Cover Two ...',
  price: 'Rp 87.000',
  volume: '12 gr',
  image: '/images/skintific-cleanser.png',
  link: '/products/make-over-two-way-cake'
}));

const DUMMY_SKINCARE = Array.from({ length: 8 }).map((_, i) => ({
  id: `skincare-${i}`,
  brand: 'The Ordinary',
  name: 'Ordinary Niacinami...',
  price: 'Rp 92.000',
  volume: '30 mL',
  image: '/images/product-img.png',
  link: '/products/the-ordinary-niacinamide'
}));

const DUMMY_REVIEWS = Array.from({ length: 6 }).map((_, i) => ({
  id: `review-${i}`,
  brand: 'The Ordinary',
  name: 'Ordinary Niacinamide 10% + Zinc 1% Serum',
  image: '/images/product-img.png',
  link: '/products/the-ordinary-niacinamide'
}));

export default function BestSellersPage() {
  const { addToCart } = useStore();
  const [addedIndex, setAddedIndex] = useState<number | null>(null);
  const [makeupList, setMakeupList] = useState(DUMMY_MAKEUP);
  const [skincareList, setSkincareList] = useState(DUMMY_SKINCARE);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/products?sort=rating', { credentials: 'same-origin' });
        const json = await res.json();
        if (active && res.ok && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          const all = json.data.map(normalizeApiProduct);
          const toCard = (p: ReturnType<typeof normalizeApiProduct>) => ({
            id: p.id,
            brand: p.brand,
            name: p.shortName,
            price: p.priceFormatted,
            volume: p.volume,
            image: p.image,
            link: `/products/${p.id}`,
          });
          const mk = all.filter((p: ReturnType<typeof normalizeApiProduct>) => p.category === 'makeup').map(toCard);
          const sc = all.filter((p: ReturnType<typeof normalizeApiProduct>) => p.category === 'skincare').map(toCard);
          if (mk.length > 0) setMakeupList(mk);
          if (sc.length > 0) setSkincareList(sc);
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  // ─── STATE PAGINATION (CAROUSEL) ───────────────────────────────────
  const [pageMakeup, setPageMakeup] = useState(0);
  const [pageSkincare, setPageSkincare] = useState(0);
  const [pageReviews, setPageReviews] = useState(0);

  // Jumlah produk per halaman (4 untuk makeup & skincare, 3 untuk reviews)
  const ITEMS_MAKEUP = 4;
  const ITEMS_SKINCARE = 4;
  const ITEMS_REVIEWS = 3;

  // Hitung total halaman
  const totalPagesMakeup = Math.ceil(makeupList.length / ITEMS_MAKEUP);
  const totalPagesSkincare = Math.ceil(skincareList.length / ITEMS_SKINCARE);
  const totalPagesReviews = Math.ceil(DUMMY_REVIEWS.length / ITEMS_REVIEWS);

  // Bagi array produk jadi halaman-halaman supaya bisa digeser dengan animasi
  const makeupPages = Array.from({ length: totalPagesMakeup }, (_, p) =>
    makeupList.slice(p * ITEMS_MAKEUP, (p + 1) * ITEMS_MAKEUP)
  );
  const skincarePages = Array.from({ length: totalPagesSkincare }, (_, p) =>
    skincareList.slice(p * ITEMS_SKINCARE, (p + 1) * ITEMS_SKINCARE)
  );
  const reviewsPages = Array.from({ length: totalPagesReviews }, (_, p) =>
    DUMMY_REVIEWS.slice(p * ITEMS_REVIEWS, (p + 1) * ITEMS_REVIEWS)
  );

  // Fungsi Navigasi
  const nextMakeup = () => setPageMakeup((prev) => (prev + 1 >= totalPagesMakeup ? 0 : prev + 1));
  const prevMakeup = () => setPageMakeup((prev) => (prev === 0 ? totalPagesMakeup - 1 : prev - 1));

  const nextSkincare = () => setPageSkincare((prev) => (prev + 1 >= totalPagesSkincare ? 0 : prev + 1));
  const prevSkincare = () => setPageSkincare((prev) => (prev === 0 ? totalPagesSkincare - 1 : prev - 1));

  const nextReviews = () => setPageReviews((prev) => (prev + 1 >= totalPagesReviews ? 0 : prev + 1));
  const prevReviews = () => setPageReviews((prev) => (prev === 0 ? totalPagesReviews - 1 : prev - 1));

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
          {/* CSS Animasi Hover & Reduce Motion */}
          <style>{`
            @media (prefers-reduced-motion: reduce) {
              .slide-track { transition: none !important; }
              .rr-card { transition: none !important; }
              .rr-press { transition: none !important; }
            }
            .rr-card {
              transition: transform 0.25s ease, box-shadow 0.25s ease;
            }
            .rr-card:hover {
              transform: translateY(-6px);
              box-shadow: 0 12px 26px rgba(109, 59, 71, 0.22);
            }
            .rr-press {
              transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            .rr-press:hover {
              transform: translateY(-3px);
              box-shadow: 0 6px 14px rgba(109, 59, 71, 0.2);
            }
            .rr-press:active {
              transform: translateY(-1px) scale(0.97);
            }
          `}</style>

          {/* Breadcrumb */}
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: 'rgba(102, 91, 99, 0.6)', marginBottom: 24 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> / Best Sellers
          </div>

          {/* Top 3 Best Seller Products */}
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', margin: '0 0 24px 0' }}>
            Top 3 Best Seller Products
          </h1>

          {/* Podium Banner */}
          <section style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', backgroundColor: '#6d3b47', padding: '44px 60px 52px 60px', marginBottom: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 44 }}>
            <Image src="/images/bestseller-bg.png" alt="" fill style={{ objectFit: 'cover', opacity: 0.35, pointerEvents: 'none' }} />

            {/* #2 */}
            <div className="rr-card" style={{ position: 'relative', zIndex: 2, width: 240, backgroundColor: '#fcfbfd', borderRadius: 10, padding: '16px 14px 20px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
              <div style={{ position: 'absolute', top: 0, left: 14, width: 44, height: 52, backgroundColor: '#9b969a', color: '#fcfbfd', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 6, borderBottomRightRadius: 6, zIndex: 3 }}>2</div>
              <div style={{ position: 'relative', width: '100%', height: 200, marginBottom: 12 }}><Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} /></div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>The Ordinary</div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 14, color: '#1f181d', marginBottom: 14 }}>Ordinary Niacinamide 10...</div>
              <Link href="/products/the-ordinary-niacinamide" className="rr-press" style={{ display: 'block', textAlign: 'center', backgroundColor: '#e5dce2', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 16, padding: '8px 0', borderRadius: 6, textDecoration: 'none' }}>Check Details</Link>
            </div>

            {/* #1 */}
            <div className="rr-card" style={{ position: 'relative', zIndex: 2, width: 276, backgroundColor: '#fcfbfd', borderRadius: 10, padding: '20px 16px 24px', boxShadow: '0 12px 32px rgba(0,0,0,0.28)', border: '2px solid #e4be44' }}>
              <div style={{ position: 'absolute', top: 0, left: 16, width: 50, height: 60, backgroundColor: '#e4be44', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 6, borderBottomRightRadius: 6, zIndex: 3 }}>1</div>
              <div style={{ position: 'relative', width: '100%', height: 240, marginBottom: 12 }}><Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} /></div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, color: '#1f181d' }}>The Ordinary</div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#1f181d', marginBottom: 16 }}>Ordinary Niacinamide 10% + ...</div>
              <Link href="/products/the-ordinary-niacinamide" className="rr-press" style={{ display: 'block', textAlign: 'center', backgroundColor: '#e5dce2', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 18, padding: '10px 0', borderRadius: 6, textDecoration: 'none' }}>Check Details</Link>
            </div>

            {/* #3 */}
            <div className="rr-card" style={{ position: 'relative', zIndex: 2, width: 240, backgroundColor: '#fcfbfd', borderRadius: 10, padding: '16px 14px 20px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
              <div style={{ position: 'absolute', top: 0, left: 14, width: 44, height: 52, backgroundColor: '#9b7b6a', color: '#fcfbfd', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 6, borderBottomRightRadius: 6, zIndex: 3 }}>3</div>
              <div style={{ position: 'relative', width: '100%', height: 200, marginBottom: 12 }}><Image src="/images/product-img.png" alt="The Ordinary" fill style={{ objectFit: 'contain' }} /></div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>The Ordinary</div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 14, color: '#1f181d', marginBottom: 14 }}>Ordinary Niacinamide...</div>
              <Link href="/products/the-ordinary-niacinamide" className="rr-press" style={{ display: 'block', textAlign: 'center', backgroundColor: '#e5dce2', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 16, padding: '8px 0', borderRadius: 6, textDecoration: 'none' }}>Check Details</Link>
            </div>
          </section>

          {/* ─── TOP RATED MAKE UP ────────────────────────────────────── */}
          <section style={{ marginBottom: 60 }}>
            <div style={{ backgroundColor: '#6d3b47', padding: '18px 0', textAlign: 'center', marginBottom: 32 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 36, color: '#fcfbfd', letterSpacing: '0.04em' }}>TOP RATED MAKE UP</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
              <span onClick={prevMakeup} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8249;</span>

              {/* Jendela carousel: halaman digeser lewat translateX */}
              <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                <div
                  className="slide-track"
                  style={{
                    display: 'flex',
                    transform: `translateX(-${pageMakeup * 100}%)`,
                    transition: 'transform 0.5s ease-in-out',
                  }}
                >
                  {makeupPages.map((pageProducts, pageIdx) => (
                    <div key={pageIdx} style={{ flex: '0 0 100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
                      {pageProducts.map((product, i) => (
                        <Link key={`${product.id}-${i}`} href={product.link} className="rr-card" style={{ backgroundColor: '#fcfbfd', borderRadius: 10, padding: 12, textDecoration: 'none', display: 'block', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                          <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 12 }}>
                            <Image src={product.image} alt={product.brand} fill style={{ objectFit: 'contain' }} />
                          </div>
                          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>{product.brand}</div>
                          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d', marginBottom: 10 }}>{product.name}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>{product.price}</span>
                            <span style={{ fontSize: 13, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '3px 8px' }}>{product.volume}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span onClick={nextMakeup} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8250;</span>
            </div>

            {/* Dots Navigasi Makeup */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20, gap: 8 }}>
              {Array.from({ length: totalPagesMakeup }).map((_, idx) => (
                <div key={idx} onClick={() => setPageMakeup(idx)} style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: pageMakeup === idx ? '#6d3b47' : '#d1c2cb', cursor: 'pointer', transition: 'background-color 0.3s' }} />
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <Link href="/categories/makeup" className="rr-press" style={{ display: 'inline-block', backgroundColor: '#e4be44', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, padding: '10px 32px', textDecoration: 'none' }}>See All</Link>
            </div>
          </section>

          {/* ─── TOP RATED SKINCARE ───────────────────────────────────── */}
          <section style={{ marginBottom: 60 }}>
            <div style={{ backgroundColor: '#6d3b47', padding: '18px 0', textAlign: 'center', marginBottom: 32 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 36, color: '#fcfbfd', letterSpacing: '0.04em' }}>TOP RATED SKINCARE</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
              <span onClick={prevSkincare} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8249;</span>

              {/* Jendela carousel: halaman digeser lewat translateX */}
              <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                <div
                  className="slide-track"
                  style={{
                    display: 'flex',
                    transform: `translateX(-${pageSkincare * 100}%)`,
                    transition: 'transform 0.5s ease-in-out',
                  }}
                >
                  {skincarePages.map((pageProducts, pageIdx) => (
                    <div key={pageIdx} style={{ flex: '0 0 100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
                      {pageProducts.map((product, i) => (
                        <Link key={`${product.id}-${i}`} href={product.link} className="rr-card" style={{ backgroundColor: '#fcfbfd', borderRadius: 10, padding: 12, textDecoration: 'none', display: 'block', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                          <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 12 }}>
                            <Image src={product.image} alt={product.brand} fill style={{ objectFit: 'contain' }} />
                          </div>
                          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>{product.brand}</div>
                          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d', marginBottom: 10 }}>{product.name}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>{product.price}</span>
                            <span style={{ fontSize: 13, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '3px 8px' }}>{product.volume}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span onClick={nextSkincare} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8250;</span>
            </div>

            {/* Dots Navigasi Skincare */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20, gap: 8 }}>
              {Array.from({ length: totalPagesSkincare }).map((_, idx) => (
                <div key={idx} onClick={() => setPageSkincare(idx)} style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: pageSkincare === idx ? '#6d3b47' : '#d1c2cb', cursor: 'pointer', transition: 'background-color 0.3s' }} />
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <Link href="/categories/skincare" className="rr-press" style={{ display: 'inline-block', backgroundColor: '#e4be44', color: '#1f181d', fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, padding: '10px 32px', textDecoration: 'none' }}>See All</Link>
            </div>
          </section>

          {/* ─── TOP REVIEWED ─────────────────────────────────────────── */}
          <section style={{ backgroundColor: '#e5dce2', borderRadius: 10, padding: '36px 48px 48px' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 36, color: '#1f181d', textAlign: 'center', margin: '0 0 32px 0' }}>
              Top Reviewed Products Recently
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <span onClick={prevReviews} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8249;</span>

              {/* Jendela carousel: halaman digeser lewat translateX */}
              <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                <div
                  className="slide-track"
                  style={{
                    display: 'flex',
                    transform: `translateX(-${pageReviews * 100}%)`,
                    transition: 'transform 0.5s ease-in-out',
                  }}
                >
                  {reviewsPages.map((pageProducts, pageIdx) => (
                    <div key={pageIdx} style={{ flex: '0 0 100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
                      {pageProducts.map((product, i) => {
                        // Index global (bukan per halaman) supaya "Added!" hanya muncul di kartu yang diklik
                        const globalIdx = pageIdx * ITEMS_REVIEWS + i;
                        return (
                          <div key={`${product.id}-${i}`} className="rr-card" style={{ backgroundColor: '#fcfbfd', borderRadius: 10, padding: 20, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                            <Link href={product.link} style={{ position: 'relative', height: 220, marginBottom: 14, display: 'block' }}>
                              <Image src={product.image} alt={product.brand} fill style={{ objectFit: 'contain' }} />
                            </Link>
                            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 20, color: '#1f181d' }}>{product.brand}</div>
                            <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#1f181d', marginBottom: 10 }}>{product.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                              <Image src="/images/icon-star.svg" alt="Star" width={20} height={20} />
                              <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d' }}>5</span>
                            </div>
                            <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 13, color: '#665b63', lineHeight: 1.45, margin: '0 0 18px 0', flex: 1 }}>
                              Jujur, awalnya aku ragu karena harganya yang sangat terjangkau dan katanya teksturnya agak &quot;benyek&quot;...{' '}
                              <Link href={product.link} style={{ color: '#6d3b47', fontWeight: 600, textDecoration: 'none' }}>(Read More)</Link>
                            </p>
                            <button
                              onClick={() => handleAdd(globalIdx)}
                              className="rr-press"
                              style={{ width: '100%', height: 44, backgroundColor: '#e4be44', border: 'none', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 16, color: '#1f181d' }}
                            >
                              <Image src="/images/icon-cart-add.svg" alt="" width={20} height={20} />
                              <span>{addedIndex === globalIdx ? 'Added!' : 'Add To Cart'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <span onClick={nextReviews} style={{ fontSize: 36, color: '#1f181d', cursor: 'pointer', userSelect: 'none', zIndex: 2 }}>&#8250;</span>
            </div>

            {/* Dots Navigasi Reviews */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24, gap: 8 }}>
              {Array.from({ length: totalPagesReviews }).map((_, idx) => (
                <div key={idx} onClick={() => setPageReviews(idx)} style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: pageReviews === idx ? '#6d3b47' : '#d1c2cb', cursor: 'pointer', transition: 'background-color 0.3s' }} />
              ))}
            </div>
          </section>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}