'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/app/_components/StoreUX';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

function formatDob(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function toIsoDate(display: string): string {
  if (!display) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(display)) return display;
  const d = new Date(display);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const GENDER_OPTIONS = ['Woman', 'Man', 'Other', 'Prefer not to say'];

export default function MyProfilePage() {
  const router = useRouter();
  const { user, beautyProfile, logout, deleteAccount, updateUserProfile } = useStore();
  const { toast } = useToast();

  const hasSkin = beautyProfile.hasCompletedSkinTypeQuiz && !!beautyProfile.skinTypeResult;
  const hasShade = beautyProfile.hasCompletedShadeQuiz && !!beautyProfile.shadeResult;
  const hasAny = hasSkin || hasShade;

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', dobIso: '', gender: '' });
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (!editing) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        dobIso: toIsoDate(user.dob || ''),
        gender: user.gender || '',
      });
    }
  }, [user, editing]);

  const handleStartEdit = () => {
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      dobIso: toIsoDate(user.dob || ''),
      gender: user.gender || '',
    });
    setErrors({});
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setErrors({});
  };

  const handleSave = () => {
    const errs: { name?: string; phone?: string } = {};

    if (!form.name.trim()) errs.name = 'Full name is required.';

    if (form.phone.trim() && !isValidPhone(form.phone)) {
      errs.phone = 'Please enter a valid phone number (e.g. +62 812 3456 7890).';
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateUserProfile({
      name: form.name.trim(),
      phone: form.phone.trim() ? normalizePhoneForSave(form.phone) : '',
      dob: formatDob(form.dobIso),
      gender: form.gender,
    });

    toast({
      tone: 'success',
      title: 'Profile updated',
      message: 'Your changes have been saved.',
    });
    setEditing(false);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out from this account?')) {
      logout();
      router.push('/');
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteConfirmText('');
  };

  const handleDeleteConfirmed = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    deleteAccount();
    setShowDeleteModal(false);
    setDeleteConfirmText('');
    toast({
      tone: 'success',
      title: 'Account deleted',
      message: 'Your account data has been permanently removed.',
    });
    router.push('/');
  };

  const displayDob = user.dob || '';
  const displayGender = user.gender || '';
  const displayPhone = user.phone || '';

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
            {/* ===== Personal Information ===== */}
            <div
              style={{
                border: '1px solid #e5dce2',
                borderRadius: 12,
                padding: '28px 32px',
                backgroundColor: '#fcfbfd',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: 0 }}>
                  Personal information
                </h2>
                {!editing && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link
                      href="/profile/orders"
                      style={{
                        backgroundColor: 'transparent',
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 600,
                        fontSize: 13,
                        color: '#6d3b47',
                        textDecoration: 'none',
                      }}
                    >
                      My orders
                    </Link>
                    <button
                      onClick={handleStartEdit}
                      style={{
                        backgroundColor: 'transparent',
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 600,
                        fontSize: 13,
                        color: '#6d3b47',
                        cursor: 'pointer',
                      }}
                    >
                      Edit profile
                    </button>
                    <button
                      onClick={openDeleteModal}
                      style={{
                        backgroundColor: 'transparent',
                        border: '1px solid #a63d4b',
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 600,
                        fontSize: 13,
                        color: '#a63d4b',
                        cursor: 'pointer',
                      }}
                    >
                      Delete account
                    </button>
                  </div>
                )}
              </div>
              <p style={{ fontSize: 15, color: '#665b63', margin: '0 0 28px 0' }}>
                Your account details, all in one place.
              </p>

              {!editing ? (
                /* ===== VIEW MODE ===== */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px 32px' }}>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Full name</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{user.name || 'Not set'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Email address</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{user.email || 'Not set'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Phone number</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{displayPhone || 'Not set'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Date of birth</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{displayDob || 'Not set'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Gender</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{displayGender || 'Not set'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>Member since</div>
                    <div style={{ fontWeight: 600, fontSize: 18 }}>{user.memberSince || '—'}</div>
                  </div>
                </div>
              ) : (
                /* ===== EDIT MODE ===== */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 24px' }}>
                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Full name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      style={{
                        width: '100%',
                        height: 46,
                        border: `1px solid ${errors.name ? '#e7b3ba' : '#d9ccd3'}`,
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#1f181d',
                        boxSizing: 'border-box',
                      }}
                    />
                    {errors.name && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#a63d4b' }}>{errors.name}</div>
                    )}
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Email address
                    </label>
                    <input
                      type="text"
                      value={user.email || ''}
                      disabled
                      style={{
                        width: '100%',
                        height: 46,
                        border: '1px solid #ece8e8',
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#8c8484',
                        backgroundColor: '#f4eff3',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Phone number
                    </label>
                    <input
                      type="text"
                      inputMode="tel"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+62 812 3456 7890"
                      style={{
                        width: '100%',
                        height: 46,
                        border: `1px solid ${errors.phone ? '#e7b3ba' : '#d9ccd3'}`,
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#1f181d',
                        boxSizing: 'border-box',
                      }}
                    />
                    {errors.phone && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#a63d4b' }}>{errors.phone}</div>
                    )}
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Date of birth
                    </label>
                    <input
                      type="date"
                      value={form.dobIso}
                      onChange={e => setForm(f => ({ ...f, dobIso: e.target.value }))}
                      style={{
                        width: '100%',
                        height: 46,
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#1f181d',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Gender
                    </label>
                    <select
                      value={form.gender}
                      onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                      style={{
                        width: '100%',
                        height: 46,
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#1f181d',
                        backgroundColor: '#fcfbfd',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="">Not set</option>
                      {GENDER_OPTIONS.map(g => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Member since
                    </label>
                    <div
                      style={{
                        height: 46,
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: 15,
                        color: '#665b63',
                      }}
                    >
                      {user.memberSince || '—'}
                    </div>
                  </div>
                </div>
              )}

              {editing && (
                <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                  <button
                    onClick={handleSave}
                    style={{
                      backgroundColor: '#6d3b47',
                      color: '#fcfbfd',
                      border: 'none',
                      borderRadius: 8,
                      padding: '10px 22px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: 'pointer',
                    }}
                  >
                    Save changes
                  </button>
                  <button
                    onClick={handleCancel}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#6d3b47',
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '10px 22px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* ===== Beauty Profile Preview Card ===== */}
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
                  href="/quiz"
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

      {/* ===== Modal: Delete Account ===== */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete account confirmation"
          onClick={closeDeleteModal}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(31,24,29,0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: '#fcfbfd',
              borderRadius: 16,
              width: 480,
              maxWidth: '100%',
              padding: '28px 28px 24px',
              boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
              fontFamily: "'Montserrat', sans-serif",
            }}
          >
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, margin: '0 0 12px 0', color: '#1f181d' }}>
              Delete your account?
            </h2>
            <p style={{ fontSize: 14, color: '#665b63', lineHeight: 1.55, margin: '0 0 18px 0' }}>
              This will permanently remove your profile, quiz history, cart, and orders from this device.
              This action cannot be undone.
            </p>
            <label style={{ fontSize: 13, color: '#665b63', display: 'block', marginBottom: 6 }}>
              Type <strong>DELETE</strong> to confirm:
            </label>
            <input
              type="text"
              autoFocus
              value={deleteConfirmText}
              onChange={e => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              aria-label="Type DELETE to confirm"
              style={{
                width: '100%',
                height: 46,
                border: '1px solid #d9ccd3',
                borderRadius: 8,
                padding: '0 12px',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 15,
                color: '#1f181d',
                outline: 'none',
                boxSizing: 'border-box',
                marginBottom: 18,
              }}
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={closeDeleteModal}
                style={{
                  backgroundColor: 'transparent',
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
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={handleDeleteConfirmed}
                style={{
                  backgroundColor:
                    deleteConfirmText.trim().toUpperCase() === 'DELETE' ? '#a63d4b' : '#e7b3ba',
                  border: 'none',
                  borderRadius: 8,
                  padding: '10px 20px',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  color: '#fcfbfd',
                  cursor:
                    deleteConfirmText.trim().toUpperCase() === 'DELETE' ? 'pointer' : 'not-allowed',
                }}
              >
                Delete account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}