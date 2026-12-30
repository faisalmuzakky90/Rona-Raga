'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
    } catch {}
    setSubmitted(true);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#6d3b47',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: 520,
          maxWidth: '100%',
          backgroundColor: 'rgba(229, 220, 226, 0.9)',
          borderRadius: 10,
          padding: '48px 48px 40px',
          boxSizing: 'border-box',
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 36,
            color: '#1f181d',
            margin: '0 0 12px 0',
          }}
        >
          Forgot Password
        </h1>
        <p style={{ fontSize: 16, color: '#4b4146', lineHeight: 1.6, margin: '0 0 24px 0' }}>
          Enter your email address and we&apos;ll send you instructions to reset your password.
        </p>

        {submitted ? (
          <div
            role="status"
            style={{
              backgroundColor: '#e8f4ee',
              border: '1px solid #b7dfc7',
              borderRadius: 10,
              padding: '16px 18px',
              fontSize: 15,
              color: '#2f7d5b',
              lineHeight: 1.5,
              marginBottom: 20,
            }}
          >
            If an account with that email exists, we&apos;ve sent reset instructions.
            <br />
            Please check your inbox.
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="Email address"
              aria-label="Email address"
              aria-invalid={error ? true : undefined}
              style={{
                width: '100%',
                height: 60,
                backgroundColor: '#fcfbfd',
                border: `3px solid ${error ? '#e7b3ba' : '#f4eff3'}`,
                borderRadius: 10,
                padding: '0 18px',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 18,
                color: '#1f181d',
                outline: 'none',
                boxSizing: 'border-box',
                marginBottom: 12,
              }}
            />
            {error && (
              <div role="alert" style={{ fontSize: 14, color: '#a63d4b', marginBottom: 12 }}>
                {error}
              </div>
            )}
            <button
              type="submit"
              style={{
                width: '100%',
                height: 56,
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#e4be44',
                color: '#1f181d',
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              Send Reset Instructions
            </button>
          </form>
        )}

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14 }}>
          <Link href="/login" style={{ color: '#6d3b47', textDecoration: 'underline' }}>
            ← Back to Sign In
          </Link>
        </div>

        <div style={{ marginTop: 20, fontSize: 12, color: '#8a6a76', textAlign: 'center' }}>
          Demo only — no email is actually sent.
        </div>
      </div>
    </div>
  );
}