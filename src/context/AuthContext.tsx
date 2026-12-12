import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { ProfileRepository } from '@/repositories/ProfileRepository';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  provider?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; phone?: string; password: string }) => Promise<any>;
  logout: () => Promise<void>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateUserProfile: (updates: { name?: string; email?: string; phone?: string; avatar?: string }) => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Clean up legacy mock session key safely without affecting other data
const LEGACY_SESSION_KEY = 'globetrotter_session';

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string; contentType: string } {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const contentType = mimeMatch ? mimeMatch[1] : 'image/png';
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: contentType }), ext, contentType };
}

async function resolveAvatarUrl(avatarPath?: string | null): Promise<string | undefined> {
  if (!avatarPath) return undefined;
  if (
    avatarPath.startsWith('http://') ||
    avatarPath.startsWith('https://') ||
    avatarPath.startsWith('data:') ||
    avatarPath.startsWith('/')
  ) {
    return avatarPath;
  }
  const { data, error } = await supabase.storage
    .from('avatars')
    .createSignedUrl(avatarPath, 60 * 60 * 24);
  if (error) {
    console.warn('Failed to create signed avatar URL:', error.message);
    return undefined;
  }
  return data?.signedUrl || undefined;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const handleSessionUser = useCallback(async (authUser: any) => {
    try {
      // Idempotently create or load profile.
      // Fallback to user_metadata only for creation if it doesn't exist yet.
      const profile = await ProfileRepository.createProfile({
        id: authUser.id,
        name: authUser.user_metadata?.name || null,
        email: authUser.email || null,
        phone: authUser.user_metadata?.phone || null,
      });

      const resolvedAvatar = await resolveAvatarUrl(profile.avatar_url);

      setUser({
        id: profile.id,
        name: profile.name || authUser.user_metadata?.name || '',
        email: profile.email || authUser.email || '',
        phone: profile.phone || undefined,
        avatar: resolvedAvatar,
        provider: authUser.app_metadata?.provider || 'email',
      });
    } catch (err) {
      console.error('Error handling session user profile:', err);
      // Even if profile fetch fails, they are authenticated, but we might lack profile details.
      setUser({
        id: authUser.id,
        name: authUser.user_metadata?.name || 'User',
        email: authUser.email || '',
        phone: authUser.user_metadata?.phone,
        provider: authUser.app_metadata?.provider || 'email',
      });
    }
  }, []);

  // Initialize session
  useEffect(() => {
    // Remove legacy mock session if it exists to prevent conflict
    localStorage.removeItem(LEGACY_SESSION_KEY);

    let mounted = true;

    async function loadSession() {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        if (session?.user) {
          await handleSessionUser(session.user);
        } else {
          if (mounted) setUser(null);
        }
      } catch (err) {
        console.error('Failed to load session:', err);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'PASSWORD_RECOVERY') {
        if (session?.user) {
          await handleSessionUser(session.user);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [handleSessionUser]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signup = useCallback(async (data: { name: string; email: string; phone?: string; password: string }) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          phone: data.phone,
        }
      }
    });

    if (error) throw error;
    
    return authData;
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  }, []);

  const sendPasswordResetEmail = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!user?.email) {
      throw new Error('No active email session found.');
    }
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });
    if (verifyError) {
      throw new Error('Current password is incorrect.');
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) throw updateError;
  }, [user?.email]);

  const updateUserProfile = useCallback(
    async (updates: { name?: string; email?: string; phone?: string; avatar?: string }): Promise<AuthUser | null> => {
      if (!user) return null;

      let avatarPath: string | undefined;
      let resolvedAvatar = user.avatar;

      if (updates.avatar && updates.avatar.startsWith('data:')) {
        const { blob, ext, contentType } = dataUrlToBlob(updates.avatar);
        const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, blob, { contentType, upsert: true });
        if (uploadError) throw uploadError;
        avatarPath = filePath;
        resolvedAvatar = (await resolveAvatarUrl(filePath)) || updates.avatar;
      } else if (updates.avatar !== undefined) {
        avatarPath = updates.avatar;
        resolvedAvatar = await resolveAvatarUrl(updates.avatar);
      }

      const profileUpdates: { name?: string | null; email?: string | null; phone?: string | null; avatar_url?: string | null } = {};
      if (updates.name !== undefined) profileUpdates.name = updates.name || null;
      if (updates.email !== undefined) profileUpdates.email = updates.email || null;
      if (updates.phone !== undefined) profileUpdates.phone = updates.phone || null;
      if (avatarPath !== undefined) profileUpdates.avatar_url = avatarPath;

      const updatedRow = await ProfileRepository.updateProfile(user.id, profileUpdates);
      const nextUser: AuthUser = {
        id: updatedRow.id,
        name: updatedRow.name || '',
        email: updatedRow.email || '',
        phone: updatedRow.phone || undefined,
        avatar: resolvedAvatar,
        provider: user.provider || 'email',
      };
      setUser(nextUser);
      return nextUser;
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      loading,
      loginWithEmail,
      signup,
      logout,
      sendPasswordResetEmail,
      updatePassword,
      changePassword,
      updateUserProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
