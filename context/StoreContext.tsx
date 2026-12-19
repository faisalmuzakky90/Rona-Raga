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

/* Hasil quiz skin type — disimpan setelah user menyelesaikan quiz skin type */
export interface QuizRecommendation {
  name: string;
  brand: string;
  reason: string;
  priceRange: string;
  keyIngredient: string;
}

export interface SkinTypeResult {
  concerns: string[];
  sensitivity: string;
  environment: string;
  skinType: string;
  updatedAt: string;
  analysis?: string;          
  recommendations?: QuizRecommendation[]; 
  tips?: string[];   
}       

export interface ShadeResult {
  tone: string;
  undertone: string;
  updatedAt: string;
  analysis?: string;          
  recommendations?: QuizRecommendation[];
  tips?: string[];          
}

export interface BeautyProfileData {
  /* Field lama — dipertahankan untuk kompatibilitas dengan halaman lain */
  concerns: string[];
  sensitivity: string;
  ingredientPreferences: string[];
  environment: string;
  skinType?: string;
  updatedAt: string;

  /* Field baru */
  hasCompletedSkinTypeQuiz: boolean;
  hasCompletedShadeQuiz: boolean;
  skinTypeResult?: SkinTypeResult;
  shadeResult?: ShadeResult;
}

/* Pesanan yang sudah dibuat (dipakai halaman konfirmasi) */
export interface Order {
  orderNumber: string;
  placedAt: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  paymentFee: number;
  total: number;
}

/* Ongkir tetap (demo). Ubah di sini kalau mau ganti. */
export const SHIPPING_FEE = 18000;

interface StoreContextType {
  isLoggedIn: boolean;
  user: UserProfile;
  login: (email?: string, name?: string) => void;
  logout: () => void;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'selected'>) => void;
  updateQty: (id: string, delta: number, shade?: string) => void;
  removeItem: (id: string, shade?: string) => void;
  toggleSelect: (id: string, shade?: string) => void;
  toggleSelectAll: (checked: boolean) => void;
  clearSelectedItems: () => void;
  selectedItems: CartItem[];
  subtotal: number;
  shipping: number;
  paymentFee: number;
  total: number;
  placeOrder: (paymentMethod?: string) => Order | null;
  lastOrder: Order | null;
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

/* User baru: belum pernah quiz sama sekali */
const DEFAULT_BEAUTY_PROFILE: BeautyProfileData = {
  concerns: [],
  sensitivity: '',
  ingredientPreferences: [],
  environment: '',
  skinType: undefined,
  updatedAt: '',
  hasCompletedSkinTypeQuiz: false,
  hasCompletedShadeQuiz: false,
  skinTypeResult: undefined,
  shadeResult: undefined,
};

const isSameItem = (c: CartItem, id: string, shade?: string) =>
  c.id === id && (shade === undefined || c.shade === shade);

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART);
  const [beautyProfile, setBeautyProfile] = useState<BeautyProfileData>(DEFAULT_BEAUTY_PROFILE);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem('rr_logged_in');
      const savedUser = localStorage.getItem('rr_user');
      const savedCart = localStorage.getItem('rr_cart');
      const savedBeauty = localStorage.getItem('rr_beauty_profile');
      const savedOrder = localStorage.getItem('rr_last_order');
      if (savedAuth === 'true') setIsLoggedIn(true);
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedBeauty) {
        /* Merge dengan default agar field baru selalu ada untuk data lama */
        const parsed = JSON.parse(savedBeauty);
        setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, ...parsed });
      }
      if (savedOrder) setLastOrder(JSON.parse(savedOrder));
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
      if (lastOrder) {
        localStorage.setItem('rr_last_order', JSON.stringify(lastOrder));
      } else {
        localStorage.removeItem('rr_last_order');
      }
    } catch {}
  }, [isLoggedIn, user, cart, beautyProfile, lastOrder, hydrated]);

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

  const updateQty = (id: string, delta: number, shade?: string) => {
    setCart(prev =>
      prev.map(c => (isSameItem(c, id, shade) ? { ...c, qty: Math.max(1, c.qty + delta) } : c))
    );
  };

  const removeItem = (id: string, shade?: string) => {
    setCart(prev => prev.filter(c => !isSameItem(c, id, shade)));
  };

  const toggleSelect = (id: string, shade?: string) => {
    setCart(prev => prev.map(c => (isSameItem(c, id, shade) ? { ...c, selected: !c.selected } : c)));
  };

  const toggleSelectAll = (checked: boolean) => {
    setCart(prev => prev.map(c => ({ ...c, selected: checked })));
  };

  const clearSelectedItems = () => {
    setCart(prev => prev.filter(c => !c.selected));
  };

  const selectedItems = cart.filter(c => c.selected);
  const subtotal = selectedItems.reduce((sum, c) => sum + c.price * c.qty, 0);
  const shipping = selectedItems.length > 0 ? SHIPPING_FEE : 0;
  const paymentFee = 0;
  const total = subtotal + shipping + paymentFee;

  const placeOrder = (paymentMethod: string = 'GoPay'): Order | null => {
    if (selectedItems.length === 0) return null;

    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(Math.random() * 900) + 100);

    const order: Order = {
      orderNumber: `RR-${yy}${mm}${dd}-${rand}`,
      placedAt: now.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      paymentMethod,
      items: selectedItems,
      subtotal,
      shipping,
      paymentFee,
      total,
    };

    setLastOrder(order);
    setCart(prev => prev.filter(c => !c.selected));
    return order;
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
        selectedItems,
        subtotal,
        shipping,
        paymentFee,
        total,
        placeOrder,
        lastOrder,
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