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
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is no rows returned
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

    // If not, create it
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Updates a user profile.
   */
  static async updateProfile(userId: string, updates: ProfileUpdate): Promise<ProfileRow> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
