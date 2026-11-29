'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';

export default function SignUpPage() {
  const router = useRouter();
  const { login } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email || 'alya.putri@example.com', username || 'Alya Putri');
    router.push('/profile');
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        boxSizing: 'border-box',
        padding: '40px 0',
        backgroundColor: '#6d3b47',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Right Hero Image */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '62%',
          pointerEvents: 'none',
        }}
      >
        <Image
          src="/images/login-banner.png"
          alt="Rona Raga Models"
          fill
          style={{
            objectFit: 'contain',
            objectPosition: 'center bottom',
          }}
          priority
        />
      </div>

      {/* Left Glass Card */}
      <form
        onSubmit={handleSubmit}
        style={{
          position: 'relative',
          zIndex: 10,
          marginLeft: 88,
          width: 692,
          backgroundColor: 'rgba(229, 220, 226, 0.85)',
          backdropFilter: 'blur(8px)',
          borderRadius: 10,
          padding: '56px 58px 48px 58px',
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
          Create Your Account
        </h1>
        <p
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: 22,
            color: '#1f181d',
            margin: 0,
            marginBottom: 28,
          }}
        >
          Enter your account for unlimited shopping experience.
        </p>

        {/* Username */}
        <div style={{ marginBottom: 20 }}>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Username"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: 'none',
              borderRadius: 10,
              padding: '0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
              color: '#1f181d',
              outline: 'none',
            }}
          />
        </div>

        {/* Password */}
        <div style={{ position: 'relative', marginBottom: 20 }}>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: 'none',
              borderRadius: 10,
              padding: '0 76px 0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
              color: '#1f181d',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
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
            }}
          >
            <Image src="/images/icon-eye.svg" alt="Show password" width={40} height={40} />
          </button>
        </div>

        {/* Email */}
        <div style={{ marginBottom: 20 }}>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: 'none',
              borderRadius: 10,
              padding: '0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
              color: '#1f181d',
              outline: 'none',
            }}
          />
        </div>

        {/* Phone Number */}
        <div style={{ marginBottom: 32 }}>
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="Phone Number"
            style={{
              width: '100%',
              height: 70,
              backgroundColor: '#fcfbfd',
              border: 'none',
              borderRadius: 10,
              padding: '0 20px',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 22,
              color: '#1f181d',
              outline: 'none',
            }}
          />
        </div>

        {/* Create Account button */}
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
            marginBottom: 22,
          }}
        >
          Create Account
        </button>

        {/* Login link */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 22,
            color: '#000000',
          }}
        >
          Already Have an Account?{' '}
          <Link href="/login" style={{ color: '#6d3b47', textDecoration: 'none' }}>
            Log In
          </Link>
        </div>
      </form>
    </div>
  );
}
