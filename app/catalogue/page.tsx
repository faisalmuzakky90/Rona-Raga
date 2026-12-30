'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, Suspense, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { PRODUCTS, Product, fetchCatalogProducts, getAllProducts, isOutOfStock } from '@/lib/products';
import { filterProducts, getCategoryMap } from '@/lib/filterProducts';
import { useToast } from '@/app/_components/StoreUX';

function CatalogueContent({ categoryFilter }: { categoryFilter?: 'makeup' | 'skincare' }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const initialQuery = searchParams.get('q') || '';
  const subParam = searchParams.get('sub') || '';
  const source = searchParams.get('source') || '';

  const [maxPrice, setMaxPrice] = useState(1000000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'rating'>('default');
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedSub, setSelectedSub] = useState<string>(subParam);
  const [openGroup, setOpenGroup] = useState<string>('');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  useEffect(() => {
    let active = true;
    setProducts(getAllProducts());
    void fetchCatalogProducts().then(list => {
      if (active) setProducts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const categoryMap = getCategoryMap(categoryFilter);
  const filterGroups = Object.keys(categoryMap);

  const { products: baseProducts, correctedQuery } = filterProducts({
    products,
    category: categoryFilter,
    query: initialQuery,
    fuzzy: source !== 'brand' && source !== 'category',
    selectedGroup,
    selectedSub,
    maxPrice,
    minRating,
  });

  let displayList: Product[] = [...baseProducts];
  if (sortBy === 'price-asc') displayList = [...displayList].sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') displayList = [...displayList].sort((a, b) => b.price - a.price);
  if (sortBy === 'rating') displayList = [...displayList].sort((a, b) => b.rating - a.rating);

  const titleLabel =
    categoryFilter === 'makeup' ? 'Make Up' : categoryFilter === 'skincare' ? 'Skin Care' : 'All Products';

  const resetAll = () => {
    setSelectedSub('');
    setSelectedGroup('');
    setOpenGroup('');
    setMaxPrice(1000000);
    setMinRating(0);
  };

  const handleResetFilters = () => {
    resetAll();
    setSortBy('default');
    router.replace(categoryFilter ? `/categories/${categoryFilter}` : '/catalogue');
  };

  const handleOutOfStockClick = (product: Product) => {
    toast({
      tone: 'error',
      title: 'Out of stock',
      message: `${product.brand} · ${product.name} is currently unavailable.`,
    });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="categories">
        <div style={{ padding: '24px 26px' }}>
          <div
            style={{
              backgroundColor: '#e5dce2',
              borderRadius: 6,
              padding: '16px 18px',
              marginBottom: 16,
              border: '1px solid #d5c7d0',
            }}
          >
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d', marginBottom: 8 }}>
              Filters
            </div>
            <button
              onClick={resetAll}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                cursor: 'pointer',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: !selectedSub && !selectedGroup ? 600 : 400,
                fontSize: 16,
                color: '#1f181d',
                display: 'block',
                marginBottom: 8,
              }}
            >
              All {titleLabel}
            </button>

            {filterGroups.map(grp => {
              const isOpen = openGroup === grp;
              const subs = categoryMap[grp] || [];
              const isActive = selectedGroup === grp && !selectedSub;
              return (
                <div key={grp}>
                  <button
                    onClick={() => {
                      if (isActive && isOpen) {
                        setOpenGroup('');
                        setSelectedGroup('');
                        setSelectedSub('');
                      } else {
                        setOpenGroup(grp);
                        setSelectedGroup(grp);
                        setSelectedSub('');
                      }
                    }}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: isActive ? '#f8e9ec' : 'none',
                      border: 'none',
                      borderRadius: 6,
                      padding: '6px 4px',
                      cursor: 'pointer',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 16,
                      color: isOpen || isActive ? '#6d3b47' : '#1f181d',
                      fontWeight: isOpen || isActive ? 600 : 400,
                    }}
                  >
                    <span>{grp}</span>
                    <span
                      style={{
                        display: 'inline-block',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s ease',
                      }}
                    >
                      &#8964;
                    </span>
                  </button>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateRows: isOpen ? '1fr' : '0fr',
                      transition: 'grid-template-rows 0.25s ease',
                    }}
                  >
                    <div style={{ overflow: 'hidden', minHeight: 0 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 0 8px' }}>
                        {subs.map(sub => {
                          const active = selectedSub === sub;
                          return (
                            <button
                              key={sub}
                              onClick={() => setSelectedSub(active ? '' : sub)}
                              style={{
                                textAlign: 'left',
                                background: active ? '#f8e9ec' : 'transparent',
                                border: 'none',
                                borderRadius: 6,
                                padding: '8px 12px',
                                cursor: 'pointer',
                                fontFamily: "'Montserrat', sans-serif",
                                fontSize: 15,
                                fontWeight: active ? 700 : 400,
                                color: '#1f181d',
                                transition: 'background-color 0.2s',
                              }}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              backgroundColor: '#e5dce2',
              borderRadius: 6,
              padding: '16px 18px',
              border: '1px solid #d5c7d0',
            }}
          >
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
                <label
                  key={r.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: 14,
                    color: '#1f181d',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === r.value}
                    onChange={() => setMinRating(r.value)}
                    style={{ accentColor: '#6d3b47' }}
                  />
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
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 18,
              color: 'rgba(102, 91, 99, 0.7)',
              marginBottom: 20,
            }}
          >
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              Home
            </Link>{' '}
            /{' '}
            <Link href="/categories" style={{ color: 'inherit', textDecoration: 'none' }}>
              Categories
            </Link>{' '}
            / {titleLabel}
            {initialQuery ? ` / "${initialQuery}"` : ''}
          </div>

          {correctedQuery && (
            <div
              style={{
                backgroundColor: '#f4eff3',
                border: '1px solid #e4be44',
                borderRadius: 10,
                padding: '16px 22px',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 17,
                color: '#1f181d',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#e4be44',
                  color: '#1f181d',
                  fontWeight: 700,
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                i
              </span>
              <span>
                Showing results for <strong>&ldquo;{correctedQuery}&rdquo;</strong>
                {' '}instead of &ldquo;{initialQuery}&rdquo;.
              </span>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 16,
              padding: '16px 0',
              borderTop: '1px solid #d9ccd3',
              borderBottom: '1px solid #d9ccd3',
              marginBottom: 32,
            }}
          >
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 18, color: '#665b63' }}>
              SORT BY
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              style={{
                height: 42,
                minWidth: 180,
                border: '1px solid #d9ccd3',
                borderRadius: 4,
                padding: '0 12px',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 16,
                backgroundColor: '#fcfbfd',
                color: '#1f181d',
              }}
            >
              <option value="default">-</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {displayList.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#665b63', fontSize: 20 }}>
              <div style={{ marginBottom: 16 }}>No products matched your filters.</div>
              <button
                onClick={handleResetFilters}
                style={{
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  border: 'none',
                  borderRadius: 8,
                  padding: '10px 24px',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 32,
                marginBottom: 48,
              }}
            >
              {displayList.map((product, i) => {
                const outOfStock = isOutOfStock(product);
                const cardInner = (
                  <>
                    <div style={{ position: 'relative', width: '100%', height: 220, marginBottom: 14 }}>
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        style={{ objectFit: 'contain', opacity: outOfStock ? 0.45 : 1 }}
                        onError={e => {
                          const target = e.currentTarget as HTMLImageElement;
                          if (!target.src.endsWith('/images/product-img.png')) {
                            target.src = '/images/product-img.png';
                          }
                        }}
                      />
                      {outOfStock && (
                        <span
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            backgroundColor: '#a63d4b',
                            color: '#fcfbfd',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 20,
                          }}
                        >
                          Out of stock
                        </span>
                      )}
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#1f181d' }}>
                      {product.brand}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 18,
                        color: '#1f181d',
                        marginBottom: 10,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {product.shortName}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 22, color: '#6d3b47' }}>
                        {product.priceFormatted}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          color: '#8c8484',
                          border: '1px solid #ece8e8',
                          borderRadius: 10,
                          padding: '3px 8px',
                        }}
                      >
                        {product.volume}
                      </span>
                    </div>
                  </>
                );

                if (outOfStock) {
                  return (
                    <button
                      key={`${product.id}-${i}`}
                      type="button"
                      onClick={() => handleOutOfStockClick(product)}
                      aria-disabled="true"
                      style={{
                        backgroundColor: '#fcfbfd',
                        borderRadius: 10,
                        padding: 12,
                        textAlign: 'left',
                        border: '1px solid #ece8e8',
                        cursor: 'not-allowed',
                        display: 'block',
                        width: '100%',
                        opacity: 0.9,
                      }}
                    >
                      {cardInner}
                    </button>
                  );
                }

                return (
                  <Link
                    key={`${product.id}-${i}`}
                    href={`/products/${product.id}`}
                    style={{
                      backgroundColor: '#fcfbfd',
                      borderRadius: 10,
                      padding: 12,
                      textDecoration: 'none',
                      display: 'block',
                    }}
                  >
                    {cardInner}
                  </Link>
                );
              })}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 24,
              borderTop: '1px solid #d9ccd3',
            }}
          >
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 18, color: '#1f181d' }}>
              {displayList.length === 0 ? '0 - 0' : `1 - ${displayList.length}`} dari {products.length}
            </span>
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
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 16,
                  }}
                >
                  {n}
                </button>
              ))}
              <span>...</span>
              <button
                onClick={() => setPage(56)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 16,
                }}
              >
                56
              </button>
              <span style={{ cursor: 'pointer' }}>&rsaquo; &raquo;</span>
            </div>
          </div>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading catalogue...</div>}>
      <CatalogueContent />
    </Suspense>
  );
}