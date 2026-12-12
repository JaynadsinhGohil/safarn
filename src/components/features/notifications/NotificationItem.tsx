import {
  Check,
  Trash2,
  ArrowUpRight,
  CalendarClock,
  Wallet,
  FileEdit,
  Sparkles,
  Share2,
  Bell,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Notification } from '@/types';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ATELIER_EASE } from '@/components/shared/MotionPrimitives';

const TYPE_META: Record<
  Notification['type'],
  { icon: LucideIcon; label: string; iconBox: string; badge: string }
> = {
  trip_reminder: {
    icon: CalendarClock,
    label: 'Trip Reminder',
    iconBox: 'bg-primary/12 text-primary border-primary/25',
    badge: 'bg-primary/10 text-primary',
  },
  budget_alert: {
    icon: Wallet,
    label: 'Budget Alert',
    iconBox: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
    badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  },
  itinerary_update: {
    icon: FileEdit,
    label: 'Itinerary',
    iconBox: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  recommendation: {
    icon: Sparkles,
    label: 'Discovery',
    iconBox: 'bg-secondary/12 text-secondary border-secondary/25',
    badge: 'bg-secondary/12 text-secondary',
  },
  share_activity: {
    icon: Share2,
    label: 'Shared',
    iconBox: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25',
    badge: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
};

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
  index?: number;
}

export function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
  index = 0,
}: NotificationItemProps) {
  const meta = TYPE_META[notification.type] ?? {
    icon: Bell,
    label: 'Update',
    iconBox: 'bg-surface-container text-foreground border-border/50',
    badge: 'bg-surface-container text-muted-foreground',
  };
  const Icon = meta.icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 16, scale: 0.97 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2), ease: ATELIER_EASE }}
      whileHover={{ y: -2, transition: { type: 'spring', stiffness: 360, damping: 26 } }}
      className={cn(
        'relative flex items-start gap-4 p-4 sm:p-5 rounded-2xl border transition-all group overflow-hidden',
        notification.read
          ? 'bg-surface/90 border-border/40 hover:border-border/80 hover:shadow-md'
          : 'bg-gradient-to-r from-primary/[0.08] via-surface to-surface border-primary/30 shadow-sm hover:border-primary/50 hover:shadow-md'
      )}
    >
      {/* Left accent stripe for unread notifications */}
      {!notification.read && (
        <span
          className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-primary"
          aria-hidden="true"
        />
      )}

      {/* Semantic Icon Medallion */}
      <div
        className={cn(
          'w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 mt-0.5 shadow-inner',
          meta.iconBox
        )}
      >
        <Icon className="w-5 h-5" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span
            className={cn(
              'text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
              meta.badge
            )}
          >
            {meta.label}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {formatDistanceToNow(parseISO(notification.createdAt), { addSuffix: true })}
          </span>
          {!notification.read && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary ml-auto sm:ml-0">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              New
            </span>
          )}
        </div>

        <h3
          className={cn(
            'font-heading text-base sm:text-lg font-semibold leading-snug',
            !notification.read ? 'text-foreground' : 'text-foreground/90'
          )}
        >
          {notification.title}
        </h3>

        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {notification.message}
        </p>

        {notification.link && (
          <div className="mt-3">
            <Link
              to={notification.link}
              onClick={() => {
                if (!notification.read) onMarkRead(notification.id);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-4 group/link"
            >
              Open Details
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Actions — visible on touch screens, reveal smoothly on desktop */}
      <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity shrink-0">
        {!notification.read && (
          <Button
            variant="ghost"
            size="iconSm"
            className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
            onClick={() => onMarkRead(notification.id)}
            aria-label={`Mark "${notification.title}" as read`}
            title="Mark as read"
          >
            <Check className="w-3.5 h-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="iconSm"
          className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(notification.id)}
          aria-label={`Delete "${notification.title}"`}
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.article>
  );
}
