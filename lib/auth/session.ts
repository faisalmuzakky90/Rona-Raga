import { NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';

export type AppRole = 'user' | 'admin';

export interface AuthProfile {
  id: string;
  email: string;
  username: string | null;
  name: string;
  phone: string;
  dob: string;
  gender: string;
  role: AppRole;
  created_at: string;
}

export async function getProfileWithToken(accessToken: string, userId: string) {
  const { url, key } = getSupabaseEnv();
  const authedClient = createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });

  const { data, error } = await authedClient
    .from('profiles')
    .select('id, email, username, name, phone, dob, gender, role, created_at')
    .eq('id', userId)
    .maybeSingle<AuthProfile>();

  return { profile: data, error };
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, username, name, phone, dob, gender, role, created_at')
    .eq('id', user.id)
    .maybeSingle<AuthProfile>();

  return { user, profile, supabase };
}

export async function requireAuth() {
  const session = await getCurrentUser();
  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, message: 'Unauthorized. Silakan login terlebih dahulu.' },
        { status: 401 }
      ),
    };
  }
  return { ok: true as const, ...session };
}

export async function requireAdmin() {
  const auth = await requireAuth();
  if (!auth.ok) return auth;

  if (auth.profile?.role !== 'admin') {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, message: 'Forbidden. Akses khusus admin.' },
        { status: 403 }
      ),
    };
  }

  return auth;
}
