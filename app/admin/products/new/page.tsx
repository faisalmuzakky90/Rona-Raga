'use client';

import Link from 'next/link';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link href="/admin/products" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
          ← Back to products
        </Link>
      </div>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', margin: '0 0 24px 0' }}>
        Add Product
      </h1>
      <ProductForm />
    </div>
  );
}