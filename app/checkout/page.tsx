'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { formatRupiah } from '@/lib/products';

type CheckoutStep = 'delivery' | 'payment' | 'awaiting' | 'success';

const PAYMENT_METHODS = [
  { id: 'bca', name: 'BCA Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bca.png', group: 'Bank transfer' },
  { id: 'bri', name: 'BRI Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bri.png', group: 'Bank transfer' },
  { id: 'bni', name: 'BNI Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-bni.png', group: 'Bank transfer' },
  { id: 'mandiri', name: 'Mandiri Virtual Account', desc: 'Instant verification · No payment fee', logo: '/images/pay-mandiri.png', group: 'Bank transfer' },
  { id: 'gopay', name: 'GoPay', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-gopay.png', group: 'E-Wallet' },
  { id: 'ovo', name: 'OVO', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-ovo.png', group: 'E-Wallet' },
  { id: 'spay', name: 'ShopeePay', desc: 'Instant e-wallet payment · No payment fee', logo: '/images/pay-spay.png', group: 'E-Wallet' },
];

export default function CheckoutPage() {
  const { cart, user, clearSelectedItems } = useStore();
  const [step, setStep] = useState<CheckoutStep>('delivery');
  const [selectedPaymentId, setSelectedPaymentId] = useState('bca');
  const selectedPayment = PAYMENT_METHODS.find(p => p.id === selectedPaymentId) || PAYMENT_METHODS[0];

  const selectedItems = cart.filter(c => c.selected);
  const orderItems = selectedItems.length > 0 ? selectedItems : cart;

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0) || 298500;
  const totalQty = orderItems.reduce((sum, i) => sum + i.qty, 0) || 2;
  const shipping = 18000;
  const total = subtotal + shipping;

  const handleSimulateSuccess = () => {
    clearSelectedItems();
    setStep('success');
  };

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

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="home" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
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

          {step === 'delivery' && (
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
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 12 }}>Delivery address</div>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{user.name} · {user.phone}</div>
                    <div style={{ fontSize: 14, color: '#665b63', lineHeight: 1.5 }}>
                      Jl. Melati No. 12, Kebayoran Baru
                      <br />
                      South Jakarta, DKI Jakarta 12160, Indonesia
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
                      Your order · {totalQty} items
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {orderItems.map(item => (
                        <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Shipping method</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>Standard delivery</span>
                      <span style={{ fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>{formatRupiah(shipping)}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#665b63' }}>Estimated arrival: 25–27 November 2026</div>
                    <div style={{ fontSize: 12, color: '#8c8484', marginTop: 4 }}>Tracked delivery to your selected address.</div>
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
                      onClick={() => setStep('payment')}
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

          {step === 'payment' && (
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

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>How it works</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600 }}>1. Place your order</span>
                        <span style={{ color: '#665b63' }}>Get a demo virtual account number.</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600 }}>2. Complete the transfer</span>
                        <span style={{ color: '#665b63' }}>Follow the bank transfer instructions.</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600 }}>3. Receive your confirmation</span>
                        <span style={{ color: '#665b63' }}>Preview a successful payment in this demo.</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Delivering to {user.name}</div>
                    <div style={{ fontSize: 13, color: '#665b63', marginBottom: 10 }}>
                      South Jakarta · Standard delivery · 25–27 November
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>
                      {totalQty} × {orderItems[0]?.name || 'Navi Eyeshadow Palette'}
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
                      onClick={() => setStep('awaiting')}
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

          {step === 'awaiting' && (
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
                  <div style={{ fontWeight: 700, fontSize: 18 }}>Order RR-261122-018</div>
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
                    <div style={{ fontSize: 13, color: '#1f181d' }}>Example deadline: 23 November 2026, 10:00 WIB</div>
                  </div>

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>How to complete a bank transfer</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {[
                        { num: '01', title: 'Open your banking app', desc: 'Go to Transfer, then choose Virtual Account.' },
                        { num: '02', title: 'Enter the virtual account number', desc: 'Check the recipient and total before confirming.' },
                        { num: '03', title: 'Complete your payment', desc: 'Your payment status will update after verification.' },
                      ].map(i => (
                        <div key={i.num} style={{ display: 'flex', gap: 14 }}>
                          <span style={{ fontWeight: 700, color: '#6d3b47' }}>{i.num}</span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 15 }}>{i.title}</div>
                            <div style={{ fontSize: 13, color: '#665b63' }}>{i.desc}</div>
                          </div>
                        </div>
                      ))}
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
                    <div style={{ fontSize: 12, color: '#665b63' }}>All amounts are in Indonesian Rupiah.</div>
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

          {step === 'success' && (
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
                  Thank you, {user.name.split(' ')[0]}. Your demo order has been successfully confirmed.
                </p>
                <div style={{ fontSize: 14, color: '#665b63' }}>
                  Demo completed · No money was charged and no real order was placed.
                </div>
              </div>

              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 30, margin: '0 0 6px 0' }}>
                A little beauty, coming your way
              </h2>
              <p style={{ fontSize: 15, color: '#665b63', margin: '0 0 24px 0' }}>
                Order placed: 22 November 2026 · Paid with {selectedPayment.name}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>
                      Order RR-261122-018 · {totalQty} items
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {orderItems.map(item => (
                        <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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

                  <div style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Delivering to {user.name}</div>
                    <div style={{ fontSize: 14, color: '#665b63', marginBottom: 6 }}>
                      Jl. Melati No. 12, Kebayoran Baru, South Jakarta
                    </div>
                    <div style={{ fontSize: 14, color: '#665b63' }}>
                      Standard delivery · Estimated arrival: 25–27 November 2026
                    </div>
                  </div>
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
                    <div style={{ fontSize: 12, color: '#665b63' }}>All amounts are in Indonesian Rupiah.</div>
                  </div>

                  <Link
                    href="/"
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      backgroundColor: '#6d3b47',
                      color: '#fcfbfd',
                      borderRadius: 8,
                      padding: '15px 0',
                      fontWeight: 600,
                      fontSize: 16,
                      textDecoration: 'none',
                    }}
                  >
                    Continue shopping
                  </Link>
                  <Link
                    href="/profile"
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      border: '1px solid #d9ccd3',
                      color: '#6d3b47',
                      borderRadius: 8,
                      padding: '15px 0',
                      fontWeight: 600,
                      fontSize: 16,
                      textDecoration: 'none',
                    }}
                  >
                    Back to my profile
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
