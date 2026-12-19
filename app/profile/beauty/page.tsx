'use client';

import Link from 'next/link';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

export default function BeautyProfilePage() {
  const { user, beautyProfile } = useStore();
  const firstName = user.name.split(' ')[0].toUpperCase();

  const hasSkin = beautyProfile.hasCompletedSkinTypeQuiz && !!beautyProfile.skinTypeResult;
  const hasShade = beautyProfile.hasCompletedShadeQuiz && !!beautyProfile.shadeResult;
  const hasAny = hasSkin || hasShade;

  const skin = beautyProfile.skinTypeResult;
  const shade = beautyProfile.shadeResult;

  const latestUpdatedAt =
    [skin?.updatedAt, shade?.updatedAt]
      .filter(Boolean)
      .sort()
      .pop() || beautyProfile.updatedAt;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="beauty-profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> / My account / Beauty profile
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, margin: '0 0 8px 0' }}>
            Your beauty profile
          </h1>
          <p style={{ fontSize: 18, color: '#665b63', margin: '0 0 28px 0' }}>
            A snapshot of your skincare needs and shade match, based on your latest quizzes.
          </p>

          {/* ===== EMPTY STATE ===== */}
          {!hasAny && (
            <div
              style={{
                backgroundColor: '#e5dce2',
                borderRadius: 12,
                padding: '48px 40px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                marginBottom: 32,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: '50%',
                  backgroundColor: '#f3ebef',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                }}
              >
                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3v18M3 12h18" stroke="#6d3b47" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="12" cy="12" r="9" stroke="#6d3b47" strokeWidth="1.8" />
                </svg>
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, margin: '0 0 12px 0', color: '#1f181d' }}>
                You haven&apos;t taken the beauty quiz yet
              </h2>
              <p style={{ fontSize: 16, color: '#665b63', lineHeight: 1.6, maxWidth: 620, margin: '0 0 28px 0' }}>
                Take our quick beauty quiz to discover your skin type and your perfect shade match.
                Your results will be saved here so you can always come back to them.
              </p>
              <Link
                href="/quiz"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '16px 44px',
                  fontWeight: 600,
                  fontSize: 17,
                  textDecoration: 'none',
                }}
              >
                Start beauty quiz
              </Link>
            </div>
          )}

          {/* ===== HERO CARD ===== */}
          {hasAny && (
            <div
              style={{
                backgroundColor: '#e5dce2',
                borderRadius: 12,
                padding: '28px 32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 28,
                gap: 24,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', letterSpacing: '0.06em', marginBottom: 10 }}>
                  {firstName}&apos;S BEAUTY SNAPSHOT
                </div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 34, margin: '0 0 12px 0' }}>
                  Thoughtful care, made personal.
                </h2>
                <div style={{ fontSize: 14, color: '#665b63' }}>
                  Last updated: {latestUpdatedAt}
                  {skin?.skinType ? ` · ${skin.skinType}` : ''}
                  {shade?.tone ? ` · ${shade.tone}` : ''}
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
                  {hasSkin && hasShade ? 'Retake beauty quiz' : 'Complete your quiz'}
                </Link>
                <div style={{ fontSize: 13, color: '#665b63' }}>Update your answers as your skin changes.</div>
              </div>
            </div>
          )}

          {/* ===== SECTION: SKIN TYPE ===== */}
          {hasSkin && skin && (
            <section style={{ marginBottom: 40 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 18,
                  flexWrap: 'wrap',
                }}
              >
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 30, margin: 0 }}>
                  Skin type profile
                </h3>
                <span
                  style={{
                    backgroundColor: '#f4eff3',
                    color: '#6d3b47',
                    fontWeight: 600,
                    fontSize: 13,
                    padding: '4px 12px',
                    borderRadius: 20,
                  }}
                >
                  {skin.skinType}
                </span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {skin.recommendations && skin.recommendations.length > 0 && (
                    <Link
                      href="/profile/recommendations#skin-type"
                      style={{
                        backgroundColor: '#6d3b47',
                        color: '#fcfbfd',
                        borderRadius: 8,
                        padding: '8px 18px',
                        fontWeight: 600,
                        fontSize: 14,
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      View recommendations
                    </Link>
                  )}
                  <Link
                    href="/quiz?type=skin-type"
                    style={{
                      backgroundColor: 'transparent',
                      color: '#6d3b47',
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '8px 18px',
                      fontWeight: 600,
                      fontSize: 14,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Retake skin type quiz
                  </Link>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>TOP SKIN CONCERNS</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                    {skin.concerns.length > 0 ? (
                      skin.concerns.map(c => (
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
                      ))
                    ) : (
                      <span style={{ fontSize: 14, color: '#665b63' }}>Not specified</span>
                    )}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>The concerns you want to focus on.</div>
                </div>

                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>SKIN SENSITIVITY</div>
                  <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                    {skin.sensitivity || 'Not specified'}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>Based on how your skin reacts to products.</div>
                </div>

                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>INGREDIENT PREFERENCES</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                    {beautyProfile.ingredientPreferences.length > 0 ? (
                      beautyProfile.ingredientPreferences.map(pref => (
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
                      ))
                    ) : (
                      <span style={{ fontSize: 14, color: '#665b63' }}>No preferences yet</span>
                    )}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>A preference to guide your product choices.</div>
                </div>

                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>DAILY ENVIRONMENT</div>
                  <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                    {skin.environment || 'Not specified'}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>Your most common daily environment.</div>
                </div>
              </div>

              <div style={{ fontSize: 13, color: '#665b63', marginBottom: 8 }}>
                Last updated: {skin.updatedAt}
              </div>
            </section>
          )}

          {/* ===== SECTION: SHADE ===== */}
          {hasShade && shade && (
            <section style={{ marginBottom: 40 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 18,
                  flexWrap: 'wrap',
                }}
              >
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 30, margin: 0 }}>
                  Shade profile
                </h3>
                <span
                  style={{
                    backgroundColor: '#f4eff3',
                    color: '#6d3b47',
                    fontWeight: 600,
                    fontSize: 13,
                    padding: '4px 12px',
                    borderRadius: 20,
                  }}
                >
                  {shade.tone} · {shade.undertone}
                </span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {shade.recommendations && shade.recommendations.length > 0 && (
                    <Link
                      href="/profile/recommendations#shade"
                      style={{
                        backgroundColor: '#6d3b47',
                        color: '#fcfbfd',
                        borderRadius: 8,
                        padding: '8px 18px',
                        fontWeight: 600,
                        fontSize: 14,
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      View recommendations
                    </Link>
                  )}
                  <Link
                    href="/quiz?type=shades"
                    style={{
                      backgroundColor: 'transparent',
                      color: '#6d3b47',
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '8px 18px',
                      fontWeight: 600,
                      fontSize: 14,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Retake shade quiz
                  </Link>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>SKIN TONE</div>
                  <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                    {shade.tone || 'Not specified'}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>The overall depth of your skin.</div>
                </div>

                <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '22px 24px', backgroundColor: '#fcfbfd' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 12 }}>UNDERTONE</div>
                  <div style={{ fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 14 }}>
                    {shade.undertone || 'Not specified'}
                  </div>
                  <div style={{ fontSize: 14, color: '#665b63' }}>The subtle hue beneath your skin&apos;s surface.</div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#f4eff3',
                  borderRadius: 12,
                  padding: '20px 24px',
                  fontSize: 14,
                  color: '#665b63',
                  lineHeight: 1.6,
                }}
              >
                <strong style={{ color: '#1f181d' }}>What&apos;s next?</strong> Use your skin tone and undertone
                as a guide when picking foundation, concealer, and lip products. Product recommendations
                tailored to your shade will appear here once available.
              </div>

              <div style={{ fontSize: 13, color: '#665b63', marginTop: 8 }}>
                Last updated: {shade.updatedAt}
              </div>
            </section>
          )}

          {/* ===== Partial state banner ===== */}
          {hasAny && !(hasSkin && hasShade) && (
            <div
              style={{
                backgroundColor: '#e5dce2',
                borderRadius: 12,
                padding: '24px 28px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
                marginBottom: 20,
              }}
            >
              <div style={{ fontSize: 16, color: '#1f181d', fontWeight: 600 }}>
                {hasSkin && !hasShade
                  ? 'You haven\u2019t taken the shade quiz yet.'
                  : 'You haven\u2019t taken the skin type quiz yet.'}
              </div>
              <Link
                href={hasSkin && !hasShade ? '/quiz?type=shades' : '/quiz?type=skin-type'}
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '14px 32px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                {hasSkin && !hasShade ? 'Take shade quiz' : 'Take skin type quiz'}
              </Link>
            </div>
          )}

          {/* ===== Everyday care guidance ===== */}
          {hasAny && (
            <>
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
            </>
          )}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}