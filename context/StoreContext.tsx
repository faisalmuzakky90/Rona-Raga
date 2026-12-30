'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  id: string;
  cartItemId?: string;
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

export type UserRole = 'user' | 'admin';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  memberSince: string;
  role: UserRole;
}

export interface Address {
  id: string;
  recipientName: string;
  phone: string;
  street: string;
  kelurahan: string;
  kecamatan: string;
  city: string;
  province: string;
  postalCode: string;
  label: 'Home' | 'Office' | 'Other';
  notes?: string;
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

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderStatusHistory {
  status: OrderStatus;
  at: string;
  by?: string;
  note?: string;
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
  address?: Address;

  status: OrderStatus;
  statusHistory: OrderStatusHistory[];
  trackingNumber?: string;
  courier?: string;
  updatedAt?: string;
}

export const SHIPPING_FEE = 18000;

interface StoreContextType {
  isLoggedIn: boolean;
  isAdmin: boolean;
  user: UserProfile;
  login: (
    email?: string,
    name?: string,
    password?: string
  ) => { ok: boolean; error?: string };
  loginWithApi: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>;
  signupWithApi: (payload: {
    email: string;
    password: string;
    name: string;
    username?: string;
    phone?: string;
  }) => Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }>;
  logout: () => void;
  deleteAccount: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  refreshOrders: () => Promise<void>;

  addresses: Address[];
  selectedAddressId: string;
  addAddress: (addr: Omit<Address, 'id'>) => Address;
  updateAddress: (id: string, data: Partial<Address>) => void;
  removeAddress: (id: string) => void;
  selectAddress: (id: string) => void;

  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'selected'>) => void;
  updateQty: (id: string, delta: number, shade?: string) => void;
  removeItem: (id: string, shade?: string) => void;
  restoreItem: (item: CartItem) => void;
  toggleSelect: (id: string, shade?: string) => void;
  toggleSelectAll: (checked: boolean) => void;
  clearSelectedItems: () => void;
  selectedItems: CartItem[];
  subtotal: number;
  shipping: number;
  paymentFee: number;
  total: number;
  placeOrder: (paymentMethod?: string, address?: Address) => Order | null;
  placeOrderWithApi: (
    paymentMethod: string,
    address?: Address
  ) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  lastOrder: Order | null;
  orders: Order[];

  updateOrderStatus: (
    orderNumber: string,
    patch: Partial<Pick<Order, 'status' | 'trackingNumber' | 'courier'>>,
    meta?: { by?: string; note?: string }
  ) => void;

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
  role: 'user',
};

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

const LS_AUTH = 'rr_logged_in';
const LS_USER = 'rr_user';

const keyBeauty = (id: string) => `rr_beauty_profile_${id}`;
const keyCart = (id: string) => `rr_cart_${id}`;
const keyOrder = (id: string) => `rr_last_order_${id}`;
const keyOrders = (id: string) => `rr_orders_${id}`;
const keyProfile = (id: string) => `rr_profile_${id}`;
const keyAddresses = (id: string) => `rr_addresses_${id}`;
const keySelectedAddress = (id: string) => `rr_selected_address_${id}`;

const normalizeId = (s: string) => s.trim().toLowerCase();

const ADMIN_EMAIL_DOMAIN = '@ronaraga.com';
const ADMIN_PASSWORD_DEMO = 'Admin123!';

const isAdminEmail = (email: string) => email.trim().toLowerCase().endsWith(ADMIN_EMAIL_DOMAIN);

const isSameItem = (c: CartItem, id: string, shade?: string) =>
  c.id === id && (shade === undefined || c.shade === shade);

