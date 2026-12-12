import type { Currency, UserSettings } from '@/types';
import { supabase } from '@/lib/supabase';

const SETTINGS_KEY = 'globetrotter_settings';
const PROFILE_KEY = 'globetrotter_profile';
const PROFILE_VERSION = 'v2';
const PROFILE_VER_KEY = 'globetrotter_profile_ver';

export const DEFAULT_SETTINGS: UserSettings = {
  currency: 'INR',
  language: 'en',
  units: 'metric',
  notifications: {
    tripReminders: true,
    activityAlerts: true,
    budgetAlerts: true,
    productUpdates: false,
  },
  travelPreferences: {},
};

const DEFAULT_PROFILE = {
  id: 'user-1',
  name: 'Guest Traveler',
  email: '',
  phone: '',
  avatar: '',
};

const VALID_CURRENCIES = new Set<Currency>(['INR', 'USD', 'EUR', 'GBP']);

function mapRowToSettings(row: Record<string, any>, fallback: UserSettings): UserSettings {
  const currency = VALID_CURRENCIES.has(row.currency as Currency)
    ? (row.currency as Currency)
    : fallback.currency;
  return {
    currency,
    language: row.language || fallback.language,
    units: row.units === 'imperial' ? 'imperial' : 'metric',
    notifications: {
      tripReminders: row.trip_reminders ?? fallback.notifications.tripReminders,
      activityAlerts: row.activity_alerts ?? fallback.notifications.activityAlerts,
      budgetAlerts: row.budget_alerts ?? fallback.notifications.budgetAlerts,
      productUpdates: row.product_updates ?? fallback.notifications.productUpdates,
    },
    travelPreferences: {
      travelStyle: row.travel_style ?? fallback.travelPreferences?.travelStyle,
      companionType: row.companion_type ?? fallback.travelPreferences?.companionType,
      budgetTier: row.budget_tier ?? fallback.travelPreferences?.budgetTier,
    },
  };
}

export const settingsService = {
  getSettings(): UserSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(data);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(parsed.notifications || {}),
        },
        travelPreferences: {
          ...DEFAULT_SETTINGS.travelPreferences,
          ...(parsed.travelPreferences || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: Partial<UserSettings>, userId?: string): UserSettings {
    const current = settingsService.getSettings();
    const updated: UserSettings = {
      ...current,
      ...settings,
      notifications: {
        ...current.notifications,
        ...(settings.notifications || {}),
      },
      travelPreferences: {
        ...current.travelPreferences,
        ...(settings.travelPreferences || {}),
      },
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));

    if (userId) {
      void settingsService.persistToSupabase(userId, updated);
    }
    return updated;
  },

  async fetchForUser(userId: string): Promise<UserSettings> {
    const local = settingsService.getSettings();
    try {
      const [{ data: row, error }, { data: authData }] = await Promise.all([
        supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
        supabase.auth.getUser(),
      ]);

      const metaPrefs = (authData?.user?.user_metadata?.safarn_travel_preferences || {}) as Record<string, string>;

      if (error) throw error;

      if (row) {
        const mapped = mapRowToSettings(row, local);
        const merged: UserSettings = {
          ...mapped,
          travelPreferences: {
            travelStyle: mapped.travelPreferences?.travelStyle || metaPrefs['travel-style'],
            companionType: mapped.travelPreferences?.companionType || metaPrefs['trip-type'],
            budgetTier: mapped.travelPreferences?.budgetTier || metaPrefs['budget-range'],
          },
        };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
        return merged;
      }

      // First login: seed remote user_preferences from current local settings
      await settingsService.persistToSupabase(userId, local);
      return local;
    } catch (err) {
      console.warn('Settings Supabase sync fallback:', err);
      return local;
    }
  },

  async persistToSupabase(userId: string, updated: UserSettings): Promise<void> {
    const basePayload = {
      user_id: userId,
      currency: updated.currency,
      language: updated.language,
      units: updated.units,
      trip_reminders: updated.notifications.tripReminders,
      activity_alerts: updated.notifications.activityAlerts,
      budget_alerts: updated.notifications.budgetAlerts,
      product_updates: updated.notifications.productUpdates,
    };

    try {
      const extendedPayload = {
        ...basePayload,
        travel_style: updated.travelPreferences?.travelStyle ?? null,
        companion_type: updated.travelPreferences?.companionType ?? null,
        budget_tier: updated.travelPreferences?.budgetTier ?? null,
      };
      const { error } = await supabase
        .from('user_preferences')
        .upsert(extendedPayload, { onConflict: 'user_id' });

      if (error) {
        // Fallback if optional migration columns have not been applied yet
        const { error: baseErr } = await supabase
          .from('user_preferences')
          .upsert(basePayload, { onConflict: 'user_id' });
        if (baseErr) throw baseErr;
      }

      if (updated.travelPreferences && Object.keys(updated.travelPreferences).length > 0) {
        void supabase.auth.updateUser({
          data: {
            safarn_travel_preferences: {
              'travel-style': updated.travelPreferences.travelStyle,
              'trip-type': updated.travelPreferences.companionType,
              'budget-range': updated.travelPreferences.budgetTier,
            },
          },
        });
      }
    } catch (err) {
      console.warn('Failed to persist user preferences to Supabase:', err);
    }
  },

  getProfile() {
    if (localStorage.getItem(PROFILE_VER_KEY) !== PROFILE_VERSION) {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.setItem(PROFILE_VER_KEY, PROFILE_VERSION);
    }
    try {
      const data = localStorage.getItem(PROFILE_KEY);
      return data ? { ...DEFAULT_PROFILE, ...JSON.parse(data) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  },

  saveProfile(profile: Partial<typeof DEFAULT_PROFILE>) {
    const current = settingsService.getProfile();
    const updated = { ...current, ...profile };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    return updated;
  },
};
