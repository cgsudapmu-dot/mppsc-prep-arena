'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import type { Profile } from '@/types';

export function useAuth() {
  const { user, session, profile, loading, setAuth, setProfile, setLoading, reset } =
    useAuthStore();
  const { setLang, setTheme } = useUIStore();

  useEffect(() => {
    const supabase = createClient();

    const loadSession = async () => {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();
        setAuth(currentSession?.user ?? null, currentSession);

        if (currentSession?.user) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', currentSession.user.id)
            .single();
          if (data) {
            const p = data as Profile;
            setProfile(p);
            setLang(p.lang);
            setTheme(p.theme);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setAuth(newSession?.user ?? null, newSession);
      if (!newSession) {
        reset();
      }
    });

    return () => subscription.unsubscribe();
  }, [setAuth, setProfile, setLoading, reset, setLang, setTheme]);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    reset();
  };

  return { user, session, profile, loading, signOut };
}
