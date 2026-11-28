'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, Suspense } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { PRODUCTS, Product } from '@/lib/products';

function CategorySlugContent() {
  const params = useParams<{ slug: string }>();
  const slug = (params?.slug || 'makeup').toLowerCase();
  const categoryFilter: 'makeup' | 'skincare' = slug === 'skincare' ? 'skincare' : 'makeup';

  const [maxPrice, setMaxPrice] = useState(1000000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'rating'>('default');
  const [selectedSub, setSelectedSub] = useState<string>('');
  const [page, setPage] = useState(1);

  const filtered = PRODUCTS.filter(p => {
    if (p.category !== categoryFilter) return false;
    if (p.price > maxPrice) return false;
    if (minRating > 0 && p.rating < minRating) return false;
    if (selectedSub && !p.subCategory.toLowerCase().includes(selectedSub.toLowerCase())) return false;
    return true;
  });

  let displayList: Product[] = [...filtered];
  if (displayList.length > 0 && displayList.length < 16 && !selectedSub) {
    const seed = displayList[0];
    while (displayList.length < 16) displayList.push(seed);
  }
  if (sortBy === 'price-asc') displayList = [...displayList].sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') displayList = [...displayList].sort((a, b) => b.price - a.price);
  if (sortBy === 'rating') displayList = [...displayList].sort((a, b) => b.rating - a.rating);

  const titleLabel = categoryFilter === 'makeup' ? 'Make Up' : 'Skin Care';
  const filterGroups = categoryFilter === 'skincare' ? ['Cleanser', 'Face Serum', 'Moisturizer'] : ['Face', 'Eyes', 'Lips'];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="categories">
        <div style={{ padding: '24px 26px' }}>
          <div style={{ backgroundColor: '#e5dce2', borderRadius: 6, padding: '16px 18px', marginBottom: 16, border: '1px solid #d5c7d0' }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d', marginBottom: 8 }}>
              Filters
            </div>
            <button
              onClick={() => setSelectedSub('')}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                cursor: 'pointer',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: !selectedSub ? 600 : 400,
                fontSize: 16,
                color: '#1f181d',
                display: 'block',
                marginBottom: 8,
              }}
            >
              All {titleLabel}
            </button>
            {filterGroups.map(grp => (
              <button
                key={grp}
                onClick={() => setSelectedSub(selectedSub === grp ? '' : grp)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'none',
                  border: 'none',
                  padding: '6px 0',
                  cursor: 'pointer',
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 16,
                  color: selectedSub === grp ? '#6d3b47' : '#1f181d',
                  fontWeight: selectedSub === grp ? 600 : 400,
                }}
              >
                <span>{grp}</span>
                <span>&#8964;</span>
              </button>
            ))}
          </div>

          <div style={{ backgroundColor: '#e5dce2', borderRadius: 6, padding: '16px 18px', border: '1px solid #d5c7d0' }}>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 18, color: '#1f181d', marginBottom: 10 }}>
              Price
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#665b63', marginBottom: 6 }}>
              <span>Rp0</span>
              <span>Rp{maxPrice === 1000000 ? '1.000.000++' : maxPrice.toLocaleString('id-ID')}</span>
            </div>
            <input
              type="range"
              min={50000}
              max={1000000}
              step={50000}
              value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#6d3b47', marginBottom: 18 }}
            />
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 18, color: '#1f181d', marginBottom: 10 }}>
              Ratings
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: 'All Ratings', value: 0 },
                { label: '★ 5.0', value: 5 },
                { label: '★ 4.0', value: 4 },
                { label: '★ 3.0', value: 3 },
                { label: '★ 2.0', value: 2 },
                { label: '★ 1.0', value: 1 },
              ].map(r => (
                <label key={r.value} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="radio" name="rating" checked={minRating === r.value} onChange={() => setMinRating(r.value)} style={{ accentColor: '#6d3b47' }} />
                  <span>{r.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </StoreSidebar>

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 60px 60px', flex: 1 }}>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: 'rgba(102, 91, 99, 0.7)', marginBottom: 20 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href="/categories" style={{ color: 'inherit', textDecoration: 'none' }}>Categories</Link> / {titleLabel}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, padding: '16px 0', borderTop: '1px solid #d9ccd3', borderBottom: '1px solid #d9ccd3', marginBottom: 32 }}>
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 18, color: '#665b63' }}>SORT BY</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              style={{ height: 42, minWidth: 180, border: '1px solid #d9ccd3', borderRadius: 4, padding: '0 12px', fontSize: 16, backgroundColor: '#fcfbfd' }}
            >
              <option value="default">-</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, marginBottom: 48 }}>
            {displayList.map((product, i) => (
              <Link
                key={`${product.id}-${i}`}
                href={`/products/${product.id}`}
                style={{ backgroundColor: '#fcfbfd', borderRadius: 10, padding: 12, textDecoration: 'none', display: 'block' }}
              >
                <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 14 }}>
                  <Image src={product.image} alt={product.name} fill style={{ objectFit: 'contain' }} />
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>{product.brand}</div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {product.shortName}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>{product.priceFormatted}</span>
                  <span style={{ fontSize: 13, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '3px 8px' }}>{product.volume}</span>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 24, borderTop: '1px solid #d9ccd3' }}>
            <span style={{ fontSize: 18 }}>1 - {displayList.length} dari 883</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 18 }}>
              <span style={{ color: '#c4bbc0' }}>&laquo; &lsaquo;</span>
              {[1, 2, 3].map(n => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: page === n ? '#6d3b47' : 'transparent',
                    color: page === n ? '#fcfbfd' : '#1f181d',
                    fontWeight: 600,
                    fontSize: 16,
                  }}
                >
                  {n}
                </button>
              ))}
              <span>...</span>
              <button onClick={() => setPage(56)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>56</button>
              <span>&rsaquo; &raquo;</span>
            </div>
          </div>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}

export default function CategorySlugPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading...</div>}>
      <CategorySlugContent />
    </Suspense>
  );
}
