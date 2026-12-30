import { createClient } from '@/lib/supabase/server';
import { jsonError, jsonOk } from '@/lib/auth/format';

export async function POST() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return jsonError(error.message, 500);
    }

    return jsonOk({ message: 'Berhasil logout.' });
  } catch {
    return jsonError('Gagal logout.', 500);
  }
}
