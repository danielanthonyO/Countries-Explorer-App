import { bootstrapProfile } from '@/lib/supabase/profileBootstrap';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/supabase';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const bootstrappedForUser = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const runBootstrap = (nextUser) => {
      if (!nextUser?.id) return;
      if (bootstrappedForUser.current === nextUser.id) return;
      bootstrappedForUser.current = nextUser.id;
      void bootstrapProfile(nextUser);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      runBootstrap(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);

      if (event === 'SIGNED_OUT') {
        bootstrappedForUser.current = null;
        return;
      }

      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
        runBootstrap(nextSession?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  };

  const value = useMemo(
    () => ({ session, user, loading, signOut, isSupabaseConfigured }),
    [session, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
