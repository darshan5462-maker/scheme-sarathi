import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  checkIsAdmin,
  fetchUserProfile,
  upsertUserProfile,
} from '@/services/schemeService';
import type { UserProfile } from '@/types/scheme';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isPreviewMode: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveProfile: (partial: Partial<UserProfile>) => Promise<UserProfile>;
  enterPreviewSession: (asAdmin?: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PREVIEW_USER_KEY = 'schemesarathi_preview_session';

const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'local-guest',
  full_name: '',
  preferred_language: 'en',
  age: null,
  age_range: null,
  state: 'Karnataka',
  district: null,
  occupation: null,
  education_level: null,
  income_range: null,
  annual_income_inr: null,
  gender: null,
  social_category: null,
  bpl_card_holder: null,
  is_farmer: null,
  is_student: null,
  has_disability: null,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfileAndRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      const localProfile = await fetchUserProfile(null);
      setProfile(localProfile || DEFAULT_GUEST_PROFILE);
      setIsAdmin(false);
      return;
    }

    const [loadedProfile, adminFlag] = await Promise.all([
      fetchUserProfile(currentUser.id).catch(() => null),
      checkIsAdmin(currentUser.id),
    ]);

    setProfile(
      loadedProfile || {
        ...DEFAULT_GUEST_PROFILE,
        id: currentUser.id,
        full_name: (currentUser.user_metadata?.full_name as string) || '',
      }
    );
    setIsAdmin(adminFlag);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        try {
          const previewRaw = localStorage.getItem(PREVIEW_USER_KEY);
          if (previewRaw) {
            const parsed = JSON.parse(previewRaw) as { email: string; isAdmin: boolean };
            setUser({ id: 'local-guest', email: parsed.email } as User);
            setIsAdmin(Boolean(parsed.isAdmin));
          }
          const localProf = await fetchUserProfile(null);
          if (mounted) setProfile(localProf || DEFAULT_GUEST_PROFILE);
        } finally {
          if (mounted) setLoading(false);
        }
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      setUser(session?.user ?? null);
      await loadProfileAndRole(session?.user ?? null);
      if (mounted) setLoading(false);
    }

    init();

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        void loadProfileAndRole(session?.user ?? null);
      });
      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, [loadProfileAndRole]);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured. Use Preview Mode or configure .env.local.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured. Use Preview Mode or configure .env.local.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, preferred_language: 'en' },
      },
    });
    return {
      error: error ? error.message : null,
      needsConfirmation: Boolean(data.user && !data.session),
    };
  };

  const sendPasswordReset = async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem(PREVIEW_USER_KEY);
      setUser(null);
      setIsAdmin(false);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  };

  const enterPreviewSession = async (asAdmin = false) => {
    if (isSupabaseConfigured) return;
    const email = asAdmin ? 'admin.preview@schemesarathi.local' : 'citizen.preview@schemesarathi.local';
    localStorage.setItem(PREVIEW_USER_KEY, JSON.stringify({ email, isAdmin: asAdmin }));
    setUser({ id: 'local-guest', email } as User);
    setIsAdmin(asAdmin);
    const localProf = await fetchUserProfile(null);
    setProfile(localProf || { ...DEFAULT_GUEST_PROFILE, full_name: asAdmin ? 'Preview Admin' : 'Asha Citizen' });
  };

  const refreshProfile = async () => {
    await loadProfileAndRole(user);
  };

  const saveProfile = async (partial: Partial<UserProfile>) => {
    const base = profile || DEFAULT_GUEST_PROFILE;
    const merged: UserProfile = {
      ...base,
      ...partial,
      id: user?.id || 'local-guest',
    };
    const saved = await upsertUserProfile(merged);
    setProfile(saved);
    return saved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        isPreviewMode: !isSupabaseConfigured,
        signIn,
        signUp,
        sendPasswordReset,
        signOut,
        refreshProfile,
        saveProfile,
        enterPreviewSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
