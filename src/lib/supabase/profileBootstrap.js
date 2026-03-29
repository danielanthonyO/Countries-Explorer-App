import { supabase } from '@/lib/supabase/supabase';
import { fetchProfileRow, upsertProfileRow } from '@/lib/supabase/profileTable';

export const bootstrapProfile = async (user) => {
  if (!user?.id || !supabase) return null;

  try {
    const existing = await fetchProfileRow(user.id);
    if (existing) return existing;

    const fallbackName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      '';

    return await upsertProfileRow(user.id, {
      full_name: fallbackName,
      avatar_url: user.user_metadata?.avatar_url || '',
      updated_at: new Date().toISOString(),
    });
  } catch {
    return null;
  }
};
