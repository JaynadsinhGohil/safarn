import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import type {
  UserSettings,
  WishlistState,
  Notification,
  Currency,
  SubscriptionInfo,
  BillingProvider,
  BillingCycle,
} from '@/types';
import { settingsService } from '@/services/settingsService';
import { wishlistService } from '@/services/wishlistService';
import { notificationService } from '@/services/notificationService';
import { currencyService } from '@/services/currencyService';
import { billingService, DEFAULT_SUBSCRIPTION } from '@/services/billingService';
import { useAuth } from '@/context/AuthContext';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  provider?: string;
  preferences?: Record<string, string>;
}

interface SettingsContextType {
  // Settings
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;

  // Live FX Status
  fxVersion: number;
  fxStatus: { isLive: boolean; updatedAt: string | null };
  refreshFxRates: () => Promise<boolean>;

  // Profile
  profile: UserProfile;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void> | void;

  // Subscription / Billing
  subscription: SubscriptionInfo;
  startProCheckout: (provider: BillingProvider, cycle: BillingCycle) => Promise<{
    mode: 'live-redirect' | 'live-modal' | 'sandbox';
    subscription?: SubscriptionInfo;
  }>;
  downgradePlan: () => Promise<void>;

  // Wishlist
  wishlist: WishlistState;
  toggleDestinationWishlist: (id: string) => void;
  toggleActivityWishlist: (id: string) => void;
  isDestinationWishlisted: (id: string) => boolean;
  isActivityWishlisted: (id: string) => boolean;

  // Notifications
  notifications: Notification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { user, updateUserProfile } = useAuth();
  const [settings, setSettings] = useState<UserSettings>(() => settingsService.getSettings());
  const [localProfile, setLocalProfile] = useState<UserProfile>(() => settingsService.getProfile());
  const [wishlist, setWishlist] = useState<WishlistState>(() => wishlistService.get());
  const [notifications, setNotifications] = useState<Notification[]>(() => notificationService.getAll());
  const [subscription, setSubscription] = useState<SubscriptionInfo>(() => DEFAULT_SUBSCRIPTION);
  const [fxVersion, setFxVersion] = useState(0);

  const profile: UserProfile = useMemo(() => {
    if (user) {
      return {
        id: user.id,
        name: user.name || user.email || 'Traveler',
        email: user.email || '',
        phone: user.phone,
        avatar: user.avatar,
        provider: user.provider,
      };
    }
    return localProfile;
  }, [user, localProfile]);

  const refreshFxRates = useCallback(async () => {
    const updated = await currencyService.refreshLiveRates(true);
    setFxVersion((v) => v + 1);
    return updated;
  }, []);

  // Fetch live FX rates once on startup
  useEffect(() => {
    let active = true;
    currencyService.refreshLiveRates(false).then((ok) => {
      if (active && ok) setFxVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate cloud-synced Settings, Wishlist, Notifications & Subscription on login
  useEffect(() => {
    let active = true;
    if (!user?.id) {
      setSubscription(billingService.getLocal(undefined));
      return;
    }

    const userId = user.id;
    Promise.all([
      settingsService.fetchForUser(userId),
      wishlistService.fetchForUser(userId),
      notificationService.fetchForUser(userId),
      billingService.fetchForUser(userId),
    ]).then(([remoteSettings, remoteWishlist, remoteNotifs, remoteSub]) => {
      if (!active) return;
      setSettings(remoteSettings);
      setWishlist(remoteWishlist);
      setNotifications(remoteNotifs);
      setSubscription(remoteSub);
    });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      const updated = settingsService.saveSettings(partial, user?.id);
      setSettings(updated);
    },
    [user?.id]
  );

  const setCurrency = useCallback(
    (c: Currency) => {
      updateSettings({ currency: c });
    },
    [updateSettings]
  );

  const updateProfile = useCallback(
    async (partial: Partial<UserProfile>) => {
      if (partial.preferences) {
        updateSettings({
          travelPreferences: {
            travelStyle: partial.preferences['travel-style'],
            companionType: partial.preferences['trip-type'],
            budgetTier: partial.preferences['budget-range'],
          },
        });
      }

      const hasProfileFields =
        partial.name !== undefined ||
        partial.email !== undefined ||
        partial.phone !== undefined ||
        partial.avatar !== undefined;

      if (!hasProfileFields) return;

      if (user) {
        await updateUserProfile({
          name: partial.name,
          email: partial.email,
          phone: partial.phone,
          avatar: partial.avatar,
        });
        return;
      }
      const updated = settingsService.saveProfile(partial);
      setLocalProfile(updated);
    },
    [user, updateUserProfile, updateSettings]
  );

  const startProCheckout = useCallback(
    async (provider: BillingProvider, cycle: BillingCycle) => {
      const res = await billingService.startCheckout({
        userId: user?.id,
        email: profile.email,
        name: profile.name,
        provider,
        cycle,
      });
      if (res.subscription) {
        setSubscription(res.subscription);
      }
      return res;
    },
    [user?.id, profile.email, profile.name]
  );

  const downgradePlan = useCallback(async () => {
    const next = await billingService.downgradeToExplorer(user?.id);
    setSubscription(next);
  }, [user?.id]);

  const toggleDestinationWishlist = useCallback(
    (id: string) => {
      const updated = wishlistService.toggleDestination(id, user?.id);
      setWishlist(updated);
    },
    [user?.id]
  );

  const toggleActivityWishlist = useCallback(
    (id: string) => {
      const updated = wishlistService.toggleActivity(id, user?.id);
      setWishlist(updated);
    },
    [user?.id]
  );

  const isDestinationWishlisted = useCallback(
    (id: string) => wishlist.destinations.includes(id),
    [wishlist]
  );

  const isActivityWishlisted = useCallback(
    (id: string) => wishlist.activities.includes(id),
    [wishlist]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications(notificationService.markRead(id, user?.id));
    },
    [user?.id]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(notificationService.markAllRead(user?.id));
  }, [user?.id]);

  const deleteNotification = useCallback(
    (id: string) => {
      setNotifications(notificationService.delete(id, user?.id));
    },
    [user?.id]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const fxStatus = useMemo(() => {
    void fxVersion;
    const s = currencyService.getRateStatus();
    return { isLive: s.isLive, updatedAt: s.updatedAt };
  }, [fxVersion]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        currency: settings.currency,
        setCurrency,
        fxVersion,
        fxStatus,
        refreshFxRates,
        profile,
        updateProfile,
        subscription,
        startProCheckout,
        downgradePlan,
        wishlist,
        toggleDestinationWishlist,
        toggleActivityWishlist,
        isDestinationWishlisted,
        isActivityWishlisted,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
}
