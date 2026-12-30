'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  PRODUCTS,
  Product,
  formatRupiah,
} from '@/lib/products';
import { useToast } from '@/app/_components/StoreUX';

export default function AdminProductsPage() {
  const { toast } = useToast();
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'archived'>('all');

  const loadProducts = async () => {
    try {
      const res = await fetch('/api/admin/products', { credentials: 'same-origin' });
      const json = await res.json();
      if (res.ok && json?.success && Array.isArray(json.data)) {
        setAdminProducts(json.data);
      }
    } catch {}
    setMounted(true);
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const merged: Product[] = adminProducts;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merged.filter(p => {
      const status = p.status || 'active';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
      );
    });
  }, [merged, query, statusFilter]);

  const handleDelete = async (p: Product) => {
    const isStatic = PRODUCTS.some(sp => sp.id === p.id);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
        method: isStatic ? 'PATCH' : 'DELETE',
        headers: isStatic ? { 'Content-Type': 'application/json' } : undefined,
        credentials: 'same-origin',
        body: isStatic ? JSON.stringify({ status: 'archived' }) : undefined,
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        toast({ tone: 'error', title: 'Action failed', message: json?.message || 'Could not update product.' });
        return;
      }
      await loadProducts();
      toast({
        tone: 'info',
        title: isStatic ? 'Archived' : 'Product deleted',
        message: `${p.brand} · ${p.name}`,
      });
    } catch {
      toast({ tone: 'error', title: 'Network error' });
    }
  };

  const handleRestore = async (p: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ status: 'active' }),
      });
      if (!res.ok) {
        toast({ tone: 'error', title: 'Restore failed' });
        return;
      }
      await loadProducts();
      toast({
        tone: 'success',
        title: 'Restored',
        message: `${p.brand} · ${p.name} is active again.`,
      });
    } catch {
      toast({ tone: 'error', title: 'Network error' });
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', margin: 0 }}>
            Products
          </h1>
          <div style={{ fontSize: 14, color: '#665b63', marginTop: 4 }}>
            {mounted ? `${merged.length} products total · ${adminProducts.length} from admin` : 'Loading...'}
          </div>
        </div>
        <Link
          href="/admin/products/new"
          style={{
            backgroundColor: '#1f181d',
            color: '#e4be44',
            borderRadius: 8,
            padding: '12px 22px',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            fontSize: 14,
            textDecoration: 'none',
          }}
        >
          + Add Product
        </Link>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by name, brand, or subcategory..."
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
            minWidth: 180,
            border: '1px solid #d9ccd3',
            borderRadius: 8,
            padding: '0 12px',
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 14,
            backgroundColor: '#fcfbfd',
          }}
        >
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {!mounted ? (
        <div style={{ padding: 40, color: '#665b63' }}>Loading products...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#665b63', fontSize: 16 }}>
          No products match.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(p => {
            const status = p.status || 'active';
            const isStatic = PRODUCTS.some(sp => sp.id === p.id);
            const statusStyle =
              status === 'active'
                ? { bg: '#dff0e5', fg: '#1f5d3f', label: 'Active' }
                : status === 'draft'
                  ? { bg: '#f4e9c9', fg: '#8a6d1f', label: 'Draft' }
                  : { bg: '#f7e3e6', fg: '#a63d4b', label: 'Archived' };
            return (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  border: '1px solid #e5dce2',
                  borderRadius: 10,
                  padding: 14,
                  backgroundColor: '#fcfbfd',
                }}
              >
                <div style={{ width: 64, height: 64, position: 'relative', borderRadius: 6, border: '1px solid #ece8e8', flexShrink: 0, overflow: 'hidden' }}>
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    style={{ objectFit: 'contain' }}
                    onError={e => {
                      const t = e.currentTarget as HTMLImageElement;
                      if (!t.src.endsWith('/images/product-img.png')) t.src = '/images/product-img.png';
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#665b63' }}>{p.brand}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#1f181d' }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: '#665b63' }}>
                    {p.category} · {p.subCategory} · {formatRupiah(p.price)} · stock {p.stock ?? '-'} · {p.volume}
                  </div>
                </div>
                <span
                  style={{
                    backgroundColor: statusStyle.bg,
                    color: statusStyle.fg,
                    fontWeight: 700,
                    fontSize: 12,
                    padding: '4px 10px',
                    borderRadius: 20,
                    flexShrink: 0,
                  }}
                >
                  {statusStyle.label}
                </span>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    style={{
                      border: '1px solid #d9ccd3',
                      borderRadius: 6,
                      padding: '8px 14px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#6d3b47',
                      textDecoration: 'none',
                    }}
                  >
                    Edit
                  </Link>
                  {status === 'archived' ? (
                    <button
                      onClick={() => handleRestore(p)}
                      style={{
                        backgroundColor: '#2f7d5b',
                        color: '#fcfbfd',
                        border: 'none',
                        borderRadius: 6,
                        padding: '8px 14px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Restore
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDelete(p)}
                      style={{
                        backgroundColor: 'transparent',
                        color: '#a63d4b',
                        border: '1px solid #e7b3ba',
                        borderRadius: 6,
                        padding: '8px 14px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {isStatic ? 'Archive' : 'Delete'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}