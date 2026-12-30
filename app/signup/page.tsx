'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { Spinner, useSafeRedirect, useToast } from '@/app/_components/StoreUX';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function validateName(v: string): string {
  const s = v.trim();
  if (!s) return 'Full name is required.';
  if (s.length < 2) return 'Full name must be at least 2 characters.';
  return '';
}

function validatePassword(v: string): string {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters.';
  if (!/[0-9]/.test(v)) return 'Password must include at least one number.';
  if (!/[^A-Za-z0-9]/.test(v)) return 'Password must include at least one symbol.';
  return '';
}

function validateConfirm(pw: string, confirm: string): string {
  if (!confirm) return 'Please confirm your password.';
  if (pw !== confirm) return 'Passwords do not match.';
  return '';
}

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

export default function SignUpPage() {
  const router = useRouter();
  const { signupWithApi } = useStore();
  const { toast } = useToast();
  const redirect = useSafeRedirect('/profile');
  const isNarrow = useIsNarrow(1024);

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [nameError, setNameError] = useState('');
  const [idError, setIdError] = useState('');
  const [pwError, setPwError] = useState('');
  const [confirmError, setConfirmError] = useState('');

  const nameRef = useRef<HTMLInputElement | null>(null);
  const idRef = useRef<HTMLInputElement | null>(null);
  const pwRef = useRef<HTMLInputElement | null>(null);
  const confirmRef = useRef<HTMLInputElement | null>(null);

  const loginHref =
    redirect === '/profile'
      ? '/login'
      : `/login?redirect=${encodeURIComponent(redirect)}`;

  const focusFirstInvalid = (errs: { name: string; id: string; pw: string; confirm: string }) => {
    if (errs.name && nameRef.current) {
      nameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameRef.current.focus({ preventScroll: true });
    } else if (errs.id && idRef.current) {
      idRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      idRef.current.focus({ preventScroll: true });
    } else if (errs.pw && pwRef.current) {
      pwRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pwRef.current.focus({ preventScroll: true });
    } else if (errs.confirm && confirmRef.current) {
      confirmRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      confirmRef.current.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nErr = validateName(name);
    const iErr = validateIdentifier(identifier);
    const pErr = validatePassword(password);
    const cErr = validateConfirm(password, confirm);

    setNameError(nErr);
    setIdError(iErr);
    setPwError(pErr);
    setConfirmError(cErr);

    if (nErr || iErr || pErr || cErr) {
      const first = nErr || iErr || pErr || cErr;
      setError(first);
      toast({ tone: 'error', title: 'Cannot create account', message: first });
      window.setTimeout(
        () => focusFirstInvalid({ name: nErr, id: iErr, pw: pErr, confirm: cErr }),
        0
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const trimmedId = identifier.trim();
      if (!trimmedId.includes('@')) {
        setSubmitting(false);
        const message = 'Please sign up using a valid email address.';
        setIdError(message);
        setError(message);
        toast({ tone: 'error', title: 'Cannot create account', message });
        return;
      }

      const res = await signupWithApi({
        email: trimmedId,
        password,
        name: name.trim(),
      });

      if (!res.ok) {
        setSubmitting(false);
        const message = res.error || 'Sign up failed.';
        setError(message);
        toast({ tone: 'error', title: 'Sign up failed', message });
        return;
      }

      if (res.needsEmailConfirmation) {
        setSubmitting(false);
        toast({
          tone: 'info',
          title: 'Verify your email',
          message: 'Account created! Please check your email inbox before signing in.',
        });
        router.push(loginHref);
        return;
      }

      toast({
        tone: 'success',
        title: 'Account created',
        message: 'Welcome to Rona Raga!',
      });
      router.push(redirect);
    } catch {
      setSubmitting(false);
      const message = 'Something went wrong while creating your account. Please try again.';
      setError(message);
      toast({ tone: 'error', title: 'Sign up failed', message });
    }
  };

  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: '100%',
    height: isNarrow ? 56 : 70,
    backgroundColor: '#fcfbfd',
    border: `3px solid ${hasError ? '#e7b3ba' : '#f4eff3'}`,
    borderRadius: 10,
    padding: '0 20px',
    fontFamily: "'Montserrat', sans-serif",
    fontSize: isNarrow ? 18 : 22,
    color: '#1f181d',
    outline: 'none',
    boxSizing: 'border-box',
  });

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
          Create Your Account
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
          Join Rona Raga for a more personal beauty experience.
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

        {/* Full name */}
        <div style={{ marginBottom: 20 }}>
          <input
            ref={nameRef}
            type="text"
            autoComplete="name"
            value={name}
            onChange={e => {
              setName(e.target.value);
              if (nameError) setNameError(validateName(e.target.value));
            }}
            onBlur={() => setNameError(name ? validateName(name) : '')}
            placeholder="Full Name"
            aria-label="Full name"
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? 'name-error' : undefined}
            style={inputStyle(!!nameError)}
          />
          <FieldError id="name-error" message={nameError} />
        </div>

        {/* Email / Phone */}
        <div style={{ marginBottom: 20 }}>
          <input
            ref={idRef}
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={identifier}
            onChange={e => {
              setIdentifier(e.target.value);
              if (idError) setIdError(validateIdentifier(e.target.value));
            }}
            onBlur={() => setIdError(identifier ? validateIdentifier(identifier) : '')}
            placeholder="Email / Phone Number"
            aria-label="Email or phone number"
            aria-invalid={idError ? true : undefined}
            aria-describedby={idError ? 'identifier-error' : undefined}
            style={inputStyle(!!idError)}
          />
          <FieldError id="identifier-error" message={idError} />
        </div>

        {/* Password */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            ref={pwRef}
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={e => {
              setPassword(e.target.value);
              if (pwError) setPwError(validatePassword(e.target.value));
              if (confirmError) setConfirmError(validateConfirm(e.target.value, confirm));
            }}
            onBlur={() => setPwError(password ? validatePassword(password) : '')}
            placeholder="Password"
            aria-label="Password"
            aria-invalid={pwError ? true : undefined}
            aria-describedby={pwError ? 'password-error' : 'password-hint'}
            style={{ ...inputStyle(!!pwError), padding: '0 76px 0 20px' }}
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
              marginBottom: 20,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 400,
              fontSize: 13,
              color: '#665b63',
            }}
          >
            At least 8 characters, including a number and a symbol.
          </div>
        )}

        {/* Confirm password */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            ref={confirmRef}
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirm}
            onChange={e => {
              setConfirm(e.target.value);
              if (confirmError) setConfirmError(validateConfirm(password, e.target.value));
            }}
            onBlur={() => setConfirmError(confirm ? validateConfirm(password, confirm) : '')}
            placeholder="Confirm Password"
            aria-label="Confirm password"
            aria-invalid={confirmError ? true : undefined}
            aria-describedby={confirmError ? 'confirm-error' : undefined}
            style={{ ...inputStyle(!!confirmError), padding: '0 76px 0 20px' }}
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={showConfirm ? 'Hide password' : 'Show password'}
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
            {showConfirm ? (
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
        {confirmError && <FieldError id="confirm-error" message={confirmError} />}

        {/* Sign Up button */}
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
            marginTop: 20,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            opacity: submitting ? 0.7 : 1,
          }}
        >
          {submitting ? (
            <>
              <Spinner size={isNarrow ? 22 : 28} color="#1f181d" thickness={3} label="Creating account" />
              <span style={{ fontSize: isNarrow ? 20 : 28 }}>Creating account...</span>
            </>
          ) : (
            'Sign Up'
          )}
        </button>

        {/* Sign in link */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: isNarrow ? 16 : 22,
            color: '#000000',
          }}
        >
          Already Have an Account?{' '}
          <Link href={loginHref} style={{ color: '#6d3b47', textDecoration: 'none' }}>
            Sign In
          </Link>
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
    </div>
  );
}