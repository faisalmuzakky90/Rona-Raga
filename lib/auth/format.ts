import { NextResponse } from 'next/server';
import type { AuthProfile } from '@/lib/auth/session';

export interface AddressRow {
  id: string;
  user_id: string;
  recipient_name: string;
  phone: string;
  street: string;
  kelurahan: string;
  kecamatan: string;
  city: string;
  province: string;
  postal_code: string;
  label: 'Home' | 'Office' | 'Other';
  notes: string;
  is_selected: boolean;
  created_at: string;
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export function formatMemberSince(isoDate?: string | null): string {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatUserProfile(profile: AuthProfile) {
  return {
    id: profile.id,
    email: profile.email,
    username: profile.username ?? '',
    name: profile.name ?? '',
    phone: profile.phone ?? '',
    dob: profile.dob ?? '',
    gender: profile.gender ?? '',
    memberSince: formatMemberSince(profile.created_at),
    role: profile.role,
  };
}

export function formatAddress(row: AddressRow) {
  return {
    id: row.id,
    recipientName: row.recipient_name,
    phone: row.phone,
    street: row.street,
    kelurahan: row.kelurahan,
    kecamatan: row.kecamatan,
    city: row.city,
    province: row.province,
    postalCode: row.postal_code,
    label: row.label,
    notes: row.notes || '',
    isSelected: row.is_selected,
  };
}
