'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AdminOrder,
  ORDER_STATUS_LABEL,
  ORDER_STATUS_COLOR,
} from '@/lib/orderStore';
import { formatRupiah } from '@/lib/products';
import type { OrderStatus } from '@/context/StoreContext';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/orders', { credentials: 'same-origin' });
        const json = await res.json();
        if (active && res.ok && json?.success) {
          setOrders(json.data.orders ?? []);
        }
      } catch {}
      if (active) setMounted(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(o => {
      const st = o.status ?? 'pending_payment';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.userId.toLowerCase().includes(q) ||
        (o.address?.recipientName ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  const pendingCount = orders.filter(o => (o.status ?? 'pending_payment') === 'pending_payment').length;
  const paidCount = orders.filter(o => (o.status ?? 'pending_payment') === 'paid').length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', margin: 0 }}>
            Orders
          </h1>
          <div style={{ fontSize: 14, color: '#665b63', marginTop: 4 }}>
            {mounted ? `${orders.length} orders across all accounts` : 'Loading...'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ backgroundColor: '#f4e9c9', color: '#8a6d1f', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 700 }}>
            Pending payment: {pendingCount}
          </div>
          <div style={{ backgroundColor: '#e3eef7', color: '#2f5d8a', padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 700 }}>
            Paid (to validate): {paidCount}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search order number, user, or recipient..."
          style={{
            flex: 1,
            minWidth: 240,
            height: 42,
            border: '1px solid #d9ccd3',
            borderRadius: 8,
            padding: '0 14px',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 14,
            color: '#1f181d',
            boxSizing: 'border-box',
          }}
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
          style={{
            height: 42,
            minWidth: 200,
            border: '1px solid #d9ccd3',
            borderRadius: 8,
            padding: '0 12px',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 14,
            backgroundColor: '#fcfbfd',
          }}
        >
          <option value="all">All status</option>
          {(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map(s => (
            <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      {!mounted ? (
        <div style={{ padding: 40, color: '#665b63' }}>Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#665b63', fontSize: 16 }}>
          No orders match.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(o => {
            const st = (o.status ?? 'pending_payment') as OrderStatus;
            const stLabel = ORDER_STATUS_LABEL[st];
            const stColor = ORDER_STATUS_COLOR[st];
            return (
              <Link
                key={`${o.userId}-${o.orderNumber}`}
                href={`/admin/orders/${encodeURIComponent(o.userId)}--${encodeURIComponent(o.orderNumber)}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  border: '1px solid #e5dce2',
                  borderRadius: 10,
                  padding: 16,
                  backgroundColor: '#fcfbfd',
                  textDecoration: 'none',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#6d3b47' }}>
                    ORDER {o.orderNumber}
                  </div>
                  <div style={{ fontSize: 14, color: '#1f181d', marginTop: 2 }}>
                    {o.address?.recipientName || '(no recipient)'} · {o.userId}
                  </div>
                  <div style={{ fontSize: 12, color: '#665b63', marginTop: 2 }}>
                    {o.placedAt} · {o.items.length} items · {o.paymentMethod}
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: '#1f181d', flexShrink: 0 }}>
                  {formatRupiah(o.total)}
                </div>
                <span
                  style={{
                    backgroundColor: stColor.bg,
                    color: stColor.fg,
                    fontWeight: 700,
                    fontSize: 12,
                    padding: '4px 12px',
                    borderRadius: 20,
                    flexShrink: 0,
                  }}
                >
                  {stLabel}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}