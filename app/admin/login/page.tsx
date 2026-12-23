'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdminAuth, DEMO_ADMIN_CREDENTIALS } from '@/context/AdminAuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAdminLoggedIn } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (isAdminLoggedIn) {
    // Sudah login → redirect ke products
    if (typeof window !== 'undefined') router.replace('/admin/products');
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Login failed.');
      return;
    }
    router.replace('/admin/products');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fcfbfd',
        padding: 24,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: 440,
          maxWidth: '100%',
          backgroundColor: '#fcfbfd',
          border: '1px solid #e5dce2',
          borderRadius: 14,
          padding: '40px 36px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: '0 auto 14px',
              backgroundColor: '#1f181d',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#e4be44',
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            RR
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, color: '#1f181d' }}>
            Admin Login
          </div>
          <div style={{ fontSize: 13, color: '#665b63', marginTop: 6 }}>
            Rona Raga — Admin Panel
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              backgroundColor: '#f7e3e6',
              border: '1px solid #e7b3ba',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 13,
              color: '#a63d4b',
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@ronaraga.com"
            autoComplete="username"
            aria-invalid={Boolean(error)}
            style={{
              width: '100%',
              height: 44,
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

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>Password</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              aria-invalid={Boolean(error)}
              style={{
                width: '100%',
                height: 44,
                border: '1px solid #d9ccd3',
                borderRadius: 8,
                padding: '0 44px 0 12px',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 15,
                color: '#1f181d',
                boxSizing: 'border-box',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                color: '#6d3b47',
                fontWeight: 600,
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          style={{
            width: '100%',
            height: 48,
            backgroundColor: '#1f181d',
            color: '#e4be44',
            border: 'none',
            borderRadius: 8,
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            marginBottom: 16,
          }}
        >
          Sign in as Admin
        </button>

        <div
          style={{
            backgroundColor: '#f4eff3',
            borderRadius: 8,
            padding: '12px 14px',
            fontSize: 12,
            color: '#665b63',
            lineHeight: 1.6,
          }}
        >
          <strong>Demo credentials</strong>
          <br />
          Email: {DEMO_ADMIN_CREDENTIALS.email}
          <br />
          Password: {DEMO_ADMIN_CREDENTIALS.password}
        </div>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <Link href="/" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
            ← Back to store
          </Link>
        </div>
      </form>
    </div>
  );
}