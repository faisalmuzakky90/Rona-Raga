'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore, CartItem, Address } from '@/context/StoreContext';
import { formatRupiah } from '@/lib/products';
import { Spinner, useStoredLogin } from '@/app/_components/StoreUX';
import { PROVINCES, isValidPostalCode } from '@/lib/address';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

type CheckoutStep = 'delivery' | 'payment' | 'awaiting' | 'success';

const PAYMENT_METHODS = [
  { id: 'bca', name: 'BCA Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bca.png' },
  { id: 'bri', name: 'BRI Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bri.png' },
  { id: 'bni', name: 'BNI Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bni.png' },
  { id: 'mandiri', name: 'Mandiri Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-mandiri.png' },
  { id: 'gopay', name: 'GoPay', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-gopay.png' },
  { id: 'ovo', name: 'OVO', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-ovo.png' },
  { id: 'spay', name: 'ShopeePay', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-spay.png' },
];

const SHIPPING_FEE = 18000;
const TZ = 'Asia/Jakarta';

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
const formatTime = (d: Date) =>
  d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });

const formatDateRange = (a: Date, b: Date) => {
  const monthYear = (d: Date) =>
    d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: TZ });
  if (monthYear(a) === monthYear(b)) {
    const da = a.toLocaleDateString('en-GB', { day: 'numeric', timeZone: TZ });
    const db = b.toLocaleDateString('en-GB', { day: 'numeric', timeZone: TZ });
    return `${da}–${db} ${monthYear(b)}`;
  }
  return `${formatDate(a)} – ${formatDate(b)}`;
};

interface PlacedOrder {
  orderNumber: string;
  placedDate: string;
  arrival: string;
  deadline: string;
  items: CartItem[];
  subtotal: number;
  totalQty: number;
  shipping: number;
  total: number;
  address?: Address;
}

