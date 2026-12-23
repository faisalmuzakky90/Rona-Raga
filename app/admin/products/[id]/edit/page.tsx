'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PRODUCTS, Product, getAdminProducts } from '@/lib/products';
import { ProductForm } from '@/components/admin/ProductForm';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const adminList = getAdminProducts();
    const adminMatch = adminList.find(p => p.id === params?.id);
    const staticMatch = PRODUCTS.find(p => p.id === params?.id);
    setProduct(adminMatch || staticMatch || null);
    setMounted(true);
  }, [params?.id]);

  if (!mounted) {
    return <div style={{ padding: 40, color: '#665b63' }}>Loading...</div>;
  }

  if (!product) {
    return (
      <div>
        <div style={{ marginBottom: 20 }}>
          <Link href="/admin/products" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
            ← Back to products
          </Link>
        </div>
        <div style={{ padding: 40, textAlign: 'center', color: '#665b63' }}>
          Product not found.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link href="/admin/products" style={{ fontSize: 13, color: '#6d3b47', textDecoration: 'none' }}>
          ← Back to products
        </Link>
      </div>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 32, color: '#1f181d', margin: '0 0 24px 0' }}>
        Edit Product
      </h1>
      <ProductForm existing={product} />
    </div>
  );
}