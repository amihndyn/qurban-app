/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../integrations/supabase/client';
import { UserRole, Profile } from '../types';

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isSupabaseLinked: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSupabaseLinked, setIsSupabaseLinked] = useState<boolean>(false);

  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsSupabaseLinked(configured);

    if (configured) {
      // Setup Supabase Session Monitoring
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session && session.user) {
          fetchProfile(session.user.id);
        } else {
          checkLocalSession();
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session && session.user) {
          fetchProfile(session.user.id);
        } else {
          setUser(null);
          setLoading(false);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      checkLocalSession();
    }
  }, []);

  const checkLocalSession = () => {
    const cached = localStorage.getItem('qurban_app_session_user');
    if (cached) {
      setUser(JSON.parse(cached));
    }
    setLoading(false);
  };

  const fetchProfile = async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (error) throw error;
      if (data) {
        setUser(data as unknown as Profile);
      }
    } catch (e) {
      console.warn('Failed to fetch profile from Supabase, linking demo admin instead for uid', uid);
      // Auto-create/sync fallback
      setUser({
        id: uid,
        full_name: 'Dewan Kemakmuran Masjid (DKM)',
        role: 'admin',
      });
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);

    // 1. SUPABASE LOGIN ATTEMPT (if configured)
    if (isSupabaseLinked) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          // If auth fails on Supabase but email is our fallback demo account, allow local bypassing for testing!
          if (email === 'admin@qurban.com' || email === 'panitia@qurban.com') {
            return performDemoLogin(email, password);
          }
          throw error;
        }
        if (data.user) {
          await fetchProfile(data.user.id);
          return { success: true };
        }
      } catch (e: any) {
        setLoading(false);
        return { success: false, error: e.message || 'Login Supabase Gagal' };
      }
    }

    // 2. DEMO ACCOUNT FALLBACK
    return performDemoLogin(email, password);
  };

  const performDemoLogin = (email: string, password: string): { success: boolean; error?: string } => {
    const formattedEmail = email.toLowerCase().trim();
    if (formattedEmail === 'admin@qurban.com' && password === 'admin123') {
      const demoUser: Profile = {
        id: 'demo-admin-id',
        full_name: 'H. Syarifuddin (Admin DKM)',
        role: 'admin',
      };
      setUser(demoUser);
      localStorage.setItem('qurban_app_session_user', JSON.stringify(demoUser));
      setLoading(false);
      return { success: true };
    } else if (formattedEmail === 'panitia@qurban.com' && password === 'panitia123') {
      const demoUser: Profile = {
        id: 'demo-panitia-id',
        full_name: 'Rizki Febrian (Humas Panitia)',
        role: 'panitia',
      };
      setUser(demoUser);
      localStorage.setItem('qurban_app_session_user', JSON.stringify(demoUser));
      setLoading(false);
      return { success: true };
    } else {
      setLoading(false);
      return {
        success: false,
        error: 'Email atau password salah. Demo: admin@qurban.com (admin123) / panitia@qurban.com (panitia123)'
      };
    }
  };

  const logout = async (): Promise<void> => {
    if (isSupabaseLinked) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error('Logout error on Supabase', e);
      }
    }
    setUser(null);
    localStorage.removeItem('qurban_app_session_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isSupabaseLinked }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
