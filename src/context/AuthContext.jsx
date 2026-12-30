import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured, translateAuthError } from '../lib/supabase';

const AuthContext = createContext(null);

function extractFallbackProfile(user) {
  if (!user) return null;
  return {
    id: user.id,
    full_name:
      user.user_metadata?.full_name ||
      user.email?.split('@')[0] ||
      'RehberKutu Kullanıcısı',
    title: user.user_metadata?.title || 'PDR Öğrencisi',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setProfile(null);
      return;
    }

    const fallback = extractFallbackProfile(authUser);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, title')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error || !data) {
        setProfile(fallback);
      } else {
        setProfile(data);
      }
    } catch {
      setProfile(fallback);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadProfile(currentUser).finally(() => {
          if (isMounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        loadProfile(currentUser);
      } else {
        setProfile(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signUp = async ({ email, password, fullName, title }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase bağlantısı yapılandırılmamış. Lütfen .env dosyanıza VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ekleyin.'
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          title: title.trim(),
        },
      },
    });

    if (error) {
      throw new Error(translateAuthError(error.message));
    }

    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase bağlantısı yapılandırılmamış. Lütfen .env dosyanıza VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ekleyin.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(translateAuthError(error.message));
    }

    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(translateAuthError(error.message));
    }
    setUser(null);
    setProfile(null);
  };

  const value = {
    user,
    profile,
    loading,
    isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
