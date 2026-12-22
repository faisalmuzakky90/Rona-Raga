'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore, CartItem } from '@/context/StoreContext';
import { formatRupiah } from '@/lib/products';
import { useStoredLogin, useToast } from '@/app/_components/StoreUX';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    updateQty,
    removeItem,
    restoreItem,
    toggleSelect,
    toggleSelectAll,
    isLoggedIn,
  } = useStore();
  const storedLogin = useStoredLogin();
  const { toast } = useToast();
  const [voucherApplied, setVoucherApplied] = useState(false);

  const selectedItems = cart.filter(item => item.selected);
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;
  const rawSubtotal = selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = voucherApplied && rawSubtotal > 0 ? 20000 : 0;
  const subtotal = Math.max(0, rawSubtotal - discountAmount);
  const selectedQty = selectedItems.reduce((sum, item) => sum + item.qty, 0);

  const authed = isLoggedIn || storedLogin === true;

  const handleCheckout = () => {
    if (selectedQty === 0) return;

    if (!authed) {
      toast({
        tone: 'error',
        title: 'Login required',
        message: 'Please log in first to continue to checkout.',
      });
      router.push('/login?redirect=%2Fcart');
      return;
    }

    router.push('/checkout');
  };

  const handleRemove = (item: CartItem) => {
    const snapshot: CartItem = { ...item };
    removeItem(item.id, item.shade);
    toast({
      tone: 'info',
      title: 'Item removed',
      message: `${item.brand} • ${item.name}`,
      action: {
        label: 'Undo',
        onClick: () => restoreItem(snapshot),
      },
    });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="home" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '48px 60px 80px 60px', flex: 1 }}>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 40,
              color: '#1f181d',
              textAlign: 'center',
              margin: '0 0 36px 0',
            }}
          >
            Shopping Bag
          </h1>

          {cart.length === 0 ? (
            <div
              style={{
                maxWidth: 720,
                margin: '0 auto',
                backgroundColor: '#f4eff3',
                borderRadius: 12,
                padding: '64px 40px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', marginBottom: 12 }}>
                Your shopping bag is empty
              </div>
              <p style={{ fontSize: 16, color: '#665b63', marginBottom: 28 }}>
                Looks like you haven&apos;t added any beauty favorites yet.
              </p>
              <Link
                href="/catalogue"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  padding: '14px 36px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 310px', gap: 32, alignItems: 'start' }}>
              {/* Left: Items Box */}
              <div
                style={{
                  border: '1px solid #d9ccd3',
                  borderRadius: 10,
                  backgroundColor: '#fcfbfd',
                  padding: '20px 28px',
                }}
              >
                {/* Select all */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    paddingBottom: 18,
                    borderBottom: '1px solid #d9ccd3',
                    cursor: 'pointer',
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: 18,
                    color: '#1f181d',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={e => toggleSelectAll(e.target.checked)}
                    style={{ width: 22, height: 22, accentColor: '#6d3b47', cursor: 'pointer' }}
                  />
                  <span>Select all</span>
                </label>

                {/* Cart items */}
                <div>
                  {cart.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.shade ?? ''}-${idx}`}
                      style={{
                        padding: '24px 0',
                        borderBottom: idx < cart.length - 1 ? '1px solid #d9ccd3' : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => toggleSelect(item.id, item.shade)}
                          aria-label={`Select ${item.name}`}
                          style={{ width: 22, height: 22, marginTop: 18, accentColor: '#6d3b47', cursor: 'pointer' }}
                        />
                        <div
                          style={{
                            width: 78,
                            height: 78,
                            position: 'relative',
                            borderRadius: 8,
                            overflow: 'hidden',
                            border: '1px solid #ece8e8',
                            flexShrink: 0,
                          }}
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="78px"
                            style={{ objectFit: 'contain' }}
                            onError={e => {
                              const target = e.currentTarget as HTMLImageElement;
                              if (!target.src.endsWith('/images/product-img.png')) {
                                target.src = '/images/product-img.png';
                              }
                            }}
                          />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 16, color: '#1f181d', marginBottom: 4 }}>
                            {item.brand}
                          </div>
                          <div style={{ fontSize: 16, color: '#1f181d', marginBottom: 4 }}>
                            {item.name}
                          </div>
                          {item.shade && (
                            <div style={{ fontSize: 13, color: '#665b63', marginBottom: 12 }}>
                              Shade: {item.shade}
                            </div>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {item.originalPrice && (
                              <span style={{ fontSize: 16, color: '#9b969a', textDecoration: 'line-through' }}>
                                {formatRupiah(item.originalPrice)}
                              </span>
                            )}
                            <span style={{ fontWeight: 700, fontSize: 16, color: '#6d3b47' }}>
                              {formatRupiah(item.price)}
                            </span>
                            {item.discount && (
                              <span style={{ fontSize: 12, color: '#6d3b47', fontWeight: 600 }}>
                                ({item.discount})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Bottom row: Remove & Qty */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 18 }}>
                        <button
                          onClick={() => handleRemove(item)}
                          aria-label={`Remove ${item.name} from cart`}
                          title="Remove item"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                        >
                          <Image src="/images/icon-trash.svg" alt="" width={20} height={20} />
                        </button>

                        <button
                          onClick={() => updateQty(item.id, -1, item.shade)}
                          disabled={item.qty <= 1}
                          aria-label="Decrease quantity"
                          title={item.qty <= 1 ? 'Minimum quantity is 1' : 'Decrease quantity'}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            border: '1.5px solid #6d3b47',
                            backgroundColor: '#f3ebef',
                            color: '#6d3b47',
                            fontSize: 18,
                            cursor: item.qty <= 1 ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          −
                        </button>
                        <div
                          style={{
                            width: 60,
                            height: 38,
                            border: '1px solid #d9ccd3',
                            borderRadius: 6,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                            fontSize: 16,
                          }}
                        >
                          {item.qty}
                        </div>
                        <button
                          onClick={() => updateQty(item.id, 1, item.shade)}
                          aria-label="Increase quantity"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: '#6d3b47',
                            color: '#fcfbfd',
                            fontSize: 18,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Redeem & Subtotal */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div
                  style={{
                    border: '1px solid #d9ccd3',
                    borderRadius: 10,
                    padding: 20,
                    backgroundColor: '#fcfbfd',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 16, color: '#1f181d', marginBottom: 10 }}>
                    Redeem Your Rewards
                  </div>
                  <p style={{ fontSize: 13, color: '#665b63', lineHeight: 1.5, margin: '0 0 16px 0' }}>
                    Choose a voucher, payment promo, e-Gift Card, or Soco Point
                  </p>
                  <button
                    onClick={() => {
                      const next = !voucherApplied;
                      setVoucherApplied(next);
                      toast({
                        tone: next ? 'success' : 'info',
                        title: next ? 'Voucher applied' : 'Voucher removed',
                        message: next
                          ? 'Rp20,000 discount applied to subtotal.'
                          : 'Subtotal restored to normal price.',
                      });
                    }}
                    className="rr-press"
                    aria-pressed={voucherApplied}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px dashed #6d3b47',
                      borderRadius: 6,
                      backgroundColor: voucherApplied ? '#f3ebef' : '#fcfbfd',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 600,
                      fontSize: 14,
                      color: '#6d3b47',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Image src="/images/icon-voucher.svg" alt="" width={18} height={18} />
                      {voucherApplied ? 'Voucher Applied (-Rp20.000)' : 'Redeem Now!'}
                    </span>
                    <span>&rsaquo;</span>
                  </button>
                </div>

                <div
                  style={{
                    border: '1px solid #d9ccd3',
                    borderRadius: 10,
                    padding: 20,
                    backgroundColor: '#fcfbfd',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 16 }}>Subtotal</span>
                    <span style={{ fontWeight: 700, fontSize: 20, color: '#1f181d' }}>
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#665b63', marginBottom: 18 }}>
                    No additional fees
                  </div>
                  <button
                    disabled={selectedQty === 0}
                    onClick={handleCheckout}
                    className="rr-press"
                    title={selectedQty === 0 ? 'Select at least one product first' : 'Continue to checkout'}
                    style={{
                      width: '100%',
                      height: 46,
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: selectedQty > 0 ? '#6d3b47' : '#d5c7d0',
                      color: '#fcfbfd',
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 600,
                      fontSize: 16,
                      cursor: selectedQty > 0 ? 'pointer' : 'not-allowed',
                    }}
                  >
                    Checkout ({selectedQty})
                  </button>

                  {!authed && selectedQty > 0 && (
                    <div
                      style={{
                        marginTop: 10,
                        textAlign: 'center',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 12,
                        color: '#8a6a76',
                      }}
                    >
                      You&apos;ll be asked to sign in to continue to checkout.
                    </div>
                  )}

                  <div
                    aria-live="polite"
                    style={{
                      marginTop: 10,
                      textAlign: 'center',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 12,
                      color: selectedQty === 0 ? '#8a6a76' : '#2f7d5b',
                    }}
                  >
                    {selectedQty === 0
                      ? 'Select at least one product to enable Checkout.'
                      : 'Selected items are ready for checkout.'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}