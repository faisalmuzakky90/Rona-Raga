import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { requireAuth } from '@/lib/auth/session';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { jsonError, jsonOk } from '@/lib/auth/format';

export async function DELETE() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return jsonError(
      'Hapus akun permanen membutuhkan SUPABASE_SERVICE_ROLE_KEY di .env.local (server only).',
      501
    );
  }

  try {
    const { url } = getSupabaseEnv();
    const adminClient = createSupabaseAdmin(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { error } = await adminClient.auth.admin.deleteUser(auth.user.id);
    if (error) {
      return jsonError(error.message, 500);
    }

    await auth.supabase.auth.signOut();
    return jsonOk({ message: 'Akun berhasil dihapus.' });
  } catch {
    return jsonError('Gagal menghapus akun.', 500);
  }
}
