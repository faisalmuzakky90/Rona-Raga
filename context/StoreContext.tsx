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
  logout: () => void;
  deleteAccount: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;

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

  useEffect(() => {
    try {
      const savedAuth = localStorage.getItem(LS_AUTH);
      const savedUser = localStorage.getItem(LS_USER);

      if (savedAuth === 'true' && savedUser) {
        const parsedUser: UserProfile = JSON.parse(savedUser);
        const safeUser: UserProfile = { ...EMPTY_USER, ...parsedUser };
        // Kalau user lama belum punya role, cek dari email
        if (!parsedUser.role) {
          safeUser.role = isAdminEmail(safeUser.email) ? 'admin' : 'user';
        }
        setIsLoggedIn(true);
        setUser(safeUser);
        const id = normalizeId(safeUser.email || safeUser.phone || '');
        setAccountId(id);
      } else {
        setIsLoggedIn(false);
        setUser(EMPTY_USER);
        setCart([]);
        setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
        setLastOrder(null);
        setOrders([]);
        setAddresses([]);
        setSelectedAddressId('');
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (!accountId) {
      setUser(EMPTY_USER);
      setCart([]);
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      setLastOrder(null);
      setOrders([]);
      setAddresses([]);
      setSelectedAddressId('');
      return;
    }

    try {
      const savedProfile = localStorage.getItem(keyProfile(accountId));
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        const safe: UserProfile = { ...EMPTY_USER, ...parsed };
        if (!parsed.role) {
          safe.role = isAdminEmail(safe.email) ? 'admin' : 'user';
        }
        setUser(safe);
      } else {
        const base: UserProfile = {
          ...EMPTY_USER,
          email: accountId,
          role: isAdminEmail(accountId) ? 'admin' : 'user',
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
      const savedOrders = localStorage.getItem(keyOrders(accountId));
      const savedAddresses = localStorage.getItem(keyAddresses(accountId));
      const savedSelectedAddr = localStorage.getItem(keySelectedAddress(accountId));

      setCart(savedCart ? JSON.parse(savedCart) : []);
      if (savedBeauty) {
        const parsed = JSON.parse(savedBeauty);
        setBeautyProfile({ ...DEFAULT_BEAUTY_PROFILE, ...parsed });
      } else {
        setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      }
      setLastOrder(savedOrder ? normalizeOrder(JSON.parse(savedOrder)) : null);
      setOrders(savedOrders ? (JSON.parse(savedOrders) as any[]).map(normalizeOrder) : []);

      const parsedAddresses: Address[] = savedAddresses ? JSON.parse(savedAddresses) : [];
      setAddresses(parsedAddresses);
      if (savedSelectedAddr && parsedAddresses.some(a => a.id === savedSelectedAddr)) {
        setSelectedAddressId(savedSelectedAddr);
      } else if (parsedAddresses.length > 0) {
        setSelectedAddressId(parsedAddresses[0].id);
      } else {
        setSelectedAddressId('');
      }
    } catch {
      setCart([]);
      setBeautyProfile(DEFAULT_BEAUTY_PROFILE);
      setLastOrder(null);
      setOrders([]);
      setAddresses([]);
      setSelectedAddressId('');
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

  const logout = () => {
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
  };

  const addAddress = (addr: Omit<Address, 'id'>): Address => {
    const id = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newAddr: Address = { ...addr, id };
    setAddresses(prev => {
      const next = [...prev, newAddr];
      if (!selectedAddressId) setSelectedAddressId(id);
      return next;
    });
    return newAddr;
  };

  const updateAddress = (id: string, data: Partial<Address>) => {
    setAddresses(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
  };

  const removeAddress = (id: string) => {
    setAddresses(prev => {
      const next = prev.filter(a => a.id !== id);
      if (selectedAddressId === id) {
        setSelectedAddressId(next.length > 0 ? next[0].id : '');
      }
      return next;
    });
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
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

  const restoreItem = (item: CartItem) => {
    setCart(prev => {
      const exists = prev.find(c => c.id === item.id && c.shade === item.shade);
      if (exists) {
        return prev.map(c =>
          c.id === item.id && c.shade === item.shade ? { ...c, qty: c.qty + item.qty } : c
        );
      }
      return [...prev, item];
    });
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
  };

  const isAdmin = isLoggedIn && user.role === 'admin';

  return (
    <StoreContext.Provider
      value={{
        isLoggedIn,
        isAdmin,
        user,
        login,
        logout,
        deleteAccount,
        updateUserProfile,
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