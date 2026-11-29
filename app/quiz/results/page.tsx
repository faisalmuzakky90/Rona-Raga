'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface Recommendation {
  name: string;
  brand: string;
  reason: string;
  priceRange: string;
  keyIngredient: string;
}

interface QuizResults {
  skinType: string;
  analysis: string;
  recommendations: Recommendation[];
  tips: string[];
}

function Sidebar() {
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
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        padding: '53px 0 0 0',
      }}
    >
      <div style={{ paddingLeft: 76 }}>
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
      </div>
      <nav style={{ marginTop: 100, paddingLeft: 64 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-home.svg" alt="Home" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Home</span>
        </Link>
        <Link href="/categories" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-categories.svg" alt="Categories" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Categories</span>
        </Link>
        <Link href="/brands" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-brands.svg" alt="Brands" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Brands</span>
        </Link>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: -38, top: -12, width: 308, height: 75, backgroundColor: '#e5dce2', borderRadius: 10 }} />
          <Link href="/quiz" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28, textDecoration: 'none', position: 'relative', zIndex: 1 }}>
            <Image src="/images/icon-quiz.svg" alt="Beauty Quiz" width={50} height={50} />
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 24, color: '#665b63' }}>Beauty Quiz</span>
          </Link>
        </div>
        <Link href="/bestsellers" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-bestseller.svg" alt="Best Sellers" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Best Sellers</span>
        </Link>
      </nav>
    </aside>
  );
}

export default function QuizResultsPage() {
  const [results, setResults] = useState<QuizResults | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('quizResults');
    if (stored) {
      setResults(JSON.parse(stored));
    }
  }, []);

  if (!results) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
        <Sidebar />
        <div style={{ marginLeft: 360, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: '#6d3b47', marginBottom: 20 }}>
              No results found
            </div>
            <Link
              href="/quiz"
              style={{
                backgroundColor: '#6d3b47',
                color: '#fcfbfd',
                padding: '16px 32px',
                textDecoration: 'none',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 600,
                fontSize: 18,
                borderRadius: 8,
              }}
            >
              Take the Quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <Sidebar />

      <div style={{ marginLeft: 360, flex: 1, padding: '60px 72px' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47', marginBottom: 8 }}>
            Your Beauty Profile
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, color: '#1f181d', marginBottom: 16 }}>
            {results.skinType}
          </div>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 18, color: '#665b63', maxWidth: 800, lineHeight: 1.6 }}>
            {results.analysis}
          </div>
        </div>

        {/* Recommendations */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', marginBottom: 24 }}>
            Recommended for You
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {(results.recommendations || []).map((rec, i) => {
              const slug = rec.name.trim().toLowerCase().replace(/\s+/g, '-');

              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: '#fcfbfd',
                    borderRadius: 10,
                    border: '1px solid #e5dce2',
                    overflow: 'hidden',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                >
                  {/* Product image placeholder */}
                  <div style={{ height: 200, position: 'relative', backgroundColor: '#f4eff3' }}>
                    <Image
                      src={
                        rec.name.toLowerCase().includes('skintific') || rec.brand.toLowerCase().includes('skintific')
                          ? '/images/skintific-serum-new.png'
                          : rec.name.toLowerCase().includes('ordinary') || rec.brand.toLowerCase().includes('ordinary')
                            ? '/images/skintific-gel.png'
                            : rec.name.toLowerCase().includes('illiyoon') || rec.brand.toLowerCase().includes('illiyoon')
                              ? '/images/ceramide-lotion-new.jpeg'
                              : '/images/product-img.png'
                      }
                      alt={rec.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectFit: 'contain', padding: 20 }}
                    />
                  </div>

                  <div style={{ padding: 20 }}>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#665b63', marginBottom: 4 }}>
                      {rec.brand}
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 18, color: '#1f181d', marginBottom: 8 }}>
                      {rec.name}
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 13, color: '#665b63', marginBottom: 12, lineHeight: 1.5 }}>
                      {rec.reason}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>
                        {rec.priceRange}
                      </div>
                      <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 12, color: '#665b63', backgroundColor: '#f4eff3', padding: '4px 10px', borderRadius: 20 }}>
                        {rec.keyIngredient}
                      </div>
                    </div>
                    <Link
                      href={`/products/${slug}`}
                      style={{
                        marginTop: 16,
                        width: '100%',
                        height: 44,
                        backgroundColor: '#6d3b47',
                        border: 'none',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 600,
                        fontSize: 14,
                        color: '#fcfbfd',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textDecoration: 'none',
                      }}
                    >
                      Shop Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tips */}
        {results.tips && results.tips.length > 0 && (
          <div style={{ backgroundColor: '#f4eff3', borderRadius: 16, padding: '32px 40px', marginBottom: 48 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, color: '#6d3b47', marginBottom: 20 }}>
              Skincare Tips for You
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {results.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, backgroundColor: '#6d3b47', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 12, color: '#fcfbfd' }}>{i + 1}</span>
                  </div>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 16, color: '#665b63', lineHeight: 1.6 }}>{tip}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Retake quiz */}
        <div style={{ display: 'flex', gap: 16 }}>
          <Link
            href="/quiz"
            style={{
              backgroundColor: '#6d3b47',
              color: '#fcfbfd',
              padding: '16px 32px',
              textDecoration: 'none',
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 16,
              borderRadius: 8,
              display: 'inline-block',
            }}
          >
            Retake Quiz
          </Link>
          <Link
            href="/"
            style={{
              backgroundColor: 'transparent',
              color: '#6d3b47',
              padding: '16px 32px',
              textDecoration: 'none',
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 16,
              borderRadius: 8,
              border: '2px solid #6d3b47',
              display: 'inline-block',
            }}
          >
            Back to Home
          </Link>
        </div>

        {/* Bottom bar */}
        <div style={{ height: 65, backgroundColor: '#6d3b47', marginTop: 60, marginLeft: -72, marginRight: -72 }} />
      </div>
    </div>
  );
}