import { supabase } from '@/lib/supabase/supabase';

const normalizeProfile = (row) => {
  if (!row) return null;
  return {
    id: row.id || null,
    user_id: row.id || null,
    username: '',
    display_name: row.full_name || '',
    full_name: row.full_name || '',
    bio: '',
    avatar_url: row.avatar_url || '',
    created_at: row.created_at || null,
    updated_at: row.updated_at || null,
    raw: row,
  };
};

export const fetchProfileRow = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return normalizeProfile(data);
};

export const upsertProfileRow = async (userId, payload) => {
  const row = {
    id: userId,
    full_name: payload.full_name || payload.display_name || '',
    avatar_url: payload.avatar_url || '',
    updated_at: payload.updated_at || new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(row, { onConflict: 'id' })
    .select('id, full_name, avatar_url, created_at, updated_at')
    .single();

  if (error) throw error;
  return normalizeProfile(data);
};
