import { supabase, isSupabaseConfigured } from './supabase';
import { SEED_ACTIVITIES } from '../data/seedActivities';

export async function fetchActivities() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: SEED_ACTIVITIES, fromFallback: true };
  }

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return { data: data || [], fromFallback: false };
}

export async function fetchActivityById(id) {
  if (!isSupabaseConfigured || !supabase) {
    const found = SEED_ACTIVITIES.find((item) => item.id === id) || null;
    return { data: found, fromFallback: true };
  }

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return { data, fromFallback: false };
}

export async function createActivity(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Yeni etkinlik eklemek için Supabase .env bağlantısını yapılandırmanız gerekir.');
  }

  const { data, error } = await supabase
    .from('activities')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteActivity(activityId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase bağlantısı aktif değil.');
  }

  const { error } = await supabase.from('activities').delete().eq('id', activityId);
  if (error) throw error;
}

export async function fetchUserInteractions(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { favoriteIds: [], likedIds: [] };
  }

  const [favRes, likeRes] = await Promise.all([
    supabase.from('favorites').select('activity_id').eq('user_id', userId),
    supabase.from('activity_likes').select('activity_id').eq('user_id', userId),
  ]);

  if (favRes.error) throw favRes.error;
  if (likeRes.error) throw likeRes.error;

  return {
    favoriteIds: (favRes.data || []).map((row) => row.activity_id),
    likedIds: (likeRes.data || []).map((row) => row.activity_id),
  };
}

export async function toggleFavorite({ userId, activityId, isCurrentlyFavorited }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Favori işlemi için Supabase bağlantısı gereklidir.');
  }

  if (isCurrentlyFavorited) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('activity_id', activityId);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase
    .from('favorites')
    .insert([{ user_id: userId, activity_id: activityId }]);
  if (error) throw error;
  return true;
}

export async function toggleLike({ userId, activityId, isCurrentlyLiked }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Beğeni işlemi için Supabase bağlantısı gereklidir.');
  }

  if (isCurrentlyLiked) {
    const { error } = await supabase
      .from('activity_likes')
      .delete()
      .eq('user_id', userId)
      .eq('activity_id', activityId);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase
    .from('activity_likes')
    .insert([{ user_id: userId, activity_id: activityId }]);
  if (error) throw error;
  return true;
}

export async function fetchUserFavoritesWithActivities(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];

  const { data, error } = await supabase
    .from('favorites')
    .select('id, created_at, activity:activities(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map((row) => row.activity).filter(Boolean);
}

export async function fetchUserOwnActivities(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchPersonalNotes(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];

  const { data, error } = await supabase
    .from('personal_notes')
    .select('*')
    .eq('user_id', userId)
    .order('session_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createPersonalNote(payload) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Not kaydetmek için Supabase bağlantısı gereklidir.');
  }

  const { data, error } = await supabase
    .from('personal_notes')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deletePersonalNote(noteId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase bağlantısı aktif değil.');
  }

  const { error } = await supabase.from('personal_notes').delete().eq('id', noteId);
  if (error) throw error;
}
