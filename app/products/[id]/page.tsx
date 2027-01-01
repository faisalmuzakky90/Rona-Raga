'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, Suspense, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { PRODUCTS, Product, fetchCatalogProducts, getAllProducts, isOutOfStock, formatRupiah } from '@/lib/products';
import { useStore } from '@/context/StoreContext';
import { Spinner, useToast } from '@/app/_components/StoreUX';
import { StarRating } from '@/components/StarRating';

const INITIAL_REVIEWS = [
  {
    name: 'mamira setiadi',
    avatar: '/images/avatar-mamira.png',
    rating: 4.8,
    variant: '20 ml',
    text: 'Awalnya sempat ragu mau coba karena kadar Niacinamide-nya 10%, takut agak cekit di kulit. Ternyata pas dipakai malah kalem banget, mudah...',
  },
  {
    name: 'HurulAini Nurqamaradillah',
    avatar: '/images/avatar-hurul.png',
    rating: 4.8,
    variant: '20 ml',
    text: 'bagusss tapi biasa aja sih di aku , teksturnya pas ada sensi jelek gitu loh, tapi juga bukan yg bagus bgt... biasa ajaaa, okee oke aja sihhh...',
  },
];

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { addToCart, isLoggedIn } = useStore();
  const { toast } = useToast();

  // === FIX hydration: mounted flag ===
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  useEffect(() => {
    let active = true;
    setMounted(true);
    setProducts(getAllProducts());
    void fetchCatalogProducts().then(list => {
      if (active) setProducts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const product = products.find(p => p.id === params?.id) || PRODUCTS[0];
  // Sebelum mounted, anggap tidak out-of-stock supaya server & client render pertama sama
  const outOfStock = mounted && isOutOfStock(product);

  const [selectedSize, setSelectedSize] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [reviewTab, setReviewTab] = useState<'semua' | 'expert' | 'shopper' | 'photos'>('semua');
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [hasApiReviews, setHasApiReviews] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const sizeOptions =
    Array.isArray(product?.sizes) && product.sizes.length > 0
      ? product.sizes
      : [{ label: product.volume || 'Standard', price: product.price ?? 0, originalPrice: product.originalPrice }];
  const safeSelectedSize = selectedSize < sizeOptions.length ? selectedSize : 0;
  const activeSize = sizeOptions[safeSelectedSize] ?? {
    label: product.volume || 'Standard',
    price: product.price ?? 0,
    originalPrice: product.originalPrice,
  };
  const activePrice = typeof activeSize.price === 'number' && Number.isFinite(activeSize.price) ? activeSize.price : 0;
  const subtotal = activePrice * qty;

  useEffect(() => {
    const productId = params?.id;
    if (!productId) return;
    let active = true;

    void fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      cache: 'no-store',
    })
      .then(async res => {
        if (!res.ok) return null;
        const json = await res.json().catch(() => null);
        return json?.success && Array.isArray(json.data) ? json.data : null;
      })
      .then(rows => {
        if (!active || !rows || rows.length === 0) return;
        const mapped = rows.map(
          (r: { reviewer_name?: string; rating?: number; comment?: string }) => ({
            name: r.reviewer_name || 'Pelanggan Rona Raga',
            avatar: '/images/avatar-mamira.png',
            rating: typeof r.rating === 'number' ? r.rating : 5,
            variant: activeSize.label,
            text: r.comment || '',
          })
        );
        setReviews(mapped);
        setHasApiReviews(true);
      })
      .catch(() => {
        // Keep fallback reviews if API/migration is not yet available
      });

    return () => {
      active = false;
    };
  }, [params?.id, activeSize.label]);

  const averageRating =
    hasApiReviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (Number.isFinite(r.rating) ? r.rating : 0), 0) / reviews.length
      : Number(product.rating) || 0;

  const addCurrentToCart = () => {
    addToCart({
      id: `${product.id}-${activeSize.label}`,
      brand: product.brand,
      name: product.name,
      shade: activeSize.label,
      price: activeSize.price,
      originalPrice: activeSize.originalPrice,
      discount: product.discount,
      qty,
      image: product.image,
    });
  };

  const handleAddToCart = () => {
    if (adding) return;
    if (outOfStock) {
      toast({
        tone: 'error',
        title: 'Out of stock',
        message: `${product.brand} · ${product.name} is currently unavailable.`,
      });
      return;
    }
    setAdding(true);
    setAddedFeedback(false);

    addCurrentToCart();

    window.setTimeout(() => {
      setAdding(false);
      setAddedFeedback(true);
      toast({
        tone: 'success',
        title: 'Masuk ke keranjang',
        message: `${product.brand} • ${product.name} (${activeSize.label})`,
        action: { label: 'Lihat keranjang', href: '/cart' },
      });
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }, 400);
  };

  const handleCheckoutNow = () => {
    if (adding) return;
    if (outOfStock) {
      toast({
        tone: 'error',
        title: 'Out of stock',
        message: `${product.brand} · ${product.name} is currently unavailable.`,
      });
      return;
    }
    addCurrentToCart();
    router.push('/checkout');
  };

  const handleSendReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingReview) return;

    if (!isLoggedIn) {
      toast({
        tone: 'error',
        title: 'Perlu login',
        message: 'Silakan login terlebih dahulu untuk mengirim ulasan.',
        action: { label: 'Login', href: '/login' },
      });
      return;
    }

    const trimmed = reviewText.trim();
    if (!trimmed) {
      toast({
        tone: 'error',
        title: 'Ulasan kosong',
        message: 'Tulis pengalamanmu terlebih dahulu sebelum mengirim ulasan.',
      });
      return;
    }

    if (!Number.isInteger(userRating) || userRating < 1 || userRating > 5) {
      toast({
        tone: 'error',
        title: 'Rating belum dipilih',
        message: 'Pilih rating antara 1 sampai 5 bintang sebelum mengirim ulasan.',
      });
      return;
    }

    const rating = userRating;
    setSubmittingReview(true);

    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment: trimmed }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        toast({
          tone: 'error',
          title: 'Gagal mengirim ulasan',
          message: json?.message || 'Terjadi kesalahan saat menyimpan ulasan.',
        });
        return;
      }

      const saved = json.data as {
        reviewer_name?: string;
        rating?: number;
        comment?: string;
      };

      setReviews(prev => [
        {
          name: saved?.reviewer_name || 'Pelanggan Rona Raga',
          avatar: '/images/avatar-mamira.png',
          rating: typeof saved?.rating === 'number' ? saved.rating : rating,
          variant: activeSize.label,
          text: saved?.comment || trimmed,
        },
        ...prev,
      ]);
      setHasApiReviews(true);
      setReviewText('');
      setUserRating(0);
      toast({
        tone: 'success',
        title: 'Ulasan terkirim',
        message: 'Terima kasih sudah berbagi ulasan produk ini.',
      });
    } catch {
      toast({
        tone: 'error',
        title: 'Gagal mengirim ulasan',
        message: 'Tidak dapat terhubung ke server. Coba lagi nanti.',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const peopleAlsoBuy = products.filter(p => p.id !== product.id).slice(0, 3);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="categories" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 16, color: 'rgba(102, 91, 99, 0.7)', marginBottom: 28 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href={`/categories/${product.category}`} style={{ color: 'inherit', textDecoration: 'none' }}>
              {product.category === 'skincare' ? 'Skincare' : 'Make Up'}
            </Link>{' '}
            / {product.subCategory} / {product.name}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr 310px', gap: 36, alignItems: 'start', marginBottom: 48 }}>
            <div>
              <div
                style={{
                  width: 340,
                  height: 360,
                  backgroundColor: '#fcfbfd',
                  border: '1px solid #ece8e8',
                  borderRadius: 10,
                  position: 'relative',
                  marginBottom: 14,
                }}
              >
                <Image src={product.image} alt={product.name} fill style={{ objectFit: 'contain', padding: 16 }} />
              </div>
              <div
                style={{
                  width: 58,
                  height: 64,
                  border: '1.5px solid #6d3b47',
                  borderRadius: 6,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Image src={product.image} alt={product.name} fill style={{ objectFit: 'contain', padding: 4 }} />
              </div>
            </div>

            <div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 16, color: '#6d3b47', marginBottom: 6 }}>
                {product.brand}
              </div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 34, color: '#1f181d', margin: '0 0 12px 0' }}>
                {product.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ color: '#e4be44', fontSize: 18 }}>★★★★★</span>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{product.rating}</span>
              </div>
              <div style={{ fontSize: 13, color: '#665b63', marginBottom: 16 }}>
                {(product.recommendCount ?? 0).toLocaleString('id-ID')} people recommend this · See review
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 28, color: '#6d3b47' }}>
                  {formatRupiah(activePrice)}
                </span>
                {activeSize.originalPrice && (
                  <span style={{ fontSize: 16, color: '#9b969a', textDecoration: 'line-through' }}>
                    {formatRupiah(activeSize.originalPrice)}
                  </span>
                )}
                {product.discount && (
                  <span style={{ backgroundColor: '#f3ebef', color: '#6d3b47', fontWeight: 700, fontSize: 13, padding: '3px 8px', borderRadius: 4 }}>
                    {product.discount}
                  </span>
                )}
              </div>

              <div style={{ fontSize: 13, color: '#665b63', marginBottom: 20 }}>
                <span style={{ color: '#6d3b47', fontWeight: 600 }}>Freebie Gift Bag</span> ****
                <br />
                {product.brand} Modal ******
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>Size</div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {sizeOptions.map((s, idx) => (
                    <button
                      key={`${s.label}-${idx}`}
                      onClick={() => setSelectedSize(idx)}
                      style={{
                        padding: '8px 18px',
                        borderRadius: 6,
                        border: safeSelectedSize === idx ? '1.5px solid #6d3b47' : '1px solid #d9ccd3',
                        backgroundColor: safeSelectedSize === idx ? '#f3ebef' : '#fcfbfd',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 600,
                        fontSize: 14,
                        color: '#1f181d',
                        cursor: 'pointer',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid #ece8e8', paddingTop: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Shipping</div>
                <div style={{ fontSize: 13, color: '#6d3b47' }}>
                  {isLoggedIn ? 'Free standard shipping for orders over Rp250.000' : 'Log in for shipping details'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  backgroundColor: '#fcfbfd',
                  border: '1px solid #e5dce2',
                  borderRadius: 10,
                  padding: 20,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18, color: '#1f181d', marginBottom: 4 }}>
                  Manage Purchases
                </div>
                <div style={{ fontSize: 13, color: '#665b63', marginBottom: 16 }}>
                  {product.name} · {activeSize.label}
                </div>

                {outOfStock && (
                  <div
                    role="alert"
                    style={{
                      backgroundColor: '#f7e3e6',
                      border: '1px solid #e7b3ba',
                      borderRadius: 8,
                      padding: '10px 14px',
                      fontSize: 13,
                      color: '#a63d4b',
                      fontWeight: 600,
                      marginBottom: 16,
                    }}
                  >
                    This product is currently out of stock.
                  </div>
                )}

                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Quantity</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #d9ccd3', borderRadius: 6, marginBottom: 16 }}>
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    disabled={qty <= 1}
                    aria-label="Kurangi jumlah"
                    title={qty <= 1 ? 'Jumlah minimal 1' : 'Kurangi jumlah'}
                    style={{ width: 34, height: 34, border: 'none', background: 'none', cursor: qty <= 1 ? 'not-allowed' : 'pointer', fontSize: 18 }}
                  >
                    −
                  </button>
                  <span style={{ width: 36, textAlign: 'center', fontWeight: 600, fontSize: 15 }}>{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    aria-label="Tambah jumlah"
                    style={{ width: 34, height: 34, border: 'none', background: 'none', cursor: 'pointer', fontSize: 18 }}
                  >
                    +
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#665b63', paddingBottom: 10, borderBottom: '1px solid #ece8e8', marginBottom: 12 }}>
                  <span>Weight</span>
                  <span>— g</span>
                </div>

                <div style={{ fontSize: 12, color: '#665b63', marginBottom: 4 }}>Subtotal</div>
                <div style={{ fontWeight: 700, fontSize: 24, color: '#6d3b47', marginBottom: 16 }}>
                  {formatRupiah(subtotal)}
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={adding || outOfStock}
                  aria-busy={adding}
                  aria-disabled={outOfStock}
                  className="rr-press"
                  style={{
                    width: '100%',
                    height: 44,
                    backgroundColor: outOfStock ? '#c4bbc0' : addedFeedback ? '#2f7d5b' : '#6d3b47',
                    color: '#fcfbfd',
                    border: 'none',
                    borderRadius: 6,
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 15,
                    cursor: adding || outOfStock ? 'not-allowed' : 'pointer',
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  {outOfStock ? (
                    'Out of stock'
                  ) : adding ? (
                    <>
                      <Spinner size={18} color="#fcfbfd" thickness={2.5} label="Menambahkan ke keranjang" />
                      <span>Menambahkan...</span>
                    </>
                  ) : addedFeedback ? (
                    'Added to Bag ✓'
                  ) : (
                    'Add To Cart'
                  )}
                </button>
                <button
                  onClick={handleCheckoutNow}
                  disabled={adding || outOfStock}
                  aria-disabled={outOfStock}
                  className="rr-press"
                  title={outOfStock ? 'Produk sedang habis' : adding ? 'Tunggu proses add to cart selesai' : 'Checkout produk ini sekarang'}
                  style={{
                    width: '100%',
                    height: 44,
                    backgroundColor: '#fcfbfd',
                    color: outOfStock ? '#c4bbc0' : '#6d3b47',
                    border: `1.5px solid ${outOfStock ? '#c4bbc0' : '#6d3b47'}`,
                    borderRadius: 6,
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 15,
                    cursor: adding || outOfStock ? 'not-allowed' : 'pointer',
                    marginBottom: 10,
                  }}
                >
                  Checkout Now
                </button>
                {!isLoggedIn && (
                  <div style={{ fontSize: 12, color: '#665b63' }}>
                    <Link href="/login" style={{ color: '#6d3b47', textDecoration: 'none', fontWeight: 600 }}>Login</Link> for your rating.
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: '#fcfbfd', border: '1px solid #e5dce2', borderRadius: 10, padding: 18 }}>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>Special Promos</div>
                <div style={{ backgroundColor: '#f4eff3', borderRadius: 6, padding: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: '#6d3b47' }}>GWP IDLE 22–24 NOV 2026</div>
                  <div style={{ fontSize: 12, color: '#665b63' }}>Voucher Discount</div>
                </div>
              </div>
            </div>
          </div>

          <section style={{ maxWidth: 860, marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, marginBottom: 12 }}>
              Product Description
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: '#1f181d', marginBottom: 14 }}>
              {product.description}
            </p>
            {product.benefits && product.benefits.length > 0 && (
              <>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Cocok buat semua jenis kulit.</div>
                <ul style={{ paddingLeft: 18, fontSize: 14, color: '#665b63', lineHeight: 1.7, marginBottom: 24 }}>
                  {product.benefits.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </>
            )}

            {product.howToUse && product.howToUse.length > 0 && (
              <>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, marginBottom: 12 }}>
                  How to Use
                </h2>
                <ol style={{ paddingLeft: 18, fontSize: 14, color: '#665b63', lineHeight: 1.8, marginBottom: 24 }}>
                  {product.howToUse.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </>
            )}

            {product.ingredients && (
              <>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, marginBottom: 10 }}>
                  Ingredients
                </h2>
                <p style={{ fontSize: 14, color: '#1f181d', marginBottom: 4 }}>{product.ingredients}</p>
                <p style={{ fontSize: 12, color: '#8c8484' }}>For detail ingredients, check out the product label!</p>
              </>
            )}
          </section>

          <section style={{ marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, marginBottom: 20 }}>
              People Also Buy
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 240px)', gap: 28 }}>
              {peopleAlsoBuy.map(item => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  style={{
                    border: '1px solid #ece8e8',
                    borderRadius: 10,
                    padding: 14,
                    backgroundColor: '#fcfbfd',
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  <div style={{ position: 'relative', height: 180, marginBottom: 12 }}>
                    <Image src={item.image} alt={item.name} fill style={{ objectFit: 'contain' }} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#6d3b47', marginBottom: 4 }}>{item.brand}</div>
                  <div style={{ fontSize: 14, color: '#1f181d', marginBottom: 10 }}>{item.name}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>{item.priceFormatted}</div>
                  <div style={{ fontSize: 12, color: '#665b63', marginTop: 4 }}>★ {item.rating}</div>
                </Link>
              ))}
            </div>
          </section>

          <section style={{ maxWidth: 860, backgroundColor: '#fcfbfd', border: '1px solid #e5dce2', borderRadius: 10, padding: 28, marginBottom: 28 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, margin: '0 0 14px 0' }}>Review</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <span style={{ fontSize: 42, fontWeight: 700 }}>{averageRating.toFixed(1)}</span>
              <div>
                <StarRating
                  value={averageRating}
                  size={22}
                  ariaLabel={`Rating rata-rata ${averageRating.toFixed(1)} dari 5`}
                />
                <div style={{ fontSize: 12, color: '#665b63', marginTop: 2 }}>
                  {hasApiReviews
                    ? `Based on ${reviews.length} customer ${reviews.length === 1 ? 'review' : 'reviews'}`
                    : '2463 out of 2472 recommend this product'}
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 16 }}>
              {[
                { label: 'Effectiveness', val: '5/5' },
                { label: 'Packaging', val: '5/5' },
                { label: 'Texture', val: '5/5' },
                { label: 'Price', val: '5/5' },
              ].map(m => (
                <div key={m.label}>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{m.val}</div>
                  <div style={{ fontSize: 12, color: '#665b63' }}>{m.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ backgroundColor: '#f4eff3', padding: '10px 14px', borderRadius: 6, fontSize: 13 }}>99% recommending</div>
              <div style={{ backgroundColor: '#f4eff3', padding: '10px 14px', borderRadius: 6, fontSize: 13 }}>75% will repurchase</div>
            </div>
          </section>

          <form onSubmit={handleSendReview} style={{ maxWidth: 860, backgroundColor: '#fcfbfd', border: '1px solid #e5dce2', borderRadius: 10, padding: 28, marginBottom: 32 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, margin: '0 0 6px 0' }}>Write a review</h2>
            <div style={{ fontSize: 13, color: '#665b63', marginBottom: 14 }}>Satisfied with the product? Share your honest review.</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Your Review:</span>
              <StarRating
                value={userRating}
                size={24}
                inactiveColor="#9d8994"
                interactive
                onChange={setUserRating}
                ariaLabel="Pilih rating 1 sampai 5 bintang"
              />
              {userRating > 0 && (
                <span style={{ fontSize: 13, color: '#665b63', fontWeight: 600 }}>
                  {userRating}/5
                </span>
              )}
            </div>
            <textarea
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              placeholder="Tell your experience about this product."
              rows={4}
              style={{
                width: '100%',
                border: '1px solid #d9ccd3',
                borderRadius: 8,
                padding: 14,
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 14,
                marginBottom: 14,
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#665b63' }}>
                {isLoggedIn ? 'Posting as Alya Putri' : 'Login to send a review.'}
              </span>
              <button
                type="submit"
                disabled={submittingReview}
                style={{
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  border: 'none',
                  borderRadius: 6,
                  padding: '10px 24px',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: submittingReview ? 'not-allowed' : 'pointer',
                  opacity: submittingReview ? 0.7 : 1,
                }}
              >
                {submittingReview ? 'Sending...' : 'Send review'}
              </button>
            </div>
          </form>

          <section style={{ maxWidth: 860 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, marginBottom: 14 }}>User Reviews</h2>
            <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #e5dce2', paddingBottom: 10, marginBottom: 18, fontSize: 14 }}>
              {[
                { key: 'semua', label: 'Semua (2.472)' },
                { key: 'expert', label: 'Expert (0)' },
                { key: 'shopper', label: 'Shopper (1.814)' },
                { key: 'photos', label: 'With Photos (563)' },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setReviewTab(t.key as typeof reviewTab)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: reviewTab === t.key ? 700 : 400,
                    color: reviewTab === t.key ? '#6d3b47' : '#665b63',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {reviews.map((r, i) => (
                <div key={i} style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 20, backgroundColor: '#fcfbfd' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Image src={r.avatar} alt={r.name} width={40} height={40} style={{ borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: '#665b63' }}>Shopper Review · Variation: {r.variant}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>★ {r.rating}</div>
                  </div>
                  <p style={{ fontSize: 14, color: '#1f181d', lineHeight: 1.6, margin: 0 }}>{r.text}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading product...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}