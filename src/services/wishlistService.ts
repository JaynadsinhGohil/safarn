import type { WishlistState } from '@/types';
import { supabase } from '@/lib/supabase';

const WISHLIST_KEY = 'globetrotter_wishlist';

const getLocalWishlist = (): WishlistState => {
  try {
    const data = localStorage.getItem(WISHLIST_KEY);
    return data ? JSON.parse(data) : { destinations: [], activities: [] };
  } catch {
    return { destinations: [], activities: [] };
  }
};

const saveLocalWishlist = (wishlist: WishlistState): void => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
};

export const wishlistService = {
  get(): WishlistState {
    return getLocalWishlist();
  },

  async fetchForUser(userId: string): Promise<WishlistState> {
    try {
      const { data, error } = await supabase
        .from('wishlists')
        .select('item_type, item_id')
        .eq('user_id', userId);

      if (error) throw error;

      const remote: WishlistState = {
        destinations: (data || []).filter((r) => r.item_type === 'destination').map((r) => r.item_id),
        activities: (data || []).filter((r) => r.item_type === 'activity').map((r) => r.item_id),
      };

      // Merge any items saved locally before login into Postgres
      const local = getLocalWishlist();
      const missingDests = local.destinations.filter((id) => !remote.destinations.includes(id));
      const missingActs = local.activities.filter((id) => !remote.activities.includes(id));

      if (missingDests.length > 0 || missingActs.length > 0) {
        const inserts = [
          ...missingDests.map((item_id) => ({ user_id: userId, item_type: 'destination' as const, item_id })),
          ...missingActs.map((item_id) => ({ user_id: userId, item_type: 'activity' as const, item_id })),
        ];
        await supabase.from('wishlists').upsert(inserts, { onConflict: 'user_id,item_type,item_id' });
        remote.destinations.push(...missingDests);
        remote.activities.push(...missingActs);
      }

      saveLocalWishlist(remote);
      return remote;
    } catch (err) {
      console.warn('Wishlist Supabase sync fallback:', err);
      return getLocalWishlist();
    }
  },

  toggleDestination(id: string, userId?: string): WishlistState {
    const w = getLocalWishlist();
    const exists = w.destinations.includes(id);
    const updated: WishlistState = {
      ...w,
      destinations: exists ? w.destinations.filter((d) => d !== id) : [...w.destinations, id],
    };
    saveLocalWishlist(updated);

    if (userId) {
      const op = exists
        ? supabase.from('wishlists').delete().eq('user_id', userId).eq('item_type', 'destination').eq('item_id', id)
        : supabase.from('wishlists').upsert(
            { user_id: userId, item_type: 'destination', item_id: id },
            { onConflict: 'user_id,item_type,item_id' }
          );
      void op.then(({ error }) => {
        if (error) console.warn('Failed to sync wishlist destination:', error.message);
      });
    }

    return updated;
  },

  toggleActivity(id: string, userId?: string): WishlistState {
    const w = getLocalWishlist();
    const exists = w.activities.includes(id);
    const updated: WishlistState = {
      ...w,
      activities: exists ? w.activities.filter((a) => a !== id) : [...w.activities, id],
    };
    saveLocalWishlist(updated);

    if (userId) {
      const op = exists
        ? supabase.from('wishlists').delete().eq('user_id', userId).eq('item_type', 'activity').eq('item_id', id)
        : supabase.from('wishlists').upsert(
            { user_id: userId, item_type: 'activity', item_id: id },
            { onConflict: 'user_id,item_type,item_id' }
          );
      void op.then(({ error }) => {
        if (error) console.warn('Failed to sync wishlist activity:', error.message);
      });
    }

    return updated;
  },

  isDestinationSaved(id: string): boolean {
    return getLocalWishlist().destinations.includes(id);
  },

  isActivitySaved(id: string): boolean {
    return getLocalWishlist().activities.includes(id);
  },

  clear(userId?: string): void {
    saveLocalWishlist({ destinations: [], activities: [] });
    if (userId) {
      void supabase.from('wishlists').delete().eq('user_id', userId);
    }
  },
};
