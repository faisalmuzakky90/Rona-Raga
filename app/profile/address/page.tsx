'use client';

import Link from 'next/link';
import { useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';
import { useStore, Address } from '@/context/StoreContext';
import { useToast } from '@/app/_components/StoreUX';
import { PROVINCES, isValidAddress, isValidPostalCode } from '@/lib/address';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

const emptyForm = {
  recipientName: '',
  phone: '',
  street: '',
  kelurahan: '',
  kecamatan: '',
  city: '',
  province: '',
  postalCode: '',
  label: 'Home' as 'Home' | 'Office' | 'Other',
  notes: '',
};

type FormState = typeof emptyForm;

export default function AddressesPage() {
  const { addresses, selectedAddressId, addAddress, updateAddress, removeAddress, selectAddress, user } = useStore();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    ...emptyForm,
    recipientName: user.name || '',
    phone: user.phone || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      recipientName: user.name || '',
      phone: user.phone || '',
    });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (a: Address) => {
    setEditingId(a.id);
    setForm({
      recipientName: a.recipientName,
      phone: a.phone,
      street: a.street,
      kelurahan: a.kelurahan,
      kecamatan: a.kecamatan,
      city: a.city,
      province: a.province,
      postalCode: a.postalCode,
      label: a.label,
      notes: a.notes || '',
    });
    setErrors({});
    setShowForm(true);
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.recipientName.trim()) e.recipientName = 'Recipient name is required.';
    if (!form.phone.trim()) e.phone = 'Phone number is required.';
    else if (!isValidPhone(form.phone)) e.phone = 'Please enter a valid phone number (e.g. +62 812 3456 7890).';
    if (!form.street.trim()) e.street = 'Street address is required.';
    if (!form.kelurahan.trim()) e.kelurahan = 'Kelurahan / Desa is required.';
    if (!form.kecamatan.trim()) e.kecamatan = 'Kecamatan is required.';
    if (!form.city.trim()) e.city = 'City / Regency is required.';
    if (!form.province.trim()) e.province = 'Province is required.';
    if (!isValidPostalCode(form.postalCode)) e.postalCode = 'Postal code must be 5 digits.';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const payload = {
      ...form,
      phone: normalizePhoneForSave(form.phone),
    };

    if (editingId) {
      updateAddress(editingId, payload);
      toast({ tone: 'success', title: 'Address updated', message: 'Your address has been saved.' });
    } else {
      addAddress(payload);
      toast({ tone: 'success', title: 'Address added', message: 'Your new address has been saved.' });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('Remove this address?')) return;
    removeAddress(id);
    toast({ tone: 'info', title: 'Address removed' });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="profile" showAccountNav />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader placeholder="Search beauty products" />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          <div style={{ fontSize: 16, color: '#665b63', marginBottom: 18 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link> /{' '}
            <Link href="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>My profile</Link> / Addresses
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 44, margin: '0 0 8px 0' }}>
                My addresses
              </h1>
              <p style={{ fontSize: 17, color: '#665b63', margin: 0 }}>
                Manage your delivery addresses.
              </p>
            </div>
            {!showForm && (
              <button
                onClick={openAdd}
                style={{
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  border: 'none',
                  borderRadius: 8,
                  padding: '12px 24px',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                + Add new address
              </button>
            )}
          </div>

          {showForm ? (
            <div style={{ border: '1px solid #e5dce2', borderRadius: 12, padding: '28px 32px', backgroundColor: '#fcfbfd' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 26, margin: '0 0 20px 0' }}>
                {editingId ? 'Edit address' : 'New address'}
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 22px' }}>
                {[
                  { key: 'recipientName', label: 'Recipient name', placeholder: 'Full name' },
                  { key: 'phone', label: 'Phone number', placeholder: '+62 812 3456 7890' },
                  { key: 'street', label: 'Street address', placeholder: 'Street, number, RT/RW, landmark', span: 2 },
                  { key: 'kelurahan', label: 'Kelurahan / Desa', placeholder: 'Kelurahan / Desa' },
                  { key: 'kecamatan', label: 'Kecamatan', placeholder: 'Kecamatan' },
                  { key: 'city', label: 'City / Regency', placeholder: 'Kota / Kabupaten' },
                  { key: 'postalCode', label: 'Postal code', placeholder: '12345' },
                ].map(f => (
                  <div key={f.key} style={{ gridColumn: f.span === 2 ? '1 / -1' : undefined }}>
                    <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>{f.label}</label>
                    <input
                      type="text"
                      value={(form as any)[f.key]}
                      onChange={e => {
                        setForm(prev => ({ ...prev, [f.key]: e.target.value }));
                        if (errors[f.key]) setErrors(prev => ({ ...prev, [f.key]: '' }));
                      }}
                      placeholder={f.placeholder}
                      style={{
                        width: '100%',
                        height: 46,
                        border: `1px solid ${errors[f.key] ? '#e7b3ba' : '#d9ccd3'}`,
                        borderRadius: 8,
                        padding: '0 12px',
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: 15,
                        color: '#1f181d',
                        boxSizing: 'border-box',
                      }}
                    />
                    {errors[f.key] && (
                      <div style={{ marginTop: 6, fontSize: 13, color: '#a63d4b' }}>{errors[f.key]}</div>
                    )}
                  </div>
                ))}

                <div>
                  <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>Province</label>
                  <select
                    value={form.province}
                    onChange={e => {
                      setForm(prev => ({ ...prev, province: e.target.value }));
                      if (errors.province) setErrors(prev => ({ ...prev, province: '' }));
                    }}
                    style={{
                      width: '100%',
                      height: 46,
                      border: `1px solid ${errors.province ? '#e7b3ba' : '#d9ccd3'}`,
                      borderRadius: 8,
                      padding: '0 12px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 15,
                      color: '#1f181d',
                      backgroundColor: '#fcfbfd',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="">Select province</option>
                    {PROVINCES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  {errors.province && (
                    <div style={{ marginTop: 6, fontSize: 13, color: '#a63d4b' }}>{errors.province}</div>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>Label</label>
                  <select
                    value={form.label}
                    onChange={e => setForm(prev => ({ ...prev, label: e.target.value as FormState['label'] }))}
                    style={{
                      width: '100%',
                      height: 46,
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '0 12px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 15,
                      color: '#1f181d',
                      backgroundColor: '#fcfbfd',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: 14, color: '#665b63', marginBottom: 6, display: 'block' }}>Notes (optional)</label>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="e.g. Gate code, landmark"
                    style={{
                      width: '100%',
                      height: 46,
                      border: '1px solid #d9ccd3',
                      borderRadius: 8,
                      padding: '0 12px',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 15,
                      color: '#1f181d',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                <button
                  onClick={handleSave}
                  style={{
                    backgroundColor: '#6d3b47',
                    color: '#fcfbfd',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px 24px',
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: 'pointer',
                  }}
                >
                  Save address
                </button>
                <button
                  onClick={() => { setShowForm(false); setEditingId(null); setErrors({}); }}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#6d3b47',
                    border: '1px solid #d9ccd3',
                    borderRadius: 8,
                    padding: '10px 24px',
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : addresses.length === 0 ? (
            <div style={{ backgroundColor: '#e5dce2', borderRadius: 12, padding: '48px 40px', textAlign: 'center' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 28, margin: '0 0 12px 0' }}>
                No addresses yet
              </h2>
              <p style={{ fontSize: 16, color: '#665b63', margin: '0 0 24px 0' }}>
                Add a delivery address to check out faster.
              </p>
              <button
                onClick={openAdd}
                style={{
                  backgroundColor: '#6d3b47',
                  color: '#fcfbfd',
                  border: 'none',
                  borderRadius: 8,
                  padding: '12px 28px',
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                + Add new address
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {addresses.map(a => {
                const isSelected = a.id === selectedAddressId;
                return (
                  <div
                    key={a.id}
                    style={{
                      border: `1px solid ${isSelected ? '#6d3b47' : '#e5dce2'}`,
                      borderRadius: 12,
                      padding: '20px 24px',
                      backgroundColor: isSelected ? '#f4eff3' : '#fcfbfd',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                          <span style={{ backgroundColor: '#e5dce2', color: '#6d3b47', fontWeight: 700, fontSize: 12, padding: '3px 10px', borderRadius: 20 }}>
                            {a.label}
                          </span>
                          {isSelected && (
                            <span style={{ backgroundColor: '#2f7d5b', color: '#fcfbfd', fontWeight: 700, fontSize: 12, padding: '3px 10px', borderRadius: 20 }}>
                              Selected
                            </span>
                          )}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 16, color: '#1f181d' }}>
                          {a.recipientName} · {a.phone}
                        </div>
                        <div style={{ fontSize: 14, color: '#665b63', marginTop: 4, lineHeight: 1.5 }}>
                          {a.street}
                          <br />
                          {a.kelurahan}, {a.kecamatan}, {a.city}
                          <br />
                          {a.province} {a.postalCode}
                          {a.notes ? <><br />Notes: {a.notes}</> : null}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                        {!isSelected && (
                          <button
                            onClick={() => selectAddress(a.id)}
                            style={{
                              backgroundColor: '#6d3b47',
                              color: '#fcfbfd',
                              border: 'none',
                              borderRadius: 8,
                              padding: '8px 16px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 13,
                              cursor: 'pointer',
                            }}
                          >
                            Set as selected
                          </button>
                        )}
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => openEdit(a)}
                            style={{
                              backgroundColor: 'transparent',
                              color: '#6d3b47',
                              border: '1px solid #d9ccd3',
                              borderRadius: 8,
                              padding: '8px 14px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 13,
                              cursor: 'pointer',
                            }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(a.id)}
                            style={{
                              backgroundColor: 'transparent',
                              color: '#a63d4b',
                              border: '1px solid #a63d4b',
                              borderRadius: 8,
                              padding: '8px 14px',
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              fontSize: 13,
                              cursor: 'pointer',
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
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