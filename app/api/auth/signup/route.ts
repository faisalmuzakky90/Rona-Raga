import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { jsonError, jsonOk, formatUserProfile } from '@/lib/auth/format';
import { isValidPhone, normalizePhoneForSave } from '@/lib/phone';
import { getProfileWithToken } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const username = String(body.username ?? '').trim();
    const name = String(body.name ?? username).trim();
    const rawPhone = String(body.phone ?? '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError('Email tidak valid.', 400);
    }
    if (password.length < 6) {
      return jsonError('Password minimal 6 karakter.', 400);
    }
    if (rawPhone && !isValidPhone(rawPhone)) {
      return jsonError('Format nomor HP tidak valid (contoh: +62 812 3456 7890).', 400);
    }

    const phone = rawPhone ? normalizePhoneForSave(rawPhone) : '';
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username || undefined,
          name,
          full_name: name,
          phone,
        },
      },
    });

    if (error) {
      return jsonError(error.message, 400);
    }
    if (!data.user) {
      return jsonError('Gagal membuat akun.', 500);
    }

    let formattedUser = null;
    if (data.session) {
      const { profile } = await getProfileWithToken(data.session.access_token, data.user.id);
      if (profile) {
        formattedUser = formatUserProfile(profile);
      }
    }

    return jsonOk(
      {
        user: formattedUser ?? {
          id: data.user.id,
          email,
          username,
          name,
          phone,
          dob: '',
          gender: '',
          memberSince: '',
          role: 'user' as const,
        },
        needsEmailConfirmation: !data.session,
      },
      201
    );
  } catch {
    return jsonError('Request body tidak valid.', 400);
  }
}
