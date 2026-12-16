'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

export default function MyProfilePage() {
  const router = useRouter();
  const { user, beautyProfile, logout } = useStore();

  const hasSkin = beautyProfile.hasCompletedSkinTypeQuiz && !!beautyProfile.skinTypeResult;
  const hasShade = beautyProfile.hasCompletedShadeQuiz && !!beautyProfile.shadeResult;
  const hasAny = hasSkin || hasShade;

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out from this account?')) {
      logout();
      router.push('/');
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> / My account / Profile
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, margin: '0 0 8px 0' }}>
                My profile
              </h1>
              <p style={{ fontSize: 18, color: '#665b63', margin: 0 }}>
                A little about you. A more personal beauty experience.
              </p>
            </div>
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#fcfbfd',
                border: '1px solid #d9ccd3',
                borderRadius: 8,
                padding: '10px 20px',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 600,
                fontSize: 14,
                color: '#6d3b47',
                cursor: 'pointer',
              }}
            >
              Log out
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 410px', gap: 28, alignItems: 'start' }}>
            {/* Personal Information */}
            <div
              style={{
                border: '1px solid #e5dce2',
                borderRadius: 12,
                padding: '28px 32px',
                backgroundColor: '#fcfbfd',
              }}
            >
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 6px 0' }}>
                Personal information
              </h2>
              <p style={{ fontSize: 15, color: '#665b63', margin: '0 0 28px 0' }}>
                Your account details, all in one place.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px 32px' }}>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Full name</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Email address</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.email}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Phone number</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.phone}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Date of birth</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.dob}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Gender</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.gender}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Member since</div>
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{user.memberSince}</div>
                </div>
              </div>
            </div>

            {/* Beauty Profile Preview Card */}
            <div
              style={{
                borderRadius: 12,
                padding: '28px',
                backgroundColor: '#e5dce2',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 420,
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', letterSpacing: '0.06em', marginBottom: 14 }}>
                  YOUR BEAUTY, DECODED
                </div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 34, lineHeight: 1.15, margin: '0 0 18px 0' }}>
                  Care that starts with you.
                </h2>
                <p style={{ fontSize: 15, color: '#665b63', lineHeight: 1.55, margin: '0 0 24px 0' }}>
                  {hasAny
                    ? 'Your quiz results help us understand your skincare priorities, preferences, and perfect shade.'
                    : 'Take the beauty quiz to discover your skin type and your perfect shade match.'}
                </p>

                {hasSkin && beautyProfile.skinTypeResult && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Skin type quiz</div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 2 }}>
                      {beautyProfile.skinTypeResult.skinType}
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63' }}>
                      Last updated: {beautyProfile.skinTypeResult.updatedAt}
                    </div>
                  </div>
                )}

                {hasShade && beautyProfile.shadeResult && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Shade quiz</div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 2 }}>
                      {beautyProfile.shadeResult.tone} · {beautyProfile.shadeResult.undertone}
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63' }}>
                      Last updated: {beautyProfile.shadeResult.updatedAt}
                    </div>
                  </div>
                )}

                {!hasAny && (
                  <div style={{ fontSize: 14, color: '#665b63', marginBottom: 20 }}>
                    No quiz results yet.
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link
                  href="/beauty/quiz"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    backgroundColor: '#6d3b47',
                    color: '#fcfbfd',
                    borderRadius: 8,
                    padding: '15px 0',
                    fontWeight: 600,
                    fontSize: 16,
                    textDecoration: 'none',
                  }}
                >
                  {hasSkin && hasShade ? 'Retake beauty quiz' : hasAny ? 'Complete your quiz' : 'Take beauty quiz'}
                </Link>
                {hasAny && (
                  <Link
                    href="/profile/beauty"
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      backgroundColor: 'transparent',
                      color: '#6d3b47',
                      borderRadius: 8,
                      padding: '12px 0',
                      fontWeight: 600,
                      fontSize: 15,
                      textDecoration: 'none',
                      border: '1px solid #d9ccd3',
                    }}
                  >
                    View beauty profile
                  </Link>
                )}
              </div>
            </div>
          </div>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}