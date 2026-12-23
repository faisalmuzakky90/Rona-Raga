'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminIndexPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/products');
  }, [router]);
  return (
    <div style={{ padding: 40, color: '#665b63', fontSize: 15 }}>
      Redirecting to products...
    </div>
  );
}