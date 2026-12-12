import { supabase } from '../lib/supabase';
import type { Database } from '../types/supabase';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];

export class ProfileRepository {
  /**
   * Fetches the current user's profile.
   */
  static async getCurrentProfile(userId: string): Promise<ProfileRow | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  /**
   * Idempotently creates or returns the user profile.
   */
  static async createProfile(profile: ProfileInsert): Promise<ProfileRow> {
    // Check if it already exists
    const existing = await this.getCurrentProfile(profile.id);
    if (existing) {
      return existing;
    }

    // If not, create or return idempotently to avoid concurrent insert races
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Updates a user profile.
   */
  static async updateProfile(userId: string, updates: ProfileUpdate): Promise<ProfileRow> {
    if (Object.keys(updates).length === 0) {
      return this.createProfile({ id: userId });
    }
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: userId, ...updates }, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
