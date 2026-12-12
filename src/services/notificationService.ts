import type { Notification } from '@/types';
import { SEED_NOTIFICATIONS } from '@/data/mock/notifications';
import { supabase } from '@/lib/supabase';

const NOTIF_KEY = 'globetrotter_notifications';
const SEEDED_USER_PREFIX = 'globetrotter_notif_seeded_';

const STARTER_USER_NOTIFICATIONS: Array<Omit<Notification, 'id' | 'createdAt'>> = [
  {
    type: 'recommendation',
    title: 'Welcome to Safarn Atelier',
    message: 'Create your first multi-stop itinerary or browse curated destinations across India & abroad.',
    read: false,
    link: '/explore',
  },
  {
    type: 'recommendation',
    title: 'Spiti Valley — Best High-Altitude Window',
    message: 'Plan early for mountain passes before winter closures begin.',
    read: true,
    link: '/explore/destination/dest-spiti',
  },
];

const getLocal = (): Notification[] => {
  try {
    const data = localStorage.getItem(NOTIF_KEY);
    if (!data) {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    return JSON.parse(data);
  } catch {
    return SEED_NOTIFICATIONS;
  }
};

const saveLocal = (notifications: Notification[]): void => {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
};

function mapRow(row: {
  id: string;
  type: Notification['type'];
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  link: string | null;
  trip_id: string | null;
}): Notification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    read: row.read,
    createdAt: row.created_at,
    link: row.link || undefined,
    tripId: row.trip_id || undefined,
  };
}

export const notificationService = {
  getAll(): Notification[] {
    return getLocal();
  },

  async fetchForUser(userId: string): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const mapped = data.map(mapRow);
        saveLocal(mapped);
        return mapped;
      }

      const seededFlag = localStorage.getItem(`${SEEDED_USER_PREFIX}${userId}`);
      if (!seededFlag) {
        localStorage.setItem(`${SEEDED_USER_PREFIX}${userId}`, '1');
        const inserts = STARTER_USER_NOTIFICATIONS.map((n) => ({
          user_id: userId,
          type: n.type,
          title: n.title,
          message: n.message,
          read: n.read,
          link: n.link || null,
        }));
        const { data: inserted, error: insertError } = await supabase
          .from('notifications')
          .insert(inserts)
          .select();

        if (!insertError && inserted) {
          const mapped = inserted.map(mapRow);
          saveLocal(mapped);
          return mapped;
        }
      }

      saveLocal([]);
      return [];
    } catch (err) {
      console.warn('Notifications Supabase sync fallback:', err);
      return getLocal();
    }
  },

  getUnreadCount(): number {
    return getLocal().filter((n) => !n.read).length;
  },

  markRead(id: string, userId?: string): Notification[] {
    const updated = getLocal().map((n) => (n.id === id ? { ...n, read: true } : n));
    saveLocal(updated);
    if (userId) {
      void supabase.from('notifications').update({ read: true }).eq('id', id).eq('user_id', userId);
    }
    return updated;
  },

  markAllRead(userId?: string): Notification[] {
    const updated = getLocal().map((n) => ({ ...n, read: true }));
    saveLocal(updated);
    if (userId) {
      void supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
    }
    return updated;
  },

  add(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>, userId?: string): Notification[] {
    const newNotif: Notification = {
      ...notification,
      id: crypto.randomUUID(),
      read: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newNotif, ...getLocal()];
    saveLocal(updated);

    if (userId) {
      void supabase.from('notifications').insert({
        id: newNotif.id,
        user_id: userId,
        type: newNotif.type,
        title: newNotif.title,
        message: newNotif.message,
        read: false,
        link: newNotif.link || null,
        trip_id: newNotif.tripId || null,
      });
    }
    return updated;
  },

  delete(id: string, userId?: string): Notification[] {
    const updated = getLocal().filter((n) => n.id !== id);
    saveLocal(updated);
    if (userId) {
      void supabase.from('notifications').delete().eq('id', id).eq('user_id', userId);
    }
    return updated;
  },
};