const emptyAddrForm = {
  recipientName: '',
  phone: '',
  street: '',
  kelurahan: '',
  kecamatan: '',
  city: '',
  province: '',
  postalCode: '',
  label: 'Home' as 'Home' | 'Office' | 'Other',
  notes: '',
};

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    user,
    clearSelectedItems,
    removeItem,
    isLoggedIn,
    addresses,
    selectedAddressId,
    addAddress,
    selectAddress,
    placeOrderWithApi,
  } = useStore();
  const storedLogin = useStoredLogin();
  const [step, setStep] = useState<CheckoutStep>('delivery');
  const [selectedPaymentId, setSelectedPaymentId] = useState('bca');
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const selectedPayment = PAYMENT_METHODS.find(p => p.id === selectedPaymentId) || PAYMENT_METHODS[0];

  const authChecked = storedLogin !== null;
  const authed = isLoggedIn || storedLogin === true;

  useEffect(() => {
    if (authChecked && !authed) {
      router.replace('/login?redirect=%2Fcheckout');
    }
  }, [authChecked, authed, router]);

  const selectedItems = cart.filter(c => c.selected);
  const orderItems = selectedItems.length > 0 ? selectedItems : cart;

  const liveSubtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const liveQty = orderItems.reduce((sum, i) => sum + i.qty, 0);
  const liveShipping = orderItems.length > 0 ? SHIPPING_FEE : 0;
  const liveTotal = liveSubtotal + liveShipping;

  const lockedOrder = step === 'awaiting' || step === 'success' ? placedOrder : null;
  const locked = lockedOrder !== null;
  const displayItems = lockedOrder ? lockedOrder.items : orderItems;
  const subtotal = lockedOrder ? lockedOrder.subtotal : liveSubtotal;
  const totalQty = lockedOrder ? lockedOrder.totalQty : liveQty;
  const shipping = lockedOrder ? lockedOrder.shipping : liveShipping;
  const total = lockedOrder ? lockedOrder.total : liveTotal;

  const isEmpty = !locked && orderItems.length === 0;

  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const estArrival = lockedOrder
    ? lockedOrder.arrival
    : today
      ? formatDateRange(addDays(today, 3), addDays(today, 5))
      : '';

  /* ===== Alamat ===== */
  const selectedAddress = addresses.find(a => a.id === selectedAddressId) || addresses[0] || null;
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({ ...emptyAddrForm });
  const [addrErrors, setAddrErrors] = useState<Record<string, string>>({});
  const addrFormRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (addresses.length === 0) {
      setShowAddressForm(true);
      setAddrForm(f => ({
        ...f,
        recipientName: f.recipientName || user.name || '',
        phone: f.phone || user.phone || '',
      }));
    }
  }, [addresses.length, user.name, user.phone]);

  const validateAddress = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!addrForm.recipientName.trim()) e.recipientName = 'Recipient name is required.';
    if (!addrForm.phone.trim()) e.phone = 'Phone number is required.';
    else if (!isValidPhone(addrForm.phone)) e.phone = 'Please enter a valid phone number (e.g. +62 812 3456 7890).';
    if (!addrForm.street.trim()) e.street = 'Street address is required.';
    if (!addrForm.kelurahan.trim()) e.kelurahan = 'Kelurahan / Desa is required.';
    if (!addrForm.kecamatan.trim()) e.kecamatan = 'Kecamatan is required.';
    if (!addrForm.city.trim()) e.city = 'City / Regency is required.';
    if (!addrForm.province.trim()) e.province = 'Province is required.';
    if (!isValidPostalCode(addrForm.postalCode)) e.postalCode = 'Postal code must be 5 digits.';
    return e;
  };

  const handleSaveAddress = () => {
    const e = validateAddress();
    setAddrErrors(e);
    if (Object.keys(e).length > 0) return;

    const newAddr = addAddress({
      ...addrForm,
      phone: normalizePhoneForSave(addrForm.phone),
    });
    selectAddress(newAddr.id);
    setShowAddressForm(false);
    setAddrErrors({});
  };

  const handleContinueToPayment = () => {
    if (!selectedAddress) {
      setShowAddressForm(true);
      window.setTimeout(() => {
        addrFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
      return;
    }
    setStep('payment');
  };

  /**
   * Place order: simpan ke StoreContext (rr_orders_<akun>) dengan status 'pending_payment'.
   * Status tidak langsung 'paid' — admin yang validasi (opsi B).
   */
  const handlePlaceOrder = async () => {
    const placedAt = new Date();

    const res = await placeOrderWithApi(selectedPayment.name, selectedAddress || undefined);
    if (!res.ok || !res.order) {
      window.alert(res.error || 'Gagal membuat pesanan. Pastikan keranjang dan alamat valid.');
      return;
    }

    const saved = res.order;
    setPlacedOrder({
      orderNumber: saved.orderNumber,
      placedDate: formatDate(placedAt),
      arrival: formatDateRange(addDays(placedAt, 3), addDays(placedAt, 5)),
      deadline: `${formatDate(addDays(placedAt, 1))}, ${formatTime(placedAt)} WIB`,
      items: saved.items,
      subtotal: saved.subtotal,
      totalQty: saved.items.reduce((sum, i) => sum + i.qty, 0),
      shipping: saved.shipping,
      total: saved.total,
      address: saved.address,
    });
    setStep('awaiting');
  };

  /**
   * Simulate successful payment.
   * Opsi B: status TETAP 'pending_payment' — admin yang ubah ke 'paid' setelah verifikasi.
   */
  const handleSimulateSuccess = async () => {
    if (placedOrder?.orderNumber) {
      try {
        await fetch(`/api/orders/${encodeURIComponent(placedOrder.orderNumber)}/payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ method: selectedPayment.name }),
        });
      } catch {}
    }
    setStep('success');
  };

  const itemKey = (item: CartItem, idx: number) => `${item.id}-${item.shade ?? ''}-${idx}`;

  const renderStepper = (activeIdx: 1 | 2 | 3) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        backgroundColor: '#f4eff3',
        borderRadius: 8,
        padding: '14px 24px',
        marginBottom: 28,
        textAlign: 'center',
      }}
    >
      {[
        { num: '01', label: 'Delivery', idx: 1 },
        { num: '02', label: 'Payment', idx: 2 },
        { num: '03', label: 'Confirmation', idx: 3 },
      ].map(s => (
        <div
          key={s.num}
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: activeIdx === s.idx ? 700 : 500,
            fontSize: 15,
            color: activeIdx === s.idx ? '#6d3b47' : '#665b63',
          }}
        >
          {s.num} {s.label}
        </div>
      ))}
    </div>
  );

  if (!authChecked || !authed) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
        <StoreSidebar activePage="home" />
        <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <StoreHeader placeholder="Search beauty products" />
          <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <Spinner size={42} label="Checking login status" />
              <span style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 15, color: '#665b63' }}>
                {authChecked && !authed ? 'Redirecting to login...' : 'Checking login status...'}
              </span>
            </div>
          </main>
          <StoreFooter />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="home" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          <div style={{ fontSize: 15, color: '#665b63', marginBottom: 16 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            {step === 'delivery' && (
              <>
                <Link href="/cart" style={{ color: 'inherit', textDecoration: 'none' }}>Shopping bag</Link> / Checkout
              </>
            )}
            {step === 'payment' && (
              <>
                <Link href="/cart" style={{ color: 'inherit', textDecoration: 'none' }}>Shopping bag</Link> / Checkout / Payment
              </>
            )}
            {step === 'awaiting' && 'Checkout / Awaiting payment'}
            {step === 'success' && 'Checkout / Payment confirmation'}
          </div>

          {isEmpty && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, margin: '0 0 12px 0' }}>
                Your shopping bag is empty
              </h1>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Add a few favorites to your bag before checking out.
              </p>
              <Link
                href="/"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '15px 32px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                Continue shopping
              </Link>
            </div>
          )}

          {!isEmpty && step === 'delivery' && (
            <>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, margin: '0 0 8px 0' }}>
                A little closer to your favorites
              </h1>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Review your delivery details before moving to payment.
              </p>
              {renderStepper(1)}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Delivery address */}
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ fontWeight: 700, fontSize: 18 }}>Delivery address</div>
                      {addresses.length > 0 && !showAddressForm && (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link
                            href="/profile/addresses"
                            style={{
                              backgroundColor: 'transparent',
                              color: '#6d3b47',
                              border: '1px solid #d9ccd3',
                              borderRadius: 8,
                              padding: '6px 14px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 13,
                              textDecoration: 'none',
                            }}
                          >
                            Change address
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setAddrForm({ ...emptyAddrForm, recipientName: user.name || '', phone: user.phone || '' });
                              setAddrErrors({});
                              setShowAddressForm(true);
                            }}
                            style={{
                              backgroundColor: '#6d3b47',
                              color: '#fcfbfd',
                              border: 'none',
                              borderRadius: 8,
                              padding: '6px 14px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 13,
                              cursor: 'pointer',
                            }}
                          >
                            Add new address
                          </button>
                        </div>
                      )}
                    </div>

                    {addresses.length > 0 && !showAddressForm && selectedAddress ? (
                      <>
                        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
                          {selectedAddress.recipientName} · {selectedAddress.phone}
                        </div>
                        <div style={{ fontSize: 14, color: '#665b63', lineHeight: 1.5 }}>
                          {selectedAddress.street}
                          <br />
                          {selectedAddress.kelurahan}, {selectedAddress.kecamatan}, {selectedAddress.city}
                          <br />
                          {selectedAddress.province} {selectedAddress.postalCode}
                          {selectedAddress.notes ? <><br />Notes: {selectedAddress.notes}</> : null}
                        </div>
                      </>
                    ) : (
                      <div ref={addrFormRef}>
                        {addresses.length === 0 && (
                          <div style={{ fontSize: 14, color: '#665b63', marginBottom: 16 }}>
                            You haven&apos;t saved an address yet. Please add one to continue.
                          </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px' }}>
                          {[
                            { key: 'recipientName', label: 'Recipient name', placeholder: 'Full name' },
                            { key: 'phone', label: 'Phone number', placeholder: '+62 812 3456 7890' },
                            { key: 'street', label: 'Street address', placeholder: 'Street, number, RT/RW, landmark', span: 2 },
                            { key: 'kelurahan', label: 'Kelurahan / Desa', placeholder: 'Kelurahan / Desa' },
                            { key: 'kecamatan', label: 'Kecamatan', placeholder: 'Kecamatan' },
                            { key: 'city', label: 'City / Regency', placeholder: 'Kota / Kabupaten' },
                            { key: 'postalCode', label: 'Postal code', placeholder: '12345' },
                          ].map(f => (
                            <div key={f.key} style={{ gridColumn: f.span === 2 ? '1 / -1' : undefined }}>
                              <label style={{ fontSize: 13, color: '#665b63', marginBottom: 5, display: 'block' }}>{f.label}</label>
                              <input
                                type="text"
                                value={(addrForm as any)[f.key]}
                                onChange={e => {
                                  setAddrForm(prev => ({ ...prev, [f.key]: e.target.value }));
                                  if (addrErrors[f.key]) setAddrErrors(prev => ({ ...prev, [f.key]: '' }));
                                }}
                                placeholder={f.placeholder}
                                style={{
                                  width: '100%',
                                  height: 42,
                                  border: `1px solid ${addrErrors[f.key] ? '#e7b3ba' : '#d9ccd3'}`,
                                  borderRadius: 8,
                                  padding: '0 12px',
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontSize: 14,
                                  color: '#1f181d',
                                  boxSizing: 'border-box',
                                }}
                              />
                              {addrErrors[f.key] && (
                                <div style={{ marginTop: 5, fontSize: 12, color: '#a63d4b' }}>{addrErrors[f.key]}</div>
                              )}
                            </div>
                          ))}

                          <div>
                            <label style={{ fontSize: 13, color: '#665b63', marginBottom: 5, display: 'block' }}>Province</label>
                            <select
                              value={addrForm.province}
                              onChange={e => {
                                setAddrForm(prev => ({ ...prev, province: e.target.value }));
                                if (addrErrors.province) setAddrErrors(prev => ({ ...prev, province: '' }));
                              }}
                              style={{
                                width: '100%',
                                height: 42,
                                border: `1px solid ${addrErrors.province ? '#e7b3ba' : '#d9ccd3'}`,
                                borderRadius: 8,
                                padding: '0 12px',
                                fontFamily: "'Montserrat', sans-serif",
                                fontSize: 14,
                                color: '#1f181d',
                                backgroundColor: '#fcfbfd',
                                boxSizing: 'border-box',
                              }}
                            >
                              <option value="">Select province</option>
                              {PROVINCES.map(p => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                            {addrErrors.province && (
                              <div style={{ marginTop: 5, fontSize: 12, color: '#a63d4b' }}>{addrErrors.province}</div>
                            )}
                          </div>

                          <div>
                            <label style={{ fontSize: 13, color: '#665b63', marginBottom: 5, display: 'block' }}>Label</label>
                            <select
                              value={addrForm.label}
                              onChange={e => setAddrForm(prev => ({ ...prev, label: e.target.value as 'Home' | 'Office' | 'Other' }))}
                              style={{
                                width: '100%',
                                height: 42,
                                border: '1px solid #d9ccd3',
                                borderRadius: 8,
                                padding: '0 12px',
                                fontFamily: "'Montserrat', sans-serif",
                                fontSize: 14,
                                color: '#1f181d',
                                backgroundColor: '#fcfbfd',
                                boxSizing: 'border-box',
                              }}
                            >
                              <option value="Home">Home</option>
                              <option value="Office">Office</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                          <button
                            type="button"
                            onClick={handleSaveAddress}
                            style={{
                              backgroundColor: '#6d3b47',
                              color: '#fcfbfd',
                              border: 'none',
                              borderRadius: 8,
                              padding: '10px 20px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 14,
                              cursor: 'pointer',
                            }}
                          >
                            Save address
                          </button>
                          {addresses.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddressForm(false);
                                setAddrErrors({});
                              }}
                              style={{
                                backgroundColor: 'transparent',
                                color: '#6d3b47',
                                border: '1px solid #d9ccd3',
                                borderRadius: 8,
                                padding: '10px 20px',
                                fontFamily: "'Montserrat', sans-serif",
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: 'pointer',
                              }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Your order */}
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
                      Your order · {totalQty} items
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {displayItems.map((item, idx) => (
                        <div key={itemKey(item, idx)} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ width: 64, height: 64, position: 'relative', borderRadius: 6, border: '1px solid #ece8e8', flexShrink: 0 }}>
                            <Image src={item.image} alt={item.name} fill style={{ objectFit: 'contain' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#665b63' }}>{item.brand}</div>
                            <div style={{ fontWeight: 600, fontSize: 15 }}>{item.name}</div>
                            <div style={{ fontSize: 13, color: '#665b63' }}>
                              {item.shade ? `${item.shade} · ` : ''}Qty {item.qty}
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: 16, color: '#1f181d' }}>
                            {formatRupiah(item.price * item.qty)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping method */}
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Shipping method</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>Standard delivery</span>
                      <span style={{ fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63' }}>Estimated arrival: {estArrival}</div>
                  </div>
                </div>

                {/* Order Summary */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Order summary</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Subtotal ({totalQty} items)</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Shipping</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 15 }}>
                      <span>Payment fee</span>
                      <span style={{ fontWeight: 600 }}>Rp0</span>
                    </div>
                    <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 16 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 20 }}>Total</span>
                      <span style={{ fontWeight: 700, fontSize: 22, color: '#6d3b47' }}>{formatRupiah(total)}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#665b63', marginBottom: 18 }}>All amounts are in Indonesian Rupiah.</div>
                    <button
                      onClick={handleContinueToPayment}
                      style={{
                        width: '100%',
                        height: 48,
                        backgroundColor: '#6d3b47',
                        color: '#fcfbfd',
                        border: 'none',
                        borderRadius: 8,
                        fontWeight: 600,
                        fontSize: 16,
                        cursor: 'pointer',
                        marginBottom: 10,
                      }}
                    >
                      Continue to payment
                    </button>
                    <div style={{ fontSize: 12, color: '#665b63', textAlign: 'center' }}>
                      Demo checkout · No charge will be made.
                    </div>
                  </div>

                  <Link
                    href="/cart"
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '13px 0',
                      color: '#6d3b47',
                      fontWeight: 600,
                      fontSize: 15,
                      textDecoration: 'none',
                    }}
                  >
                    Back to shopping bag
                  </Link>
                </div>
              </div>
            </>
          )}

          {!isEmpty && step === 'payment' && (
            <>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, margin: '0 0 8px 0' }}>
                Choose how you pay
              </h1>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Review your payment method and place your demo order.
              </p>
              {renderStepper(2)}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Bank transfer &amp; E-Wallet</div>
                    <div style={{ fontSize: 13, color: '#665b63', marginBottom: 16 }}>Select your preferred payment method</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {PAYMENT_METHODS.map(method => {
                        const isSelected = method.id === selectedPaymentId;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedPaymentId(method.id)}
                            style={{
                              border: isSelected ? '2px solid #6d3b47' : '1px solid #e5dce2',
                              borderRadius: 8,
                              padding: '14px 18px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 16,
                              backgroundColor: isSelected ? '#f4eff3' : '#fcfbfd',
                              cursor: 'pointer',
                              textAlign: 'left',
                              width: '100%',
                            }}
                          >
                            <Image src={method.logo} alt={method.name} width={64} height={40} style={{ objectFit: 'contain' }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 700, fontSize: 16, color: '#1f181d' }}>{method.name}</div>
                              <div style={{ fontSize: 13, color: '#665b63' }}>{method.desc}</div>
                            </div>
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                border: `2px solid ${isSelected ? '#6d3b47' : '#9d8994'}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isSelected && <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#6d3b47' }} />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Delivering to {selectedAddress?.recipientName || user.name}</div>
                    <div style={{ fontSize: 13, color: '#665b63', marginBottom: 10 }}>
                      {selectedAddress
                        ? `${selectedAddress.city} · Standard delivery · ${estArrival}`
                        : `Standard delivery · ${estArrival}`}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      {displayItems.length <= 1
                        ? `${totalQty} × ${displayItems[0]?.name ?? ''}`
                        : `${displayItems[0].name} and ${displayItems.length - 1} more · ${totalQty} items`}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Order summary</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Subtotal ({totalQty} items)</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Shipping</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 15 }}>
                      <span>Payment fee</span>
                      <span style={{ fontWeight: 600 }}>Rp0</span>
                    </div>
                    <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 16 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 20 }}>Total</span>
                      <span style={{ fontWeight: 700, fontSize: 22, color: '#6d3b47' }}>{formatRupiah(total)}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#665b63', marginBottom: 18 }}>All amounts are in Indonesian Rupiah.</div>
                    <button
                      onClick={handlePlaceOrder}
                      style={{
                        width: '100%',
                        height: 48,
                        backgroundColor: '#6d3b47',
                        color: '#fcfbfd',
                        border: 'none',
                        borderRadius: 8,
                        fontWeight: 600,
                        fontSize: 16,
                        cursor: 'pointer',
                        marginBottom: 10,
                      }}
                    >
                      Place demo order
                    </button>
                    <div style={{ fontSize: 12, color: '#665b63', textAlign: 'center' }}>
                      Demo checkout · No charge will be made.
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('delivery')}
                    style={{
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '13px 0',
                      backgroundColor: '#fcfbfd',
                      color: '#6d3b47',
                      fontWeight: 600,
                      fontSize: 15,
                      cursor: 'pointer',
                    }}
                  >
                    Back to delivery
                  </button>
                </div>
              </div>
            </>
          )}

          {!isEmpty && step === 'awaiting' && (
            <>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, margin: '0 0 8px 0' }}>
                One last step
              </h1>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Your demo order is reserved while payment is pending.
              </p>

              <div
                style={{
                  backgroundColor: '#e5dce2',
                  borderRadius: 8,
                  padding: '18px 24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 28,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#6d3b47', marginBottom: 4 }}>AWAITING PAYMENT</div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>Order {placedOrder?.orderNumber}</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 13, color: '#665b63' }}>
                  Demo transaction
                  <br />
                  No real payment is processed.
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                      <Image src={selectedPayment.logo} alt={selectedPayment.name} width={60} height={40} style={{ objectFit: 'contain' }} />
                      <span style={{ fontWeight: 700, fontSize: 18 }}>{selectedPayment.name}</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#665b63', marginBottom: 6 }}>EXAMPLE ACCOUNT NUMBER</div>
                    <div style={{ fontWeight: 700, fontSize: 32, color: '#6d3b47', letterSpacing: '0.04em', marginBottom: 10 }}>
                      0000 0000 0000
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63', marginBottom: 12 }}>
                      For demonstration only. Do not send money to this number.
                    </div>
                    <div style={{ fontSize: 13, color: '#1f181d' }}>Example deadline: {placedOrder?.deadline}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Order summary</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Subtotal ({totalQty} items)</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Shipping</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 15 }}>
                      <span>Payment fee</span>
                      <span style={{ fontWeight: 600 }}>Rp0</span>
                    </div>
                    <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 16 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 20 }}>Total</span>
                      <span style={{ fontWeight: 700, fontSize: 22, color: '#6d3b47' }}>{formatRupiah(total)}</span>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#e5dce2' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#6d3b47', marginBottom: 6 }}>TRY THE SUCCESS STATE</div>
                    <div style={{ fontSize: 14, color: '#1f181d', marginBottom: 16 }}>
                      Preview what happens after a successful payment.
                    </div>
                    <button
                      onClick={handleSimulateSuccess}
                      style={{
                        width: '100%',
                        height: 46,
                        backgroundColor: '#6d3b47',
                        color: '#fcfbfd',
                        border: 'none',
                        borderRadius: 8,
                        fontWeight: 600,
                        fontSize: 15,
                        cursor: 'pointer',
                        marginBottom: 10,
                      }}
                    >
                      Simulate successful payment
                    </button>
                    <button
                      onClick={() => setStep('payment')}
                      style={{
                        width: '100%',
                        height: 44,
                        backgroundColor: '#fcfbfd',
                        color: '#1f181d',
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        fontWeight: 600,
                        fontSize: 15,
                        cursor: 'pointer',
                      }}
                    >
                      Review payment
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {!isEmpty && step === 'success' && (
            <>
              <div
                style={{
                  backgroundColor: '#e5dce2',
                  borderRadius: 10,
                  padding: '32px 36px',
                  marginBottom: 32,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47', marginBottom: 10 }}>PAYMENT CONFIRMED</div>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 44, margin: '0 0 12px 0' }}>
                  Your next favorites are on their way.
                </h1>
                <p style={{ fontSize: 18, color: '#1f181d', margin: '0 0 16px 0' }}>
                  Thank you, {(selectedAddress?.recipientName || user.name).split(' ')[0] || 'there'}. Your demo order has been successfully confirmed.
                </p>
                <div style={{ fontSize: 14, color: '#665b63' }}>
                  Demo completed · No money was charged and no real order was placed.
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
                      Order {placedOrder?.orderNumber} · {totalQty} items
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {displayItems.map((item, idx) => (
                        <div key={itemKey(item, idx)} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ width: 64, height: 64, position: 'relative', borderRadius: 6, border: '1px solid #ece8e8', flexShrink: 0 }}>
                            <Image src={item.image} alt={item.name} fill style={{ objectFit: 'contain' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#665b63' }}>{item.brand}</div>
                            <div style={{ fontWeight: 600, fontSize: 15 }}>{item.name}</div>
                            <div style={{ fontSize: 13, color: '#665b63' }}>
                              {item.shade ? `${item.shade} · ` : ''}Qty {item.qty}
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: 16 }}>{formatRupiah(item.price * item.qty)}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedAddress && (
                    <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
                        Delivering to {selectedAddress.recipientName}
                      </div>
                      <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>
                        {selectedAddress.street}, {selectedAddress.kelurahan}, {selectedAddress.kecamatan}, {selectedAddress.city}
                      </div>
                      <div style={{ fontSize: 14, color: '#665b63' }}>
                        {selectedAddress.province} {selectedAddress.postalCode} · Standard delivery · Estimated arrival: {estArrival}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 18 }}>Payment received</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Subtotal ({totalQty} items)</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 15 }}>
                      <span>Shipping</span>
                      <span style={{ fontWeight: 600 }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 15 }}>
                      <span>Payment fee</span>
                      <span style={{ fontWeight: 600 }}>Rp0</span>
                    </div>
                    <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 16 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 20 }}>Total</span>
                      <span style={{ fontWeight: 700, fontSize: 22, color: '#6d3b47' }}>{formatRupiah(total)}</span>
                    </div>
                  </div>

                  <Link href="/" style={{ display: 'block', textAlign: 'center', backgroundColor: '#6d3b47', color: '#fcfbfd', borderRadius: 8, padding: '15px 0', fontWeight: 600, fontSize: 16, textDecoration: 'none' }}>
                    Continue shopping
                  </Link>
                  <Link href="/profile/orders" style={{ display: 'block', textAlign: 'center', border: '1px solid #d9ccd3', color: '#6d3b47', borderRadius: 8, padding: '15px 0', fontWeight: 600, fontSize: 16, textDecoration: 'none' }}>
                    View my orders
                  </Link>
                </div>
              </div>
            </>
          )}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}