const normalizeOrder = (raw: any): Order => {
  const status: OrderStatus = raw?.status ?? 'pending_payment';
  const history: OrderStatusHistory[] =
    Array.isArray(raw?.statusHistory) && raw.statusHistory.length > 0
      ? raw.statusHistory
      : [{ status, at: new Date().toISOString(), by: 'system' }];
  return {
    orderNumber: raw.orderNumber,
    placedAt: raw.placedAt,
    paymentMethod: raw.paymentMethod,
    items: raw.items ?? [],
    subtotal: raw.subtotal ?? 0,
    shipping: raw.shipping ?? 0,
    paymentFee: raw.paymentFee ?? 0,
    total: raw.total ?? 0,
    address: raw.address,
    status,
    statusHistory: history,
    trackingNumber: raw.trackingNumber,
    courier: raw.courier,
    updatedAt: raw.updatedAt ?? history[history.length - 1]?.at,
  };
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile>(EMPTY_USER);
  const [accountId, setAccountId] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [beautyProfile, setBeautyProfile] = useState<BeautyProfileData>(DEFAULT_BEAUTY_PROFILE);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const mapApiCartItems = (items: any[]): CartItem[] =>
    items.map(item => ({
      id: item.product_id,
      cartItemId: item.id,
      brand: item.product?.brand ?? '',
      name: item.product?.name ?? '',
      shade: item.shade || undefined,
      price: item.product?.price ?? 0,
      originalPrice: item.product?.original_price ?? undefined,
      discount: item.product?.discount ?? undefined,
      qty: item.qty,
      selected: Boolean(item.selected),
      image: item.product?.image ?? '/images/product-img.png',
    }));

  const loadAddressesAndOrders = async () => {
    try {
      const [addrRes, ordRes, cartRes, skinRes, histRes] = await Promise.all([
        fetch('/api/addresses', { credentials: 'same-origin' }),
        fetch('/api/orders', { credentials: 'same-origin' }),
        fetch('/api/cart', { credentials: 'same-origin' }),
        fetch('/api/skin-profile', { credentials: 'same-origin' }),
        fetch('/api/quiz/history', { credentials: 'same-origin' }),
      ]);
      if (addrRes.ok) {
        const addrJson = await addrRes.json();
        if (addrJson?.success && addrJson.data) {
          const list: Address[] = addrJson.data.addresses ?? [];
          setAddresses(list);
          setSelectedAddressId(addrJson.data.selectedAddressId || list[0]?.id || '');
        }
      }
      if (ordRes.ok) {
        const ordJson = await ordRes.json();
        if (ordJson?.success && ordJson.data) {
          const list: Order[] = (ordJson.data.orders ?? []).map(normalizeOrder);
          setOrders(list);
          setLastOrder(list[0] ?? null);
        }
      }
      if (cartRes.ok) {
        const cartJson = await cartRes.json();
        if (cartJson?.success && cartJson.data?.items) {
          setCart(mapApiCartItems(cartJson.data.items));
        }
      }
      if (skinRes.ok) {
        const skinJson = await skinRes.json();
        const histJson = histRes.ok ? await histRes.json() : null;
        const history: any[] = Array.isArray(histJson?.data) ? histJson.data : [];
        const latestSkin = history.find(
          h => h.quizType === 'skin-type' || h.quizType === 'shades-and-skin-type'
        );
        const latestShade = history.find(
          h => h.quizType === 'shades' || h.quizType === 'shades-and-skin-type'
        );

        const sp = skinJson?.data;
        if (sp || latestSkin || latestShade) {
          const updatedAt = sp?.updatedAt
            ? new Date(sp.updatedAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : '';
          setBeautyProfile(prev => ({
            ...prev,
            concerns: sp?.concerns ?? prev.concerns,
            sensitivity: sp?.sensitivity ?? prev.sensitivity,
            ingredientPreferences: sp?.ingredientPreferences ?? prev.ingredientPreferences,
            environment: sp?.environment ?? prev.environment,
            skinType: sp?.skinType ?? prev.skinType,
            updatedAt: updatedAt || prev.updatedAt,
            hasCompletedSkinTypeQuiz: Boolean(sp?.hasCompletedSkinTypeQuiz || latestSkin),
            hasCompletedShadeQuiz: Boolean(sp?.hasCompletedShadeQuiz || latestShade),
            skinTypeResult:
              sp?.hasCompletedSkinTypeQuiz || latestSkin
                ? {
                    concerns: sp?.concerns ?? [],
                    sensitivity: sp?.sensitivity ?? '',
                    environment: sp?.environment ?? '',
                    skinType: sp?.skinType ?? latestSkin?.skinType ?? '',
                    feeling: sp?.feeling ?? undefined,
                    updatedAt: updatedAt || prev.updatedAt,
                    analysis: latestSkin?.analysis ?? prev.skinTypeResult?.analysis,
                    recommendations:
                      latestSkin?.recommendations ?? prev.skinTypeResult?.recommendations,
                    tips: latestSkin?.tips ?? prev.skinTypeResult?.tips,
                  }
                : prev.skinTypeResult,
            shadeResult:
              sp?.hasCompletedShadeQuiz || latestShade
                ? {
                    tone: sp?.tone ?? prev.shadeResult?.tone ?? '',
                    undertone: sp?.undertone ?? prev.shadeResult?.undertone ?? '',
                    updatedAt: updatedAt || prev.updatedAt,
                    analysis: latestShade?.analysis ?? prev.shadeResult?.analysis,
                    recommendations:
                      latestShade?.recommendations ?? prev.shadeResult?.recommendations,
                    tips: latestShade?.tips ?? prev.shadeResult?.tips,
                  }
                : prev.shadeResult,
          }));
        }
      }
    } catch {}
  };

  const refreshOrders = async () => {
    try {
      const ordRes = await fetch('/api/orders', { credentials: 'same-origin' });
      if (!ordRes.ok) return;
      const ordJson = await ordRes.json();
      if (ordJson?.success && ordJson.data) {
        const list: Order[] = (ordJson.data.orders ?? []).map(normalizeOrder);
        setOrders(list);
        setLastOrder(list[0] ?? null);
      }
    } catch {}
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/profile', { credentials: 'same-origin' });
        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          if (json?.success && json.data?.user) {
            const apiUser: UserProfile = { ...EMPTY_USER, ...json.data.user };
            setIsLoggedIn(true);
            setUser(apiUser);
            setAccountId(normalizeId(apiUser.email || apiUser.phone || ''));
            await loadAddressesAndOrders();
            setHydrated(true);
            return;
          }
        }
      } catch {}

      if (!active) return;
      setIsLoggedIn(false);
      setUser(EMPTY_USER);
      setAccountId('');
      setCart([]);
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      setLastOrder(null);
      setOrders([]);
      setAddresses([]);
      setSelectedAddressId('');
      setHydrated(true);
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !accountId) return;
    try {
      const savedBeauty = localStorage.getItem(keyBeauty(accountId));
      if (savedBeauty) {
        const parsed = JSON.parse(savedBeauty);
        setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, ...parsed });
      } else {
        setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      }
    } catch {
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
    }
  }, [accountId, hydrated]);

  useEffect(() => {
    if (!hydrated || !accountId) return;
    try {
      localStorage.setItem(keyBeauty(accountId), JSON.stringify(beautyProfile));
      localStorage.setItem(keyCart(accountId), JSON.stringify(cart));
      localStorage.setItem(keyProfile(accountId), JSON.stringify(user));
      localStorage.setItem(keyOrders(accountId), JSON.stringify(orders));
      localStorage.setItem(keyAddresses(accountId), JSON.stringify(addresses));
      if (selectedAddressId) {
        localStorage.setItem(keySelectedAddress(accountId), selectedAddressId);
      } else {
        localStorage.removeItem(keySelectedAddress(accountId));
      }
      if (lastOrder) {
        localStorage.setItem(keyOrder(accountId), JSON.stringify(lastOrder));
      } else {
        localStorage.removeItem(keyOrder(accountId));
      }
    } catch {}
  }, [accountId, user, beautyProfile, cart, lastOrder, orders, addresses, selectedAddressId, hydrated]);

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

  /**
   * Login — support admin via domain @ronaraga.com.
   * Admin password demo: Admin123! (hardcoded, nanti ganti backend).
   * User biasa: password tidak divalidasi di sini (validasi format di halaman login).
   */
  const login = (
    email?: string,
    name?: string,
    password?: string
  ): { ok: boolean; error?: string } => {
    const rawId = (email || '').trim();
    if (!rawId) return { ok: false, error: 'Email or phone is required.' };
    const id = normalizeId(rawId);

    const admin = isAdminEmail(rawId);
    if (admin) {
      if (password !== ADMIN_PASSWORD_DEMO) {
        return { ok: false, error: 'Incorrect admin password.' };
      }
    }

    setIsLoggedIn(true);
    setAccountId(id);
    setUser({
      ...EMPTY_USER,
      email: rawId,
      name: name || (admin ? 'Admin Rona Raga' : ''),
      role: admin ? 'admin' : 'user',
    });
    return { ok: true };
  };

  const loginWithApi = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string; user?: UserProfile }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        return { ok: false, error: json?.message || 'Sign in failed.' };
      }
      const apiUser: UserProfile = { ...EMPTY_USER, ...json.data.user };
      setIsLoggedIn(true);
      setUser(apiUser);
      setAccountId(normalizeId(apiUser.email || apiUser.phone || ''));
      await loadAddressesAndOrders();
      return { ok: true, user: apiUser };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  };

  const signupWithApi = async (payload: {
    email: string;
    password: string;
    name: string;
    username?: string;
    phone?: string;
  }): Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }> => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        return { ok: false, error: json?.message || 'Failed to create account.' };
      }
      const needsEmailConfirmation = Boolean(json.data?.needsEmailConfirmation);
      if (!needsEmailConfirmation && json.data?.user) {
        const apiUser: UserProfile = { ...EMPTY_USER, ...json.data.user };
        setIsLoggedIn(true);
        setUser(apiUser);
        setAccountId(normalizeId(apiUser.email || apiUser.phone || ''));
        await loadAddressesAndOrders();
      }
      return { ok: true, needsEmailConfirmation };
    } catch {
      return { ok: false, error: 'Network error while creating account.' };
    }
  };

  const logout = () => {
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    setIsLoggedIn(false);
    setAccountId('');
    setUser(EMPTY_USER);
    setCart([]);
    setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
    setLastOrder(null);
    setOrders([]);
    setAddresses([]);
    setSelectedAddressId('');
  };

  const deleteAccount = () => {
    void fetch('/api/account', { method: 'DELETE', credentials: 'same-origin' }).catch(() => {});
    try {
      if (accountId) {
        localStorage.removeItem(keyProfile(accountId));
        localStorage.removeItem(keyBeauty(accountId));
        localStorage.removeItem(keyCart(accountId));
        localStorage.removeItem(keyOrder(accountId));
        localStorage.removeItem(keyOrders(accountId));
        localStorage.removeItem(keyAddresses(accountId));
        localStorage.removeItem(keySelectedAddress(accountId));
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
    setOrders([]);
    setAddresses([]);
    setSelectedAddressId('');
  };

  const updateUserProfile = (data: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...data }));
    void fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    }).catch(() => {});
  };

  const addAddress = (addr: Omit<Address, 'id'>): Address => {
    const tempId = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newAddr: Address = { ...addr, id: tempId };
    setAddresses(prev => {
      const next = [...prev, newAddr];
      if (!selectedAddressId) setSelectedAddressId(tempId);
      return next;
    });
    void (async () => {
      try {
        const res = await fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(addr),
        });
        const json = await res.json();
        if (res.ok && json?.success && json.data?.address) {
          const saved: Address & { isSelected?: boolean } = json.data.address;
          setAddresses(prev => prev.map(a => (a.id === tempId ? saved : a)));
          if (saved.isSelected) setSelectedAddressId(saved.id);
        }
      } catch {}
    })();
    return newAddr;
  };

  const updateAddress = (id: string, data: Partial<Address>) => {
    setAddresses(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
    void fetch(`/api/addresses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    }).catch(() => {});
  };

  const removeAddress = (id: string) => {
    setAddresses(prev => {
      const next = prev.filter(a => a.id !== id);
      if (selectedAddressId === id) {
        setSelectedAddressId(next.length > 0 ? next[0].id : '');
      }
      return next;
    });
    void fetch(`/api/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    }).catch(() => {});
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
    void fetch(`/api/addresses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ isSelected: true }),
    }).catch(() => {});
  };

  const syncCartFromResponse = (json: any) => {
    if (json?.success && Array.isArray(json.data?.items)) {
      setCart(mapApiCartItems(json.data.items));
    }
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
    if (isLoggedIn) {
      void (async () => {
        try {
          const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              productId: item.id,
              shade: item.shade ?? '',
              qty: item.qty,
              selected: true,
            }),
          });
          if (res.ok) syncCartFromResponse(await res.json());
        } catch {}
      })();
    }
  };

  const updateQty = (id: string, delta: number, shade?: string) => {
    const target = cart.find(c => isSameItem(c, id, shade));
    const nextQty = target ? Math.max(1, target.qty + delta) : 1;
    setCart(prev =>
      prev.map(c => (isSameItem(c, id, shade) ? { ...c, qty: Math.max(1, c.qty + delta) } : c))
    );
    if (isLoggedIn && target?.cartItemId) {
      void (async () => {
        try {
          const res = await fetch(`/api/cart/items/${encodeURIComponent(target.cartItemId!)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ qty: nextQty }),
          });
          if (res.ok) syncCartFromResponse(await res.json());
        } catch {}
      })();
    }
  };

  const removeItem = (id: string, shade?: string) => {
    const target = cart.find(c => isSameItem(c, id, shade));
    setCart(prev => prev.filter(c => !isSameItem(c, id, shade)));
    if (isLoggedIn && target?.cartItemId) {
      void (async () => {
        try {
          const res = await fetch(`/api/cart/items/${encodeURIComponent(target.cartItemId!)}`, {
            method: 'DELETE',
            credentials: 'same-origin',
          });
          if (res.ok) syncCartFromResponse(await res.json());
        } catch {}
      })();
    }
  };

  const restoreItem = (item: CartItem) => {
    addToCart(item);
  };

  const toggleSelect = (id: string, shade?: string) => {
    const target = cart.find(c => isSameItem(c, id, shade));
    const nextSelected = target ? !target.selected : true;
    setCart(prev => prev.map(c => (isSameItem(c, id, shade) ? { ...c, selected: !c.selected } : c)));
    if (isLoggedIn && target?.cartItemId) {
      void fetch(`/api/cart/items/${encodeURIComponent(target.cartItemId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ selected: nextSelected }),
      }).catch(() => {});
    }
  };

  const toggleSelectAll = (checked: boolean) => {
    const toUpdate = cart.filter(c => c.selected !== checked && c.cartItemId);
    setCart(prev => prev.map(c => ({ ...c, selected: checked })));
    if (isLoggedIn) {
      toUpdate.forEach(c => {
        void fetch(`/api/cart/items/${encodeURIComponent(c.cartItemId!)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ selected: checked }),
        }).catch(() => {});
      });
    }
  };

  const clearSelectedItems = () => {
    const toDelete = cart.filter(c => c.selected && c.cartItemId);
    setCart(prev => prev.filter(c => !c.selected));
    if (isLoggedIn) {
      toDelete.forEach(c => {
        void fetch(`/api/cart/items/${encodeURIComponent(c.cartItemId!)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
        }).catch(() => {});
      });
    }
  };

  const selectedItems = cart.filter(c => c.selected);
  const subtotal = selectedItems.reduce((sum, c) => sum + c.price * c.qty, 0);
  const shipping = selectedItems.length > 0 ? SHIPPING_FEE : 0;
  const paymentFee = 0;
  const total = subtotal + shipping + paymentFee;

  const placeOrderWithApi = async (
    paymentMethod: string = 'GoPay',
    address?: Address
  ): Promise<{ ok: boolean; order?: Order; error?: string }> => {
    if (selectedItems.length === 0) {
      return { ok: false, error: 'Tidak ada item yang dipilih untuk checkout.' };
    }
    if (!address) {
      return { ok: false, error: 'Alamat pengiriman wajib dipilih.' };
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ paymentMethod, address, shipping, paymentFee }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success || !json.data) {
        return { ok: false, error: json?.message || 'Gagal memproses checkout.' };
      }
      const order = normalizeOrder(json.data);
      setLastOrder(order);
      setOrders(prev => [order, ...prev]);
      setCart(prev => prev.filter(c => !c.selected));
      return { ok: true, order };
    } catch {
      return { ok: false, error: 'Terjadi kesalahan jaringan saat checkout.' };
    }
  };

  const placeOrder = (paymentMethod: string = 'GoPay', address?: Address): Order | null => {
    if (selectedItems.length === 0) return null;

    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(Math.random() * 900) + 100);
    const nowIso = now.toISOString();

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
      address,
      status: 'pending_payment',
      statusHistory: [{ status: 'pending_payment', at: nowIso, by: 'system' }],
      updatedAt: nowIso,
    };

    setLastOrder(order);
    setOrders(prev => [order, ...prev]);
    setCart(prev => prev.filter(c => !c.selected));
    return order;
  };

  const updateOrderStatus = (
    orderNumber: string,
    patch: Partial<Pick<Order, 'status' | 'trackingNumber' | 'courier'>>,
    meta?: { by?: string; note?: string }
  ) => {
    const nowIso = new Date().toISOString();
    setOrders(prev =>
      prev.map(o => {
        if (o.orderNumber !== orderNumber) return o;
        const nextStatus = patch.status ?? o.status;
        const history = [...(o.statusHistory ?? [])];
        if (patch.status && patch.status !== o.status) {
          history.push({
            status: patch.status,
            at: nowIso,
            by: meta?.by ?? 'system',
            note: meta?.note,
          });
        }
        return {
          ...o,
          ...patch,
          status: nextStatus,
          statusHistory: history,
          updatedAt: nowIso,
        };
      })
    );
    setLastOrder(prev => {
      if (!prev || prev.orderNumber !== orderNumber) return prev;
      return {
        ...prev,
        ...patch,
        updatedAt: nowIso,
      };
    });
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
    if (isLoggedIn) {
      void fetch('/api/skin-profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(data),
      }).catch(() => {});
    }
  };

  const isAdmin = isLoggedIn && user.role === 'admin';

  return (
    <StoreContext.Provider
      value={{
        isLoggedIn,
        isAdmin,
        user,
        login,
        loginWithApi,
        signupWithApi,
        logout,
        deleteAccount,
        updateUserProfile,
        refreshOrders,
        addresses,
        selectedAddressId,
        addAddress,
        updateAddress,
        removeAddress,
        selectAddress,
        cart,
        addToCart,
        updateQty,
        removeItem,
        restoreItem,
        toggleSelect,
        toggleSelectAll,
        clearSelectedItems,
        selectedItems,
        subtotal,
        shipping,
        paymentFee,
        total,
        placeOrder,
        placeOrderWithApi,
        lastOrder,
        orders,
        updateOrderStatus,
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