import { NextRequest } from 'next/server';
import { requireAuth, type AuthProfile } from '@/lib/auth/session';
import { jsonError, jsonOk, formatUserProfile } from '@/lib/auth/format';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  if (!auth.profile) {
    return jsonError('Profil pengguna tidak ditemukan.', 404);
  }

  return jsonOk({ user: formatUserProfile(auth.profile) });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const updates: Record<string, string | null> = {};

    if (typeof body.name === 'string') updates.name = body.name.trim();
    if (typeof body.dob === 'string') updates.dob = body.dob.trim();
    if (typeof body.gender === 'string') updates.gender = body.gender.trim();

    if (typeof body.username === 'string') {
      const trimmed = body.username.trim();
      updates.username = trimmed || null;
    }

    if (typeof body.phone === 'string') {
      const rawPhone = body.phone.trim();
      if (rawPhone && !isValidPhone(rawPhone)) {
        return jsonError('Format nomor HP tidak valid.', 400);
      }
      updates.phone = rawPhone ? normalizePhoneForSave(rawPhone) : '';
    }

    if (Object.keys(updates).length === 0) {
      return jsonError('Tidak ada field profil yang diperbarui.', 400);
    }

    const { data, error } = await auth.supabase
      .from('profiles')
      .update(updates)
      .eq('id', auth.user.id)
      .select('id, email, username, name, phone, dob, gender, role, created_at')
      .single<AuthProfile>();

    if (error || !data) {
      return jsonError(error?.message || 'Gagal memperbarui profil.', 400);
    }

    return jsonOk({ user: formatUserProfile(data) });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
