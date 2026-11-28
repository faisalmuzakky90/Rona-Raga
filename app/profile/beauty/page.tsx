'use client';

import Link from 'next/link';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

export default function BeautyProfilePage() {
  const { user, beautyProfile } = useStore();
  const firstName = user.name.split(' ')[0].toUpperCase();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="beauty-profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>My account</Link> / Beauty profile
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, margin: '0 0 8px 0' }}>
            Your beauty profile
          </h1>
          <p style={{ fontSize: 18, color: '#665b63', margin: '0 0 28px 0' }}>
            A snapshot of your skincare needs, based on your latest quiz.
          </p>

          {/* Snapshot Hero Card */}
          <div
            style={{
              backgroundColor: '#e5dce2',
              borderRadius: 12,
              padding: '28px 32px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 28,
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', letterSpacing: '0.06em', marginBottom: 10 }}>
                {firstName}&apos;S SKINCARE SNAPSHOT
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 34, margin: '0 0 12px 0' }}>
                Thoughtful care, made personal.
              </h2>
              <div style={{ fontSize: 14, color: '#665b63' }}>
                Last updated: {beautyProfile.updatedAt} · {beautyProfile.skinType || 'Personalized quiz results'}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Link
                href="/quiz"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '15px 44px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                  marginBottom: 8,
                }}
              >
                Retake beauty quiz
              </Link>
              <div style={{ fontSize: 13, color: '#665b63' }}>Update your answers as your skin changes.</div>
            </div>
          </div>

          {/* 4 Metric Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
            <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>TOP SKIN CONCERNS</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                {beautyProfile.concerns.map(c => (
                  <span
                    key={c}
                    style={{
                      backgroundColor: '#f4eff3',
                      color: '#1f181d',
                      fontWeight: 600,
                      fontSize: 15,
                      padding: '6px 14px',
                      borderRadius: 20,
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>
              <div style={{ fontSize: 14, color: '#665b63' }}>The concerns you want to focus on.</div>
            </div>

            <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>SKIN SENSITIVITY</div>
              <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                {beautyProfile.sensitivity}
              </div>
              <div style={{ fontSize: 14, color: '#665b63' }}>Based on how your skin reacts to products.</div>
            </div>

            <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>INGREDIENT PREFERENCES</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                {beautyProfile.ingredientPreferences.map(pref => (
                  <span
                    key={pref}
                    style={{
                      backgroundColor: '#f4eff3',
                      color: '#1f181d',
                      fontWeight: 600,
                      fontSize: 15,
                      padding: '6px 14px',
                      borderRadius: 20,
                    }}
                  >
                    {pref}
                  </span>
                ))}
              </div>
              <div style={{ fontSize: 14, color: '#665b63' }}>A preference to guide your product choices.</div>
            </div>

            <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>DAILY ENVIRONMENT</div>
              <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                {beautyProfile.environment}
              </div>
              <div style={{ fontSize: 14, color: '#665b63' }}>Your most common daily environment.</div>
            </div>
          </div>

          {/* Everyday Care Guidance */}
          <div style={{ backgroundColor: '#f4eff3', borderRadius: 12, padding: '24px 28px', marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 24px 0' }}>
              A simple place to start
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
              {[
                { num: '01', title: 'Cleanse gently', desc: 'Keep your routine comfortable.' },
                { num: '02', title: 'Keep skin hydrated', desc: "Support your skin's moisture barrier." },
                { num: '03', title: 'Use daily sun protection', desc: 'Make sunscreen a daily habit.' },
              ].map(item => (
                <div key={item.num} style={{ display: 'flex', gap: 14 }}>
                  <span style={{ fontWeight: 700, fontSize: 18, color: '#6d3b47' }}>{item.num}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{item.title}</div>
                    <div style={{ fontSize: 14, color: '#665b63' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 13, color: '#665b63' }}>
            This quiz summarizes concerns and preferences; it does not determine skin type or provide a medical diagnosis.
          </div>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}
