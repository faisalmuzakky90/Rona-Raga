'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(identifier || 'alya.putri@example.com');
    router.push('/profile');
  };

  const handleGoogleLogin = () => {
    login('alya.putri@example.com', 'Alya Putri');
    router.push('/profile');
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
        justifyContent: 'space-between',
        padding: '88px',
        boxSizing: 'border-box',
      }}
    >
      {/* Left Glass Card */}
      <form
        onSubmit={handleSubmit}
        style={{
          order: 1,
          position: 'relative',
          zIndex: 10,
          width: 692,
          maxWidth: '100%',
          flexShrink: 0,
          backgroundColor: 'rgba(229, 220, 226, 0.85)',
          backdropFilter: 'blur(8px)',
          borderRadius: 10,
          padding: '64px 58px 56px 58px',
          boxSizing: 'border-box',
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 48,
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
            fontSize: 22,
            color: '#1f181d',
            margin: 0,
            marginBottom: 32,
          }}
        >
          Enter your account for unlimited shopping experience.
        </p>

        {/* Email / Phone */}
        <div style={{ marginBottom: 24 }}>
          <input
            type="text"
            value={identifier}
            onChange={e => setIdentifier(e.target.value)}
            placeholder="Email / Phone Number"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: '3px solid #f4eff3',
              borderRadius: 10,
              padding: '0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
              color: '#1f181d',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Password */}
        <div style={{ position: 'relative', marginBottom: 36 }}>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: '3px solid #f4eff3',
              borderRadius: 10,
              padding: '0 76px 0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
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
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {/* Sign In button */}
        <button
          type="submit"
          style={{
            width: '100%',
            height: 80,
            backgroundColor: '#e4be44',
            border: 'none',
            borderRadius: 26,
            cursor: 'pointer',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            fontSize: 32,
            color: '#1f181d',
            marginBottom: 28,
          }}
        >
          Sign In
        </button>

        {/* Divider */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 22,
            color: '#000000',
            marginBottom: 24,
          }}
        >
          —— or Sign In with ——
        </div>

        {/* Google Account */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          style={{
            width: '100%',
            height: 80,
            backgroundColor: '#fcfbfd',
            border: 'none',
            borderRadius: 26,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            marginBottom: 28,
          }}
        >
          <div style={{ position: 'absolute', left: 31, width: 60, height: 60 }}>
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
              fontSize: 30,
              color: '#4b4146',
            }}
          >
            Google Account
          </span>
        </button>

        {/* Sign up link */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 22,
            color: '#000000',
          }}
        >
          Don&apos;t Have an Account?{' '}
          <Link href="/signup" style={{ color: '#6d3b47', textDecoration: 'none' }}>
            Sign Up
          </Link>
        </div>
      </form>

      {/* Right Hero Image */}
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
            style={{
              objectFit: 'contain',
              objectPosition: 'center',
            }}
            priority
          />
        </div>
      </div>
    </div>
  );
}