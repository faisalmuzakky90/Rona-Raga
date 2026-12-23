'use client';

import Link from 'next/link';
import Image from 'next/image';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore, OrderStatus } from '@/context/StoreContext';
import { formatRupiah } from '@/lib/products';
import { ORDER_STATUS_LABEL, ORDER_STATUS_COLOR } from '@/lib/orderStore';

export default function OrdersPage() {
  const { orders, isLoggedIn } = useStore();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>My profile</Link> / Orders
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, margin: '0 0 8px 0' }}>
            My orders
          </h1>
          <p style={{ fontSize: 18, color: '#665b63', margin: '0 0 32px 0' }}>
            Your past orders and their status.
          </p>

          {!isLoggedIn ? (
            <div style={{ backgroundColor: '#e5dce2', borderRadius: 12, padding: '48px 40px', textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 12px 0' }}>
                Sign in to see your orders
              </h2>
              <Link
                href="/login?redirect=%2Fprofile%2Forders"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '14px 36px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                Sign in
              </Link>
            </div>
          ) : orders.length === 0 ? (
            <div style={{ backgroundColor: '#e5dce2', borderRadius: 12, padding: '48px 40px', textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 12px 0' }}>
                No orders yet
              </h2>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Your placed orders will appear here.
              </p>
              <Link
                href="/catalogue"
                style={{
                  display: 'inline-block',
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  borderRadius: 8,
                  padding: '14px 36px',
                  fontWeight: 600,
                  fontSize: 16,
                  textDecoration: 'none',
                }}
              >
                Start shopping
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {orders.map(order => {
                const status: OrderStatus = (order.status ?? 'pending_payment') as OrderStatus;
                const statusLabel = ORDER_STATUS_LABEL[status] ?? 'Pending payment';
                const statusColor = ORDER_STATUS_COLOR[status] ?? { bg: '#f4e9c9', fg: '#8a6d1f' };
                const lastHistory =
                  order.statusHistory && order.statusHistory.length > 0
                    ? order.statusHistory[order.statusHistory.length - 1]
                    : null;

                return (
                  <div
                    key={order.orderNumber}
                    style={{
                      border: '1px solid #e5dce2',
                      borderRadius: 12,
                      padding: '24px 28px',
                      backgroundColor: '#fcfbfd',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#6d3b47', letterSpacing: '0.06em', marginBottom: 4 }}>
                          ORDER {order.orderNumber}
                        </div>
                        <div style={{ fontSize: 15, color: '#665b63' }}>
                          Placed on {order.placedAt} · Paid with {order.paymentMethod}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 22, color: '#1f181d', marginBottom: 6 }}>
                          {formatRupiah(order.total)}
                        </div>
                        <span
                          style={{
                            display: 'inline-block',
                            backgroundColor: statusColor.bg,
                            color: statusColor.fg,
                            fontWeight: 700,
                            fontSize: 13,
                            padding: '4px 12px',
                            borderRadius: 20,
                          }}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    {(order.trackingNumber || order.courier) && (
                      <div
                        style={{
                          backgroundColor: '#f4eff3',
                          borderRadius: 8,
                          padding: '12px 16px',
                          marginBottom: 16,
                          fontSize: 14,
                          color: '#1f181d',
                        }}
                      >
                        {order.courier && (
                          <div>
                            <span style={{ color: '#665b63' }}>Courier: </span>
                            <strong>{order.courier}</strong>
                          </div>
                        )}
                        {order.trackingNumber && (
                          <div>
                            <span style={{ color: '#665b63' }}>Tracking number: </span>
                            <strong>{order.trackingNumber}</strong>
                          </div>
                        )}
                      </div>
                    )}

                    {lastHistory && lastHistory.note && (
                      <div style={{ fontSize: 13, color: '#665b63', marginBottom: 12 }}>
                        Note: {lastHistory.note}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid #ece8e8', paddingTop: 16 }}>
                      {order.items.map((item, idx) => (
                        <div key={`${item.id}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <div style={{ position: 'relative', width: 56, height: 56, borderRadius: 6, border: '1px solid #ece8e8', flexShrink: 0, overflow: 'hidden' }}>
                            <Image src={item.image} alt={item.name} fill style={{ objectFit: 'contain' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#665b63' }}>{item.brand}</div>
                            <div style={{ fontSize: 15, color: '#1f181d' }}>{item.name}</div>
                            <div style={{ fontSize: 13, color: '#665b63' }}>
                              {item.shade ? `${item.shade} · ` : ''}Qty {item.qty}
                            </div>
                          </div>
                          <div style={{ fontWeight: 600, fontSize: 15, color: '#1f181d' }}>
                            {formatRupiah(item.price * item.qty)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}