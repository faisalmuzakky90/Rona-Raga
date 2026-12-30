import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { formatAddress, jsonError, jsonOk, type AddressRow } from '@/lib/auth/format';
import { isValidAddress, isValidPostalCode } from '@/lib/address';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

const VALID_LABELS = new Set(['Home', 'Office', 'Other']);

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('addresses')
    .select('*')
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: true });

  if (error) {
    return jsonError(error.message, 500);
  }

  const rows = (data ?? []) as AddressRow[];
  const addresses = rows.map(formatAddress);
  const selectedAddressId =
    addresses.find(a => a.isSelected)?.id ?? addresses[0]?.id ?? '';

  return jsonOk({ addresses, selectedAddressId });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const payload = {
      recipientName: String(body.recipientName ?? '').trim(),
      phone: String(body.phone ?? '').trim(),
      street: String(body.street ?? '').trim(),
      kelurahan: String(body.kelurahan ?? '').trim(),
      kecamatan: String(body.kecamatan ?? '').trim(),
      city: String(body.city ?? '').trim(),
      province: String(body.province ?? '').trim(),
      postalCode: String(body.postalCode ?? '').trim(),
    };

    if (!isValidAddress(payload) || !isValidPostalCode(payload.postalCode)) {
      return jsonError('Semua kolom alamat wajib diisi dan kode pos harus 5 digit.', 400);
    }
    if (!isValidPhone(payload.phone)) {
      return jsonError('Format nomor HP penerima tidak valid.', 400);
    }

    const label = VALID_LABELS.has(body.label) ? body.label : 'Home';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    const { count } = await auth.supabase
      .from('addresses')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', auth.user.id);

    const shouldSelect = Boolean(body.isSelected) || (count ?? 0) === 0;

    if (shouldSelect) {
      await auth.supabase
        .from('addresses')
        .update({ is_selected: false })
        .eq('user_id', auth.user.id);
    }

    const { data, error } = await auth.supabase
      .from('addresses')
      .insert({
        user_id: auth.user.id,
        recipient_name: payload.recipientName,
        phone: normalizePhoneForSave(payload.phone),
        street: payload.street,
        kelurahan: payload.kelurahan,
        kecamatan: payload.kecamatan,
        city: payload.city,
        province: payload.province,
        postal_code: payload.postalCode,
        label,
        notes,
        is_selected: shouldSelect,
      })
      .select('*')
      .single<AddressRow>();

    if (error || !data) {
      return jsonError(error?.message || 'Gagal menambah alamat.', 400);
    }

    return jsonOk({ address: formatAddress(data) }, 201);
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
