'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { Spinner, useSafeRedirect, useToast } from '@/app/_components/StoreUX';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_DOMAIN = '@ronaraga.com';

function validateIdentifier(v: string): string {
  const s = v.trim();
  if (!s) return 'Email or phone number is required.';
  if (s.includes('@')) {
    return EMAIL_RE.test(s) ? '' : 'Please enter a valid email address.';
  }
  if (/[a-zA-Z]/.test(s)) {
    return 'Please enter a valid email address or phone number.';
  }
  return isValidPhone(s)
    ? ''
    : 'Please enter a valid phone number (e.g. +62 812 3456 7890).';
}

function validatePassword(v: string): string {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters.';
  if (!/[0-9]/.test(v)) return 'Password must include at least one number.';
  if (!/[^A-Za-z0-9]/.test(v)) return 'Password must include at least one symbol.';
  return '';
}

const DEMO_GOOGLE_ACCOUNTS = [
  { name: 'Alya Putri', email: 'alya.putri@example.com', avatar: 'A' },
  { name: 'Budi Santoso', email: 'budi.santoso@example.com', avatar: 'B' },
];

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <div
      id={id}
      role="alert"
      style={{
        marginTop: 8,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: 500,
        fontSize: 14,
        color: '#a63d4b',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="9" stroke="#a63d4b" strokeWidth="1.8" />
        <path d="M12 7.5v5.5" stroke="#a63d4b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="16.5" r="1.1" fill="#a63d4b" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

function useIsNarrow(bp = 1024) {
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    const check = () => setIsNarrow(window.innerWidth < bp);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [bp]);
  return isNarrow;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const { toast } = useToast();
  const redirect = useSafeRedirect('/profile');
  const isNarrow = useIsNarrow(1024);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [idError, setIdError] = useState('');
  const [pwError, setPwError] = useState('');
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const idRef = useRef<HTMLInputElement | null>(null);
  const pwRef = useRef<HTMLInputElement | null>(null);

  const handleIdentifierChange = (v: string) => {
    setIdentifier(v);
    if (idError) setIdError(validateIdentifier(v));
  };

  const handlePasswordChange = (v: string) => {
    setPassword(v);
    if (pwError) setPwError(validatePassword(v));
  };

  const focusFirstInvalid = (idErr: string, pwErr: string) => {
    if (idErr && idRef.current) {
      idRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      idRef.current.focus({ preventScroll: true });
    } else if (pwErr && pwRef.current) {
      pwRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pwRef.current.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const idErr = validateIdentifier(identifier);
    const pwErr = validatePassword(password);
    setIdError(idErr);
    setPwError(pwErr);

    if (idErr || pwErr) {
      const first = idErr || pwErr;
      setError(first);
      toast({ tone: 'error', title: 'Cannot sign in', message: first });
      window.setTimeout(() => focusFirstInvalid(idErr, pwErr), 0);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await new Promise(resolve => window.setTimeout(resolve, 550));
      const trimmed = identifier.trim();
      const isAdminEmail = trimmed.toLowerCase().endsWith(ADMIN_DOMAIN);
      const normalizedId = trimmed.includes('@') ? trimmed : normalizePhoneForSave(trimmed);

      // login() sekarang return { ok, error } dan menerima password
      const res = login(normalizedId, undefined, password);
      if (!res.ok) {
        setSubmitting(false);
        const message = res.error || 'Sign in failed.';
        setPwError(message);
        setError(message);
        toast({ tone: 'error', title: 'Cannot sign in', message });
        window.setTimeout(() => focusFirstInvalid('', message), 0);
        return;
      }

      toast({
        tone: 'success',
        title: isAdminEmail ? 'Signed in as Admin' : 'Signed in successfully',
        message: isAdminEmail ? 'Welcome back, Admin Rona Raga!' : 'Welcome back to Rona Raga!',
      });
      // Admin selalu redirect ke /profile (sesuai konfirmasi)
      router.push(isAdminEmail ? '/profile' : redirect);
    } catch {
      setSubmitting(false);
      const message = 'Something went wrong while signing in. Please try again.';
      setError(message);
      toast({ tone: 'error', title: 'Sign in failed', message });
    }
  };

  const handleGoogleAccountPick = async (acc: { name: string; email: string }) => {
    setShowGoogleModal(false);
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await new Promise(resolve => window.setTimeout(resolve, 550));
      const res = login(acc.email, acc.name);
      if (!res.ok) {
        setSubmitting(false);
        setError(res.error || 'Google sign in failed.');
        return;
      }
      toast({
        tone: 'success',
        title: 'Signed in with Google',
        message: `Welcome, ${acc.name}!`,
      });
      router.push(redirect);
    } catch {
      setSubmitting(false);
      const message = 'Failed to sign in with Google. Please try again.';
      setError(message);
      toast({ tone: 'error', title: 'Google sign in failed', message });
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#6d3b47',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isNarrow ? 'center' : 'space-between',
        padding: isNarrow ? '24px 16px' : '88px',
        boxSizing: 'border-box',
        flexDirection: isNarrow ? 'column' : 'row',
        gap: isNarrow ? 24 : 0,
      }}
    >
      {/* ===== Left Glass Card ===== */}
      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          order: 1,
          position: 'relative',
          zIndex: 10,
          width: isNarrow ? '100%' : 692,
          maxWidth: '100%',
          flexShrink: 0,
          backgroundColor: 'rgba(229, 220, 226, 0.85)',
          backdropFilter: 'blur(8px)',
          borderRadius: 10,
          padding: isNarrow ? '32px 24px' : '64px 58px 56px 58px',
          boxSizing: 'border-box',
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: isNarrow ? 32 : 48,
            color: '#1f181d',
            margin: 0,
            marginBottom: 12,
          }}
        >
          Sign In to Your Account
        </h1>
        <p
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: isNarrow ? 16 : 22,
            color: '#1f181d',
            margin: 0,
            marginBottom: 32,
          }}
        >
          Enter your account for unlimited shopping experience.
        </p>

        {error && (
          <div
            role="alert"
            style={{
              marginBottom: 22,
              backgroundColor: '#fbeaec',
              border: '1px solid #e7b3ba',
              borderRadius: 10,
              padding: '12px 16px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 15,
              color: '#8a2f3c',
              lineHeight: 1.45,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
              <circle cx="12" cy="12" r="9" stroke="#a63d4b" strokeWidth="1.8" />
              <path d="M12 7.5v5.5" stroke="#a63d4b" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="16.5" r="1.1" fill="#a63d4b" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Email / Phone */}
        <div style={{ marginBottom: 24 }}>
          <input
            ref={idRef}
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={identifier}
            onChange={e => handleIdentifierChange(e.target.value)}
            onBlur={() => setIdError(identifier ? validateIdentifier(identifier) : '')}
            placeholder="Email / Phone Number"
            aria-label="Email or phone number"
            aria-invalid={idError ? true : undefined}
            aria-describedby={idError ? 'identifier-error' : undefined}
            style={{
              width: '100%',
              height: isNarrow ? 56 : 70,
              backgroundColor: '#fcfbfd',
              border: `3px solid ${idError ? '#e7b3ba' : '#f4eff3'}`,
              borderRadius: 10,
              padding: '0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isNarrow ? 18 : 22,
              color: '#1f181d',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <FieldError id="identifier-error" message={idError} />
        </div>

        {/* Password */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            ref={pwRef}
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={e => handlePasswordChange(e.target.value)}
            onBlur={() => setPwError(password ? validatePassword(password) : '')}
            placeholder="Password"
            aria-label="Password"
            aria-invalid={pwError ? true : undefined}
            aria-describedby={pwError ? 'password-error' : 'password-hint'}
            style={{
              width: '100%',
              height: isNarrow ? 56 : 70,
              backgroundColor: '#fcfbfd',
              border: `3px solid ${pwError ? '#e7b3ba' : '#f4eff3'}`,
              borderRadius: 10,
              padding: '0 76px 0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isNarrow ? 18 : 22,
              color: '#1f181d',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            style={{
              position: 'absolute',
              right: 16,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4b4146',
            }}
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {pwError ? (
          <FieldError id="password-error" message={pwError} />
        ) : (
          <div
            id="password-hint"
            style={{
              marginBottom: 12,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 400,
              fontSize: 13,
              color: '#665b63',
            }}
          >
            At least 8 characters, including a number and a symbol.
          </div>
        )}

        {/* Forgot password link */}
        <div style={{ textAlign: 'right', marginBottom: 20 }}>
          <Link
            href="/forgot-password"
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 500,
              fontSize: 14,
              color: '#6d3b47',
              textDecoration: 'underline',
            }}
          >
            Forgot password?
          </Link>
        </div>

        {/* Sign In button */}
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="rr-press"
          style={{
            width: '100%',
            height: isNarrow ? 60 : 80,
            backgroundColor: '#e4be44',
            border: 'none',
            borderRadius: isNarrow ? 20 : 26,
            cursor: submitting ? 'not-allowed' : 'pointer',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            fontSize: isNarrow ? 22 : 32,
            color: '#1f181d',
            marginBottom: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            opacity: submitting ? 0.7 : 1,
          }}
        >
          {submitting ? (
            <>
              <Spinner size={isNarrow ? 22 : 28} color="#1f181d" thickness={3} label="Signing in" />
              <span style={{ fontSize: isNarrow ? 20 : 28 }}>Signing in...</span>
            </>
          ) : (
            'Sign In'
          )}
        </button>

        {/* Divider */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: isNarrow ? 16 : 22,
            color: '#000000',
            marginBottom: 24,
            marginTop: 20,
          }}
        >
          —— or Sign In with ——
        </div>

        {/* Google Account */}
        <button
          type="button"
          onClick={() => setShowGoogleModal(true)}
          disabled={submitting}
          aria-busy={submitting}
          className="rr-press"
          style={{
            width: '100%',
            height: isNarrow ? 60 : 80,
            backgroundColor: '#fcfbfd',
            border: 'none',
            borderRadius: isNarrow ? 20 : 26,
            cursor: submitting ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            marginBottom: 28,
          }}
        >
          <div style={{ position: 'absolute', left: isNarrow ? 16 : 31, width: isNarrow ? 40 : 60, height: isNarrow ? 40 : 60 }}>
            <Image
              src="/images/google-logo.png"
              alt="Google"
              fill
              sizes="60px"
              style={{ objectFit: 'contain' }}
            />
          </div>
          <span
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 700,
              fontSize: isNarrow ? 20 : 30,
              color: '#4b4146',
            }}
          >
            {submitting ? 'Signing in...' : 'Google Account'}
          </span>
        </button>

        {/* Sign up link */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: isNarrow ? 16 : 22,
            color: '#000000',
          }}
        >
          Don&apos;t Have an Account?{' '}
          <Link
            href={redirect === '/profile' ? '/signup' : `/signup?redirect=${encodeURIComponent(redirect)}`}
            style={{ color: '#6d3b47', textDecoration: 'none' }}
          >
            Sign Up
          </Link>
        </div>

        {/* Admin hint */}
        <div
          style={{
            marginTop: 18,
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 12,
            color: '#665b63',
          }}
        >
          Admin? Sign in with your <strong>@ronaraga.com</strong> email.
        </div>
      </form>

      {/* ===== Right Hero Image (hidden on mobile) ===== */}
      {!isNarrow && (
        <div
          style={{
            order: 2,
            flex: 1,
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 0,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 1000,
              maxWidth: '200vw',
              aspectRatio: '736 / 920',
              overflow: 'hidden',
            }}
          >
            <Image
              src="/images/Gambar-Login.png"
              alt="Rona Raga Models"
              fill
              sizes="(max-width: 1200px) 180vw, 1000px"
              style={{ objectFit: 'contain', objectPosition: 'center' }}
              priority
            />
          </div>
        </div>
      )}

      {/* ===== Modal: Choose Google Account (demo) ===== */}
      {showGoogleModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose an account"
          onClick={() => !submitting && setShowGoogleModal(false)}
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
              width: 460,
              maxWidth: '100%',
              padding: '28px 28px 20px',
              boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
              fontFamily: "'Montserrat', sans-serif",
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ position: 'relative', width: 32, height: 32, flexShrink: 0 }}>
                <Image src="/images/google-logo.png" alt="Google" fill style={{ objectFit: 'contain' }} />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1f181d' }}>
                Choose an account
              </div>
            </div>
            <div style={{ fontSize: 14, color: '#665b63', marginBottom: 20 }}>
              to continue to <strong>Rona Raga</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {DEMO_GOOGLE_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleGoogleAccountPick(acc)}
                  disabled={submitting}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '12px 4px',
                    background: 'none',
                    border: 'none',
                    borderTop: '1px solid #ece8e8',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    opacity: submitting ? 0.6 : 1,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: '#6d3b47',
                      color: '#fcfbfd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {acc.avatar}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, color: '#1f181d' }}>
                      {acc.name}
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {acc.email}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowGoogleModal(false)}
              disabled={submitting}
              style={{
                marginTop: 20,
                width: '100%',
                height: 44,
                borderRadius: 8,
                border: '1px solid #d9ccd3',
                backgroundColor: '#fcfbfd',
                color: '#6d3b47',
                fontWeight: 600,
                fontSize: 15,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              Cancel
            </button>

            <div style={{ marginTop: 14, fontSize: 12, color: '#8a6a76', textAlign: 'center' }}>
              Demo only — no real Google sign-in is performed.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}