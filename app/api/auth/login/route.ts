import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, jsonOk, formatUserProfile } from '@/lib/auth/format';
import { getProfileWithToken } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.email ?? body.identifier ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');

    if (!identifier || !password) {
      return jsonError('Email dan password wajib diisi.', 400);
    }
    if (!identifier.includes('@')) {
      return jsonError('Silakan login menggunakan alamat email.', 400);
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });

    if (error || !data.user || !data.session) {
      return jsonError('Email atau password salah.', 401);
    }

    const { profile, error: profileError } = await getProfileWithToken(
      data.session.access_token,
      data.user.id
    );

    if (profileError) {
      return jsonError(`Gagal membaca profil: ${profileError.message}`, 500);
    }

    if (!profile) {
      return jsonError('Profil pengguna tidak ditemukan.', 404);
    }

    return jsonOk({ user: formatUserProfile(profile) });
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
