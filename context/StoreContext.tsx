'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  id: string;
  brand: string;
  name: string;
  shade?: string;
  price: number;
  originalPrice?: number;
  discount?: string;
  qty: number;
  selected: boolean;
  image: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  memberSince: string;
}

export interface BeautyProfileData {
  concerns: string[];
  sensitivity: string;
  ingredientPreferences: string[];
  environment: string;
  skinType?: string;
  updatedAt: string;
}

interface StoreContextType {
  isLoggedIn: boolean;
  user: UserProfile;
  login: (email?: string, name?: string) => void;
  logout: () => void;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'selected'>) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  toggleSelect: (id: string) => void;
  toggleSelectAll: (checked: boolean) => void;
  clearSelectedItems: () => void;
  beautyProfile: BeautyProfileData;
  updateBeautyProfile: (data: Partial<BeautyProfileData>) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const DEFAULT_USER: UserProfile = {
  name: 'Alya Putri',
  email: 'alya.putri@example.com',
  phone: '+62 812 3456 7890',
  dob: '14 August 2001',
  gender: 'Woman',
  memberSince: 'November 2026',
};

const DEFAULT_CART: CartItem[] = [
  {
    id: 'timephoria-navi-1',
    brand: 'TIMEPHORIA',
    name: 'Navi Eyeshadow Palette',
    shade: '001 Abyss',
    price: 149250,
    originalPrice: 199000,
    discount: '-25%',
    qty: 1,
    selected: false,
    image: '/images/navi-eyeshadow-new.jpeg',
  },
  {
    id: 'timephoria-navi-2',
    brand: 'TIMEPHORIA',
    name: 'Navi Eyeshadow Palette',
    shade: '001 Abyss',
    price: 149250,
    originalPrice: 199000,
    discount: '-25%',
    qty: 1,
    selected: false,
    image: '/images/navi-eyeshadow-new.jpeg',
  },
];

const DEFAULT_BEAUTY_PROFILE: BeautyProfileData = {
  concerns: ['Acne', 'Acne marks / dark spots'],
  sensitivity: 'Not usually sensitive',
  ingredientPreferences: ['Fragrance-free'],
  environment: 'Mostly air-conditioned spaces',
  skinType: 'Combination & Acne-Prone',
  updatedAt: '22 November 2026',
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART);
  const [beautyProfile, setBeautyProfile] = useState<BeautyProfileData>(DEFAULT_BEAUTY_PROFILE);
  const [searchQuery, setSearchQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem('rr_logged_in');
      const savedUser = localStorage.getItem('rr_user');
      const savedCart = localStorage.getItem('rr_cart');
      const savedBeauty = localStorage.getItem('rr_beauty_profile');
      if (savedAuth === 'true') setIsLoggedIn(true);
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedBeauty) setBeautyProfile(JSON.parse(savedBeauty));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('rr_logged_in', String(isLoggedIn));
      localStorage.setItem('rr_user', JSON.stringify(user));
      localStorage.setItem('rr_cart', JSON.stringify(cart));
      localStorage.setItem('rr_beauty_profile', JSON.stringify(beautyProfile));
    } catch {}
  }, [isLoggedIn, user, cart, beautyProfile, hydrated]);

  const login = (email?: string, name?: string) => {
    setIsLoggedIn(true);
    if (email || name) {
      setUser(prev => ({
        ...prev,
        email: email || prev.email,
        name: name || prev.name,
      }));
    }
  };

  const logout = () => setIsLoggedIn(false);

  const addToCart = (item: Omit<CartItem, 'selected'>) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id && c.shade === item.shade);
      if (existing) {
        return prev.map(c =>
          c.id === item.id && c.shade === item.shade
            ? { ...c, qty: c.qty + item.qty, selected: true }
            : c
        );
      }
      return [...prev, { ...item, selected: true }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev =>
      prev.map(c => (c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c))
    );
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(c => c.id !== id));
  };

  const toggleSelect = (id: string) => {
    setCart(prev => prev.map(c => (c.id === id ? { ...c, selected: !c.selected } : c)));
  };

  const toggleSelectAll = (checked: boolean) => {
    setCart(prev => prev.map(c => ({ ...c, selected: checked })));
  };

  const clearSelectedItems = () => {
    setCart(prev => prev.filter(c => !c.selected));
  };

  const updateBeautyProfile = (data: Partial<BeautyProfileData>) => {
    setBeautyProfile(prev => ({
      ...prev,
      ...data,
      updatedAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    }));
  };

  return (
    <StoreContext.Provider
      value={{
        isLoggedIn,
        user,
        login,
        logout,
        cart,
        addToCart,
        updateQty,
        removeItem,
        toggleSelect,
        toggleSelectAll,
        clearSelectedItems,
        beautyProfile,
        updateBeautyProfile,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
