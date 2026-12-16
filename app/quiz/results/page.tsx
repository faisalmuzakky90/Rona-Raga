'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { Spinner } from '@/app/_components/StoreUX';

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
  quizType?: string;
}

function PageShell({ children, centered = false }: { children: React.ReactNode; centered?: boolean }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="quiz" />

      <div style={{ marginLeft: 360, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />
        <main
          style={{
            marginTop: 151,
            padding: '60px 72px',
            flex: 1,
            minWidth: 0,
            ...(centered ? { display: 'flex', alignItems: 'center', justifyContent: 'center' } : {}),
          }}
        >
          {children}
        </main>
        <StoreFooter />
      </div>
    </div>
  );
}

function getProductImage(rec: Recommendation) {
  const name = rec.name.toLowerCase();
  const brand = rec.brand.toLowerCase();
  if (name.includes('skintific') || brand.includes('skintific')) return '/images/skintific-serum-new.png';
  if (name.includes('ordinary') || brand.includes('ordinary')) return '/images/skintific-gel.png';
  if (name.includes('illiyoon') || brand.includes('illiyoon')) return '/images/ceramide-lotion-new.jpeg';
  return '/images/product-img.png';
}

const PRODUCT_BASE_PATH = '/products';

const PRODUCT_SLUGS: { keywords: string[]; slug: string }[] = [
  { keywords: ['skintific', 'niacinamide'], slug: '10-niacinamide-serum' },
  { keywords: ['ordinary', 'niacinamide'], slug: 'the-ordinary-niacinamide' },
  { keywords: ['illiyoon', 'ceramide'], slug: 'illiyoon-ceramide-lotion' },
];

function getProductHref(rec: Recommendation) {
  const text = `${rec.brand} ${rec.name}`.toLowerCase();

  const match = PRODUCT_SLUGS.find(p => p.keywords.every(k => text.includes(k)));
  if (match) return `${PRODUCT_BASE_PATH}/${match.slug}`;

  const slug = rec.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${PRODUCT_BASE_PATH}/${slug}`;
}

export default function QuizResultsPage() {
  const { isLoggedIn } = useStore();
  const [results, setResults] = useState<QuizResults | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('quizResults');
      if (stored) {
        setResults(JSON.parse(stored));
      }
    } catch {
      // Abaikan data rusak / storage tidak tersedia
    }
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <PageShell centered>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Spinner size={42} label="Memuat hasil kuis" />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#665b63' }}>
            Memuat hasil kuis...
          </span>
        </div>
      </PageShell>
    );
  }

  if (!isLoggedIn) {
    return (
      <PageShell centered>
        <div style={{ textAlign: 'center', maxWidth: 580 }}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', backgroundColor: '#f3ebef', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="10" width="16" height="11" rx="2.5" stroke="#6d3b47" strokeWidth="1.8" />
              <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="#6d3b47" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 700, color: '#1f181d', marginBottom: 12 }}>
            Login untuk melihat hasil kuis
          </div>
          <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 16, color: '#665b63', lineHeight: 1.6, margin: '0 0 26px' }}>
            Hasil rekomendasi terhubung dengan Beauty Profile-mu, jadi kamu perlu masuk ke akun terlebih dahulu.
          </p>
          <Link
            href="/login?redirect=%2Fquiz"
            className="rr-press"
            style={{
              display: 'inline-block',
              backgroundColor: '#6d3b47',
              color: '#fcfbfd',
              padding: '16px 34px',
              textDecoration: 'none',
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 18,
              borderRadius: 8,
            }}
          >
            Login untuk Lanjut
          </Link>
        </div>
      </PageShell>
    );
  }

  if (!results) {
    return (
      <PageShell centered>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, color: '#6d3b47', marginBottom: 20 }}>
            No results found
          </div>
          <Link
            href="/quiz"
            style={{
              display: 'inline-block',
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
      </PageShell>
    );
  }

  const retakeHref = results.quizType ? `/quiz?type=${results.quizType}` : '/quiz';

  return (
    <PageShell>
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
          {(results.recommendations || []).map((rec, i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#fcfbfd',
                borderRadius: 10,
                border: '1px solid #e5dce2',
                overflow: 'hidden',
              }}
            >
              <div style={{ height: 200, position: 'relative', backgroundColor: '#f4eff3' }}>
                <Image src={getProductImage(rec)} alt={rec.name} fill style={{ objectFit: 'contain', padding: 20 }} />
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>
                    {rec.priceRange}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 500,
                      fontSize: 12,
                      color: '#665b63',
                      backgroundColor: '#f4eff3',
                      padding: '4px 10px',
                      borderRadius: 20,
                    }}
                  >
                    {rec.keyIngredient}
                  </div>
                </div>
                <Link
                  href={getProductHref(rec)}
                  style={{
                    marginTop: 16,
                    width: '100%',
                    height: 44,
                    backgroundColor: '#6d3b47',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 14,
                    color: '#fcfbfd',
                  }}
                >
                  Shop Now
                </Link>
              </div>
            </div>
          ))}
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
                <div
                  style={{
                    width: 28,
                    height: 28,
                    backgroundColor: '#6d3b47',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 12, color: '#fcfbfd' }}>{i + 1}</span>
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 16, color: '#665b63', lineHeight: 1.6 }}>
                  {tip}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Link
          href={retakeHref}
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
          href="/quiz"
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
          Take another quiz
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
    </PageShell>
  );
}