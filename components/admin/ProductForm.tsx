'use client';

import { useState } from 'react';
import {
  ProductFormValues,
  EMPTY_PRODUCT_FORM,
  validateProductForm,
  formValuesToProduct,
  productToFormValues,
} from '@/lib/adminValidation';
import { Product } from '@/lib/products';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useToast } from '@/app/_components/StoreUX';

export function ProductForm({ existing }: { existing?: Product }) {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState<ProductFormValues>(
    existing ? productToFormValues(existing) : { ...EMPTY_PRODUCT_FORM }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const setField = (key: keyof ProductFormValues, val: string) => {
    setValues(prev => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProductForm(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast({ tone: 'error', title: 'Please fix the errors', message: 'Some fields need attention.' });
      return;
    }

    const product = formValuesToProduct(values);
    const url = existing
      ? `/api/admin/products/${encodeURIComponent(existing.id)}`
      : '/api/admin/products';

    try {
      const res = await fetch(url, {
        method: existing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(product),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast({
          tone: 'error',
          title: 'Failed to save product',
          message: json?.message || 'Please check your inputs.',
        });
        return;
      }

      toast({
        tone: 'success',
        title: existing ? 'Product updated' : 'Product added',
        message: `${product.brand} · ${product.name}`,
      });
      router.push('/admin/products');
    } catch {
      toast({ tone: 'error', title: 'Network error while saving product' });
    }
  };

  const inputStyle = (key: string) => ({
    width: '100%',
    height: 42,
    border: `1px solid ${errors[key] ? '#e7b3ba' : '#d9ccd3'}`,
    borderRadius: 8,
    padding: '0 12px',
    fontFamily: "'Montserrat', sans-serif",
    fontSize: 14,
    color: '#1f181d',
    boxSizing: 'border-box' as const,
  });

  const labelStyle = { fontSize: 13, color: '#665b63', marginBottom: 6, display: 'block' as const };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Basic */}
        <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 16px 0' }}>Basic info</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px' }}>
            <div>
              <label style={labelStyle}>Product name *</label>
              <input value={values.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. 10% Niacinamide Serum" style={inputStyle('name')} />
              {errors.name && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.name}</div>}
            </div>
            <div>
              <label style={labelStyle}>Brand *</label>
              <input value={values.brand} onChange={e => setField('brand', e.target.value)} placeholder="e.g. SKINTIFIC" style={inputStyle('brand')} />
              {errors.brand && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.brand}</div>}
            </div>
            <div>
              <label style={labelStyle}>Category *</label>
              <select value={values.category} onChange={e => setField('category', e.target.value)} style={{ ...inputStyle('category'), backgroundColor: '#fcfbfd' }}>
                <option value="skincare">Skincare</option>
                <option value="makeup">Makeup</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Subcategory *</label>
              <input value={values.subCategory} onChange={e => setField('subCategory', e.target.value)} placeholder="e.g. Face Serum, Moisturizer" style={inputStyle('subCategory')} />
              {errors.subCategory && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.subCategory}</div>}
            </div>
            <div>
              <label style={labelStyle}>Volume *</label>
              <input value={values.volume} onChange={e => setField('volume', e.target.value)} placeholder="e.g. 20 ml" style={inputStyle('volume')} />
              {errors.volume && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.volume}</div>}
            </div>
            <div>
              <label style={labelStyle}>Shade (optional)</label>
              <input value={values.shade} onChange={e => setField('shade', e.target.value)} placeholder="e.g. 001 Abyss" style={inputStyle('shade')} />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 16px 0' }}>Pricing & stock</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px' }}>
            <div>
              <label style={labelStyle}>Price (Rp) *</label>
              <input type="number" value={values.price} onChange={e => setField('price', e.target.value)} placeholder="117000" style={inputStyle('price')} />
              {errors.price && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.price}</div>}
            </div>
            <div>
              <label style={labelStyle}>Original price (optional)</label>
              <input type="number" value={values.originalPrice} onChange={e => setField('originalPrice', e.target.value)} placeholder="195000" style={inputStyle('originalPrice')} />
              {errors.originalPrice && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.originalPrice}</div>}
            </div>
            <div>
              <label style={labelStyle}>Discount (optional)</label>
              <input value={values.discount} onChange={e => setField('discount', e.target.value)} placeholder="auto from original price" style={inputStyle('discount')} />
            </div>
            <div>
              <label style={labelStyle}>Stock *</label>
              <input type="number" value={values.stock} onChange={e => setField('stock', e.target.value)} placeholder="0" style={inputStyle('stock')} />
              {errors.stock && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.stock}</div>}
            </div>
            <div>
              <label style={labelStyle}>Status *</label>
              <select value={values.status} onChange={e => setField('status', e.target.value)} style={{ ...inputStyle('status'), backgroundColor: '#fcfbfd' }}>
                <option value="active">Active (visible in store)</option>
                <option value="draft">Draft (hidden)</option>
                <option value="archived">Archived (hidden)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Details */}
        <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 24, backgroundColor: '#fcfbfd' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 16px 0' }}>Details</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Description</label>
              <textarea value={values.description} onChange={e => setField('description', e.target.value)} rows={3} style={{ ...inputStyle('description'), height: 'auto', padding: 10 }} />
            </div>
            <div>
              <label style={labelStyle}>Benefits (one per line)</label>
              <textarea value={values.benefits} onChange={e => setField('benefits', e.target.value)} rows={3} placeholder="Hyaluronic Acid, menghidrasi kulit" style={{ ...inputStyle('benefits'), height: 'auto', padding: 10 }} />
            </div>
            <div>
              <label style={labelStyle}>How to use (one per line)</label>
              <textarea value={values.howToUse} onChange={e => setField('howToUse', e.target.value)} rows={3} placeholder="Bersihkan wajah, lalu gunakan toner." style={{ ...inputStyle('howToUse'), height: 'auto', padding: 10 }} />
            </div>
            <div>
              <label style={labelStyle}>Ingredients</label>
              <textarea value={values.ingredients} onChange={e => setField('ingredients', e.target.value)} rows={2} style={{ ...inputStyle('ingredients'), height: 'auto', padding: 10 }} />
            </div>
          </div>
        </section>
      </div>

      {/* Preview + image */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 96 }}>
        <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 20, backgroundColor: '#fcfbfd' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 12px 0' }}>Image</h2>
          <label style={labelStyle}>Image URL or /path</label>
          <input
            value={values.image}
            onChange={e => setField('image', e.target.value)}
            placeholder="/images/product-img.png or https://..."
            style={inputStyle('image')}
          />
          {errors.image && <div style={{ marginTop: 4, fontSize: 12, color: '#a63d4b' }}>{errors.image}</div>}
          <div style={{ marginTop: 14, height: 180, position: 'relative', border: '1px solid #ece8e8', borderRadius: 8, overflow: 'hidden', backgroundColor: '#f4eff3' }}>
            <Image
              src={values.image || '/images/product-img.png'}
              alt="preview"
              fill
              style={{ objectFit: 'contain', padding: 10 }}
            />
          </div>
        </section>

        <section style={{ border: '1px solid #e5dce2', borderRadius: 10, padding: 20, backgroundColor: '#fcfbfd' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, margin: '0 0 12px 0' }}>Preview card</h2>
          <div style={{ border: '1px solid #ece8e8', borderRadius: 10, padding: 12, backgroundColor: '#fcfbfd' }}>
            <div style={{ position: 'relative', width: '100%', height: 160, marginBottom: 10 }}>
              <Image
                src={values.image || '/images/product-img.png'}
                alt={values.name || 'preview'}
                fill
                style={{ objectFit: 'contain' }}
              />
            </div>
            <div style={{ fontWeight: 600, fontSize: 18, color: '#1f181d' }}>{values.brand || 'Brand'}</div>
            <div style={{ fontSize: 15, color: '#1f181d', marginBottom: 8 }}>
              {(values.name || 'Product name').slice(0, 26)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 18, color: '#6d3b47' }}>
                Rp{Number(values.price || 0).toLocaleString('id-ID')}
              </span>
              <span style={{ fontSize: 12, color: '#8c8484', border: '1px solid #ece8e8', borderRadius: 10, padding: '2px 8px' }}>
                {values.volume || '—'}
              </span>
            </div>
          </div>
        </section>

        <button
          type="submit"
          style={{
            width: '100%',
            height: 48,
            backgroundColor: '#1f181d',
            color: '#e4be44',
            border: 'none',
            borderRadius: 8,
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          {existing ? 'Save changes' : 'Add product'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/products')}
          style={{
            width: '100%',
            height: 44,
            backgroundColor: 'transparent',
            color: '#6d3b47',
            border: '1px solid #d9ccd3',
            borderRadius: 8,
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}