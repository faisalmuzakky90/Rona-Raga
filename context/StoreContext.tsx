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
  feeling?: string;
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
  concerns: string[];
  sensitivity: string;
  ingredientPreferences: string[];
  environment: string;
  skinType?: string;
  updatedAt: string;

  hasCompletedSkinTypeQuiz: boolean;
  hasCompletedShadeQuiz: boolean;
  skinTypeResult?: SkinTypeResult;
  shadeResult?: ShadeResult;
}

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

export const SHIPPING_FEE = 18000;

interface StoreContextType {
  isLoggedIn: boolean;
  user: UserProfile;
  login: (email?: string, name?: string) => void;
  logout: () => void;
  deleteAccount: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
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

const EMPTY_USER: UserProfile = {
  name: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  memberSince: '',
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

/* ===== Key localStorage global (sesi login) ===== */
const LS_AUTH = 'rr_logged_in';
const LS_USER = 'rr_user';

/* ===== Key localStorage per akun ===== */
const keyBeauty = (id: string) => `rr_beauty_profile_${id}`;
const keyCart = (id: string) => `rr_cart_${id}`;
const keyOrder = (id: string) => `rr_last_order_${id}`;
const keyProfile = (id: string) => `rr_profile_${id}`;

const normalizeId = (s: string) => s.trim().toLowerCase();

const isSameItem = (c: CartItem, id: string, shade?: string) =>
  c.id === id && (shade === undefined || c.shade === shade);

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(EMPTY_USER);
  const [accountId, setAccountId] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [beautyProfile, setBeautyProfile] = useState<BeautyProfileData>(DEFAULT_BEAUTY_PROFILE);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  /* ===== Load sesi login global saat mount ===== */
  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem(LS_AUTH);
      const savedUser = localStorage.getItem(LS_USER);

      if (savedAuth === 'true' && savedUser) {
        const parsedUser: UserProfile = JSON.parse(savedUser);
        setIsLoggedIn(true);
        setUser({ ...EMPTY_USER, ...parsedUser });
        const id = normalizeId(parsedUser.email || parsedUser.phone || '');
        setAccountId(id);
      } else {
        setIsLoggedIn(false);
        setUser(EMPTY_USER);
        setCart([]);
        setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
        setLastOrder(null);
      }
    } catch {}
    setHydrated(true);
  }, []);

  /* ===== Load data per akun ketika accountId berubah ===== */
  useEffect(() => {
    if (!hydrated) return;

    if (!accountId) {
      setUser(EMPTY_USER);
      setCart([]);
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      setLastOrder(null);
      return;
    }

    try {
      const savedProfile = localStorage.getItem(keyProfile(accountId));
      if (savedProfile) {
        setUser({ ...EMPTY_USER, ...JSON.parse(savedProfile) });
      } else {
        const base: UserProfile = {
          ...EMPTY_USER,
          email: accountId,
          memberSince: new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
        };
        setUser(base);
        localStorage.setItem(keyProfile(accountId), JSON.stringify(base));
      }

      const savedBeauty = localStorage.getItem(keyBeauty(accountId));
      const savedCart = localStorage.getItem(keyCart(accountId));
      const savedOrder = localStorage.getItem(keyOrder(accountId));

      setCart(savedCart ? JSON.parse(savedCart) : []);
      if (savedBeauty) {
        const parsed = JSON.parse(savedBeauty);
        setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, ...parsed });
      } else {
        setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      }
      setLastOrder(savedOrder ? JSON.parse(savedOrder) : null);
    } catch {
      setCart([]);
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      setLastOrder(null);
    }
  }, [accountId, hydrated]);

  /* ===== Simpan data per akun saat berubah ===== */
  useEffect(() => {
    if (!hydrated || !accountId) return;
    try {
      localStorage.setItem(keyBeauty(accountId), JSON.stringify(beautyProfile));
      localStorage.setItem(keyCart(accountId), JSON.stringify(cart));
      localStorage.setItem(keyProfile(accountId), JSON.stringify(user));
      if (lastOrder) {
        localStorage.setItem(keyOrder(accountId), JSON.stringify(lastOrder));
      } else {
        localStorage.removeItem(keyOrder(accountId));
      }
    } catch {}
  }, [accountId, user, beautyProfile, cart, lastOrder, hydrated]);

  /* ===== Simpan sesi login global ===== */
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_AUTH, String(isLoggedIn));
      if (isLoggedIn) {
        localStorage.setItem(LS_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(LS_USER);
      }
    } catch {}
  }, [isLoggedIn, user, hydrated]);

  const login = (email?: string, name?: string) => {
    const rawId = (email || '').trim();
    const id = normalizeId(rawId);

    setIsLoggedIn(true);
    setAccountId(id);
    setUser({
      ...EMPTY_USER,
      email: rawId,
      name: name || '',
    });
  };

  const logout = () => {
    setIsLoggedIn(false);
    setAccountId('');
    setUser(EMPTY_USER);
    setCart([]);
    setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
    setLastOrder(null);
  };

  /* ===== Hapus akun: hapus semua data localStorage akun aktif + logout ===== */
  const deleteAccount = () => {
    try {
      if (accountId) {
        localStorage.removeItem(keyProfile(accountId));
        localStorage.removeItem(keyBeauty(accountId));
        localStorage.removeItem(keyCart(accountId));
        localStorage.removeItem(keyOrder(accountId));
      }
      localStorage.removeItem(LS_AUTH);
      localStorage.removeItem(LS_USER);
    } catch {}
    setIsLoggedIn(false);
    setAccountId('');
    setUser(EMPTY_USER);
    setCart([]);
    setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
    setLastOrder(null);
  };

  const updateUserProfile = (data: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...data }));
  };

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
        deleteAccount,
        updateUserProfile,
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