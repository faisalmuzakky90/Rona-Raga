'use client';

import Link from 'next/link';
import Image from 'next/image';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore, QuizRecommendation } from '@/context/StoreContext';

function getProductImage(rec: QuizRecommendation) {
  const name = rec.name.toLowerCase();
  const brand = rec.brand.toLowerCase();
  if (name.includes('skintific') || brand.includes('skintific')) return '/images/skintific-serum-new.png';
  if (name.includes('ordinary') || brand.includes('ordinary')) return '/images/skintific-gel.png';
  if (name.includes('illiyoon') || brand.includes('illiyoon')) return '/images/ceramide-lotion-new.jpeg';
  return '/images/product-img.png';
}

const PRODUCT_SLUGS: { keywords: string[]; slug: string }[] = [
  { keywords: ['skintific', 'niacinamide'], slug: 'skintific-niacinamide-serum' },
  { keywords: ['ordinary', 'niacinamide'], slug: 'the-ordinary-niacinamide' },
  { keywords: ['illiyoon', 'ceramide'], slug: 'illiyoon-ceramide-lotion' },
];

function getProductHref(rec: QuizRecommendation) {
  const text = `${rec.brand} ${rec.name}`.toLowerCase();
  const match = PRODUCT_SLUGS.find(p => p.keywords.every(k => text.includes(k)));
  if (match) return `/products/${match.slug}`;
  const slug = rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `/products/${slug}`;
}

function RecommendationGrid({ recs }: { recs: QuizRecommendation[] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
      {recs.map((rec, i) => (
        <div key={i} style={{ backgroundColor: '#fcfbfd', borderRadius: 10, border: '1px solid #e5dce2', overflow: 'hidden' }}>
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
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 12, color: '#665b63', backgroundColor: '#f4eff3', padding: '4px 10px', borderRadius: 20 }}>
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
  );
}

export default function ProfileRecommendationsPage() {
  const { beautyProfile } = useStore();
  const skin = beautyProfile.skinTypeResult;
  const shade = beautyProfile.shadeResult;

  const hasSkinRecs = !!skin?.recommendations?.length;
  const hasShadeRecs = !!shade?.recommendations?.length;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="beauty-profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href="/profile/beauty" style={{ color: 'inherit', textDecoration: 'none' }}>Beauty profile</Link> / Recommendations
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, margin: '0 0 8px 0' }}>
            Your recommendations
          </h1>
          <p style={{ fontSize: 18, color: '#665b63', margin: '0 0 32px 0' }}>
            Products tailored to your skin type and shade profile.
          </p>

          {!hasSkinRecs && !hasShadeRecs && (
            <div style={{ backgroundColor: '#e5dce2', borderRadius: 12, padding: '48px 40px', textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 12px 0' }}>
                No recommendations yet
              </h2>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Take the beauty quiz to get personalized product recommendations.
              </p>
              <Link
                href="/quiz"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '14px 36px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                Take beauty quiz
              </Link>
            </div>
          )}

          {hasSkinRecs && skin && (
            <section id="skin-type" style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, margin: 0 }}>
                  For your skin type
                </h2>
                <span style={{ backgroundColor: '#f4eff3', color: '#6d3b47', fontWeight: 600, fontSize: 13, padding: '4px 12px', borderRadius: 20 }}>
                  {skin.skinType}
                </span>
              </div>
              {skin.analysis && (
                <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0', lineHeight: 1.6 }}>{skin.analysis}</p>
              )}
              <RecommendationGrid recs={skin.recommendations!} />
            </section>
          )}

          {hasShadeRecs && shade && (
            <section id="shade" style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, margin: 0 }}>
                  For your shade
                </h2>
                <span style={{ backgroundColor: '#f4eff3', color: '#6d3b47', fontWeight: 600, fontSize: 13, padding: '4px 12px', borderRadius: 20 }}>
                  {shade.tone} · {shade.undertone}
                </span>
              </div>
              {shade.analysis && (
                <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0', lineHeight: 1.6 }}>{shade.analysis}</p>
              )}
              <RecommendationGrid recs={shade.recommendations!} />
            </section>
          )}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}