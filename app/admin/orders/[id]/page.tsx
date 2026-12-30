'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import {
  AdminOrder,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_COLOR,
} from '@/lib/orderStore';
import { formatRupiah } from '@/lib/products';
import type { OrderStatus } from '@/context/StoreContext';
import { useToast } from '@/app/_components/StoreUX';

const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [mounted, setMounted] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const { userId, orderNumber } = useMemo(() => {
    const raw = decodeURIComponent(params?.id || '');
    const idx = raw.lastIndexOf('--');
    if (idx === -1) return { userId: '', orderNumber: raw };
    return { userId: raw.slice(0, idx), orderNumber: raw.slice(idx + 2) };
  }, [params?.id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderNumber)}`, {
          credentials: 'same-origin',
        });
        const json = await res.json();
        if (active) {
          setOrder(res.ok && json?.success ? json.data.order : null);
        }
      } catch {
        if (active) setOrder(null);
      }
      if (active) setMounted(true);
    })();
    return () => {
      active = false;
    };
  }, [orderNumber, refreshKey]);

  const [nextStatus, setNextStatus] = useState<OrderStatus | ''>('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [courier, setCourier] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (order) {
      setTrackingNumber(order.trackingNumber || '');
      setCourier(order.courier || '');
    }
  }, [order]);

  if (!mounted) {
    return <div style={{ padding: 40, color: '#665b63' }}>Loading...</div>;
  }

  if (!order) {
    return (
      <div>
        <Link href="/admin/orders" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
          ← Back to orders
        </Link>
        <div style={{ padding: 40, textAlign: 'center', color: '#665b63' }}>Order not found.</div>
      </div>
    );
  }

  const st = (order.status ?? 'pending_payment') as OrderStatus;
  const stLabel = ORDER_STATUS_LABEL[st];
  const stColor = ORDER_STATUS_COLOR[st];
  const options = NEXT_STATUS[st] || [];

  const handleUpdate = async () => {
    if (!nextStatus) {
      toast({ tone: 'error', title: 'Pick a next status first' });
      return;
    }
    const payload: Record<string, string> = { status: nextStatus };
    if (nextStatus === 'shipped') {
      payload.trackingNumber = trackingNumber.trim();
      payload.courier = courier.trim();
    }
    if (note.trim()) payload.note = note.trim();

    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast({ tone: 'error', title: 'Failed to update order', message: json?.message });
        return;
      }
      toast({
        tone: 'success',
        title: 'Order updated',
        message: `Status → ${ORDER_STATUS_LABEL[nextStatus]}`,
      });
      setNextStatus('');
      setNote('');
      setRefreshKey(k => k + 1);
    } catch {
      toast({ tone: 'error', title: 'Failed to update order' });
    }
  };

  return (
    <div>
      <Link href="/admin/orders" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
        ← Back to orders
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 24px' }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 30, color: '#1f181d', margin: 0 }}>
            Order {order.orderNumber}
          </h1>
          <div style={{ fontSize: 13, color: '#665b63', marginTop: 4 }}>
            User: {order.userId} · Placed on {order.placedAt} · {order.paymentMethod}
          </div>
        </div>
        <span
          style={{
            backgroundColor: stColor.bg,
            color: stColor.fg,
            fontWeight: 700,
            fontSize: 14,
            padding: '8px 16px',
            borderRadius: 20,
          }}
        >
          {stLabel}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Items */}
          <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 14px 0' }}>
              Items ({order.items.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {order.items.map((item, idx) => (
                <div key={`${item.id}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 56, height: 56, position: 'relative', borderRadius: 6, border: '1px solid #ece8e8', flexShrink: 0, overflow: 'hidden' }}>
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
          </section>

          {/* Address */}
          {order.address && (
            <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 12px 0' }}>
                Delivery address
              </h2>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
                {order.address.recipientName} · {order.address.phone}
              </div>
              <div style={{ fontSize: 14, color: '#665b63', lineHeight: 1.6 }}>
                {order.address.street}
                <br />
                {order.address.kelurahan}, {order.address.kecamatan}, {order.address.city}
                <br />
                {order.address.province} {order.address.postalCode}
                {order.address.notes ? <><br />Notes: {order.address.notes}</> : null}
              </div>
            </section>
          )}

          {/* Timeline */}
          <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 12px 0' }}>
              Status history
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(order.statusHistory || []).map((h, i) => {
                const c = ORDER_STATUS_COLOR[h.status];
                return (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: c.fg,
                        marginTop: 6,
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#1f181d' }}>
                        {ORDER_STATUS_LABEL[h.status]}
                      </div>
                      <div style={{ fontSize: 12, color: '#665b63' }}>
                        {new Date(h.at).toLocaleString('en-GB')} · by {h.by || 'system'}
                        {h.note ? ` · ${h.note}` : ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: summary + actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#f4eff3' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 14px 0' }}>Summary</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
              <span>Subtotal</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
              <span>Shipping</span>
              <span>{formatRupiah(order.shipping)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 12 }}>
              <span>Payment fee</span>
              <span>{formatRupiah(order.paymentFee)}</span>
            </div>
            <div style={{ height: 1, backgroundColor: '#d9ccd3', marginBottom: 12 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
              <span>Total</span>
              <span style={{ color: '#6d3b47' }}>{formatRupiah(order.total)}</span>
            </div>
          </section>

          {/* Update status */}
          <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 14px 0' }}>
              Update status
            </h2>

            {options.length === 0 ? (
              <div style={{ fontSize: 14, color: '#665b63' }}>
                No further status changes allowed from <strong>{stLabel}</strong>.
              </div>
            ) : (
              <>
                <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>Next status</label>
                <select
                  value={nextStatus}
                  onChange={e => setNextStatus(e.target.value as OrderStatus | '')}
                  style={{
                    width: '100%',
                    height: 42,
                    border: '1px solid #d9ccd3',
                    borderRadius: 8,
                    padding: '0 12px',
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: 14,
                    backgroundColor: '#fcfbfd',
                    marginBottom: 14,
                  }}
                >
                  <option value="">— Select —</option>
                  {options.map(s => (
                    <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
                  ))}
                </select>

                {nextStatus === 'shipped' && (
                  <>
                    <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Tracking number
                    </label>
                    <input
                      value={trackingNumber}
                      onChange={e => setTrackingNumber(e.target.value)}
                      placeholder="e.g. JNE1234567890"
                      style={{
                        width: '100%',
                        height: 42,
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 14,
                        marginBottom: 12,
                        boxSizing: 'border-box',
                      }}
                    />
                    <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>
                      Courier
                    </label>
                    <input
                      value={courier}
                      onChange={e => setCourier(e.target.value)}
                      placeholder="e.g. JNE, J&T, SiCepat"
                      style={{
                        width: '100%',
                        height: 42,
                        border: '1px solid #d9ccd3',
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 14,
                        marginBottom: 12,
                        boxSizing: 'border-box',
                      }}
                    />
                  </>
                )}

                <label style={{ fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' }}>
                  Note (optional)
                </label>
                <input
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="e.g. Payment verified"
                  style={{
                    width: '100%',
                    height: 42,
                    border: '1px solid #d9ccd3',
                    borderRadius: 8,
                    padding: '0 12px',
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: 14,
                    marginBottom: 16,
                    boxSizing: 'border-box',
                  }}
                />

                <button
                  onClick={handleUpdate}
                  style={{
                    width: '100%',
                    height: 46,
                    backgroundColor: '#1f181d',
                    color: '#e4be44',
                    border: 'none',
                    borderRadius: 8,
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                  }}
                >
                  Save status
                </button>
              </>
            )}

            {(order.trackingNumber || order.courier) && (
              <div style={{ marginTop: 16, fontSize: 13, color: '#665b63' }}>
                Current: {order.courier && <strong>{order.courier}</strong>} {order.trackingNumber && `· ${order.trackingNumber}`}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}