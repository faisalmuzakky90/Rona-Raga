'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin';
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  isAdminLoggedIn: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

const LS_ADMIN_SESSION = 'rr_admin_session';

// Demo credential — hardcoded, nanti ganti ke backend
const DEMO_ADMIN = {
  email: 'admin@ronaraga.com',
  password: 'Admin123!',
  name: 'Admin Rona Raga',
};

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_ADMIN_SESSION);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) setAdmin(parsed);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (admin) localStorage.setItem(LS_ADMIN_SESSION, JSON.stringify(admin));
      else localStorage.removeItem(LS_ADMIN_SESSION);
    } catch {}
  }, [admin, hydrated]);

  const login = (email: string, password: string) => {
    const e = email.trim().toLowerCase();
    if (e !== DEMO_ADMIN.email) {
      return { ok: false, error: 'Email not registered as admin.' };
    }
    if (password !== DEMO_ADMIN.password) {
      return { ok: false, error: 'Incorrect password.' };
    }
    setAdmin({
      id: 'admin-1',
      name: DEMO_ADMIN.name,
      email: DEMO_ADMIN.email,
      role: 'admin',
    });
    return { ok: true };
  };

  const logout = () => {
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAdminLoggedIn: Boolean(admin),
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}

export const DEMO_ADMIN_CREDENTIALS = {
  email: DEMO_ADMIN.email,
  password: DEMO_ADMIN.password,
};