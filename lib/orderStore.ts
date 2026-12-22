import type { Order, OrderStatus } from '@/context/StoreContext';

export interface AdminOrder extends Order {
  userId: string; // suffix key rr_orders_<userId>
}

const ORDERS_PREFIX = 'rr_orders_';

/** Scan semua akun, gabungkan order + userId */
export function getAllOrders(): AdminOrder[] {
  if (typeof window === 'undefined') return [];
  const result: AdminOrder[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(ORDERS_PREFIX)) continue;
      const userId = key.slice(ORDERS_PREFIX.length);
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) continue;
        parsed.forEach((o: any) => {
          result.push({
            ...o,
            userId,
            status: o.status ?? 'pending_payment',
            statusHistory:
              Array.isArray(o.statusHistory) && o.statusHistory.length > 0
                ? o.statusHistory
                : [{ status: 'pending_payment', at: o.placedAt ?? new Date().toISOString(), by: 'system' }],
          } as AdminOrder);
        });
      } catch {}
    }
  } catch {}
  return result.sort((a, b) => {
    const ta = a.updatedAt || a.placedAt || '';
    const tb = b.updatedAt || b.placedAt || '';
    return tb.localeCompare(ta);
  });
}

/** Update status order langsung di localStorage (dipakai admin lintas akun) */
export function updateOrderInStorage(
  userId: string,
  orderNumber: string,
  patch: Partial<Pick<Order, 'status' | 'trackingNumber' | 'courier'>>,
  meta?: { by?: string; note?: string }
): boolean {
  if (typeof window === 'undefined') return false;
  const key = `${ORDERS_PREFIX}${userId}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return false;
    const nowIso = new Date().toISOString();
    let changed = false;
    const next = parsed.map((o: any) => {
      if (o.orderNumber !== orderNumber) return o;
      changed = true;
      const history = Array.isArray(o.statusHistory) ? [...o.statusHistory] : [];
      if (patch.status && patch.status !== o.status) {
        history.push({
          status: patch.status,
          at: nowIso,
          by: meta?.by ?? 'admin',
          note: meta?.note,
        });
      }
      return {
        ...o,
        ...patch,
        status: patch.status ?? o.status ?? 'pending_payment',
        statusHistory: history,
        updatedAt: nowIso,
      };
    });
    if (changed) localStorage.setItem(key, JSON.stringify(next));
    return changed;
  } catch {
    return false;
  }
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Pending payment',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, { bg: string; fg: string }> = {
  pending_payment: { bg: '#f4e9c9', fg: '#8a6d1f' },
  paid: { bg: '#e3eef7', fg: '#2f5d8a' },
  processing: { bg: '#efe3f3', fg: '#6d3b8a' },
  shipped: { bg: '#e3f2e8', fg: '#2f7d5b' },
  delivered: { bg: '#dff0e5', fg: '#1f5d3f' },
  cancelled: { bg: '#f7e3e6', fg: '#a63d4b' },
};