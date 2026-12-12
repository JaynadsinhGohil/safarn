import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSettings } from '@/context/SettingsContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { NotificationItem } from '@/components/features/notifications/NotificationItem';
import { Button } from '@/components/ui/button';
import { EditorialReveal } from '@/components/shared/MotionPrimitives';
import { Bell, CheckCheck, Sparkles, Compass } from 'lucide-react';
import type { Notification } from '@/types';
import { cn } from '@/lib/utils';

type NotifFilter = 'all' | 'unread' | 'trips' | 'budget' | 'discover';

const FILTER_TABS: { value: NotifFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'trips', label: 'Trips' },
  { value: 'budget', label: 'Budget' },
  { value: 'discover', label: 'Discover' },
];

function matchesFilter(n: Notification, filter: NotifFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'unread') return !n.read;
  if (filter === 'trips') return n.type === 'trip_reminder' || n.type === 'itinerary_update' || n.type === 'share_activity';
  if (filter === 'budget') return n.type === 'budget_alert';
  if (filter === 'discover') return n.type === 'recommendation';
  return true;
}

export function Notifications() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useSettings();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const filtered = useMemo(
    () => notifications.filter((n) => matchesFilter(n, filter)),
    [notifications, filter]
  );

  const unreadItems = filtered.filter((n) => !n.read);
  const readItems = filtered.filter((n) => n.read);

  return (
    <PageContainer maxWidth="default" className="py-8 pb-24 space-y-8">
      {/* Editorial Atelier Dispatch Banner */}
      <EditorialReveal className="relative rounded-3xl bg-surface-container-low/80 border border-border/40 p-6 md:p-8 overflow-hidden">
        <div className="absolute inset-0 bg-topo-pattern opacity-40 pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <span>Activity Dispatch</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-heading text-3xl md:text-4xl font-bold">Notifications</h1>
              <span
                className={cn(
                  'text-xs font-semibold px-3 py-1 rounded-full',
                  unreadCount > 0
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-surface-container text-muted-foreground'
                )}
              >
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-1.5">
              Trip reminders, budget alerts, itinerary updates, and seasonal travel windows.
            </p>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAllNotificationsRead}
              className="bg-background/85 backdrop-blur-md shrink-0 self-start sm:self-center"
            >
              <CheckCheck className="w-4 h-4 mr-2 text-primary" /> Mark all read
            </Button>
          )}
        </div>
      </EditorialReveal>

      {/* Filter Bar with Sliding Pill */}
      {notifications.length > 0 && (
        <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-surface/80 border border-border/40 w-full sm:w-fit overflow-x-auto no-scrollbar">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            const count = notifications.filter((n) => matchesFilter(n, tab.value)).length;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  'relative px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors z-10 flex items-center gap-1.5',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="notif-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                  />
                )}
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded-full tabular-nums',
                    active ? 'bg-white/20 text-primary-foreground' : 'bg-surface-container text-muted-foreground'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Empty States */}
      {notifications.length === 0 ? (
        <EditorialReveal className="rounded-3xl border border-dashed border-border/60 bg-surface/40 text-center py-20 px-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="font-heading text-2xl font-bold mb-2">All caught up!</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-6">
            No notifications right now. Plan a trip or explore destinations to receive tailored reminders.
          </p>
          <Button asChild>
            <Link to="/explore">
              <Compass className="w-4 h-4 mr-2" /> Explore Destinations
            </Link>
          </Button>
        </EditorialReveal>
      ) : filtered.length === 0 ? (
        <EditorialReveal className="rounded-3xl border border-border/40 bg-surface/60 text-center py-16 px-6">
          <p className="text-muted-foreground text-sm mb-4">
            No notifications in this category.
          </p>
          <Button variant="outline" size="sm" onClick={() => setFilter('all')}>
            Show All Notifications
          </Button>
        </EditorialReveal>
      ) : (
        <div className="space-y-8">
          {/* Unread Section */}
          {unreadItems.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-3 px-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  New ({unreadItems.length})
                </span>
                <div className="flex-1 h-px bg-border/40" />
              </div>
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {unreadItems.map((n, idx) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      index={idx}
                      onMarkRead={markNotificationRead}
                      onDelete={deleteNotification}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}

          {/* Earlier Section */}
          {readItems.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-3 px-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Earlier ({readItems.length})
                </span>
                <div className="flex-1 h-px bg-border/40" />
              </div>
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {readItems.map((n, idx) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      index={idx}
                      onMarkRead={markNotificationRead}
                      onDelete={deleteNotification}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}
        </div>
      )}
    </PageContainer>
  );
}
