import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { formatAddress, jsonError, jsonOk, type AddressRow } from '@/lib/auth/format';
import { isValidPostalCode } from '@/lib/address';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

const VALID_LABELS = new Set(['Home', 'Office', 'Other']);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  try {
    const body = await req.json();
    const updates: Record<string, string | boolean> = {};

    if (typeof body.recipientName === 'string') updates.recipient_name = body.recipientName.trim();
    if (typeof body.street === 'string') updates.street = body.street.trim();
    if (typeof body.kelurahan === 'string') updates.kelurahan = body.kelurahan.trim();
    if (typeof body.kecamatan === 'string') updates.kecamatan = body.kecamatan.trim();
    if (typeof body.city === 'string') updates.city = body.city.trim();
    if (typeof body.province === 'string') updates.province = body.province.trim();
    if (typeof body.notes === 'string') updates.notes = body.notes.trim();
    if (VALID_LABELS.has(body.label)) updates.label = body.label;

    if (typeof body.phone === 'string') {
      if (!isValidPhone(body.phone)) {
        return jsonError('Format nomor HP penerima tidak valid.', 400);
      }
      updates.phone = normalizePhoneForSave(body.phone);
    }

    if (typeof body.postalCode === 'string') {
      if (!isValidPostalCode(body.postalCode)) {
        return jsonError('Kode pos harus 5 digit.', 400);
      }
      updates.postal_code = body.postalCode.trim();
    }

    if (body.isSelected === true) {
      await auth.supabase
        .from('addresses')
        .update({ is_selected: false })
        .eq('user_id', auth.user.id);
      updates.is_selected = true;
    } else if (body.isSelected === false) {
      updates.is_selected = false;
    }

    if (Object.keys(updates).length === 0) {
      return jsonError('Tidak ada kolom alamat yang diperbarui.', 400);
    }

    const { data, error } = await auth.supabase
      .from('addresses')
      .update(updates)
      .eq('id', id)
      .eq('user_id', auth.user.id)
      .select('*')
      .maybeSingle<AddressRow>();

    if (error) {
      return jsonError(error.message, 400);
    }
    if (!data) {
      return jsonError('Alamat tidak ditemukan.', 404);
    }

    return jsonOk({ address: formatAddress(data) });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: deleted, error } = await auth.supabase
    .from('addresses')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .select('id, is_selected')
    .maybeSingle<{ id: string; is_selected: boolean }>();

  if (error) {
    return jsonError(error.message, 400);
  }
  if (!deleted) {
    return jsonError('Alamat tidak ditemukan.', 404);
  }

  // Match StoreContext behavior: if the selected address was deleted, select the first remaining one.
  if (deleted.is_selected) {
    const { data: nextAddr } = await auth.supabase
      .from('addresses')
      .select('id')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle<{ id: string }>();

    if (nextAddr) {
      await auth.supabase
        .from('addresses')
        .update({ is_selected: true })
        .eq('id', nextAddr.id)
        .eq('user_id', auth.user.id);
    }
  }

  return jsonOk({ deletedId: deleted.id });
}
