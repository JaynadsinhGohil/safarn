import {
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Minus,
  Sparkles,
  Users,
  Wallet,
  Target,
  BarChart3,
  BedDouble,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/hooks/useCurrency';
import type { BudgetSummary } from '@/services/budgetService';
import { ATELIER_EASE, HoverLiftCard } from '@/components/shared/MotionPrimitives';
import { BUDGET_CATEGORY_MAP } from './budgetCategories';
import { cn } from '@/lib/utils';

interface BudgetSummaryProps {
  summary: BudgetSummary;
  travelers: number;
  tripDays?: number;
}

function getBudgetHealth(pct: number, isOverBudget: boolean, estimated: number) {
  if (estimated === 0) return null;
  if (isOverBudget) {
    return {
      label: 'Over Budget',
      color: 'text-destructive',
      bg: 'bg-destructive/8 border-destructive/30',
      barClass: 'bg-destructive',
      icon: AlertTriangle,
    };
  }
  if (pct >= 80) {
    return {
      label: 'Getting Close',
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300/60 dark:border-amber-800/60',
      barClass: 'bg-amber-500',
      icon: TrendingUp,
    };
  }
  if (pct >= 50) {
    return {
      label: 'On Track',
      color: 'text-primary',
      bg: 'bg-primary/5 border-primary/25',
      barClass: 'bg-primary',
      icon: Minus,
    };
  }
  return {
    label: 'Well Within Budget',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60',
    barClass: 'bg-emerald-600 dark:bg-emerald-400',
    icon: CheckCircle2,
  };
}

export function BudgetSummaryCards({ summary, travelers, tripDays = 1 }: BudgetSummaryProps) {
  const { formatFromINR } = useCurrency();
  const pct = summary.estimated > 0 ? (summary.actual / summary.estimated) * 100 : 0;
  const clampedPct = Math.min(pct, 100);
  const health = getBudgetHealth(pct, summary.isOverBudget, summary.estimated);
  const remainingPct = summary.estimated > 0 ? Math.max(0, 100 - pct) : 0;
  const dailyAvg = tripDays > 0 && summary.actual > 0 ? Math.round(summary.actual / tripDays) : 0;

  // SVG Ring Gauge geometry
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (clampedPct / 100) * ringCircumference;

  return (
    <div className="space-y-5">
      {/* === PRIMARY BUDGET FIGURES === */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Estimated Card with Animated Ring Gauge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: ATELIER_EASE }}
          className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/85 p-6 text-primary-foreground shadow-lg"
        >
          <div className="absolute inset-0 bg-topo-pattern opacity-15 pointer-events-none" />
          <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80 mb-2 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                Total Estimated
              </p>
              <p className="font-heading text-3xl sm:text-4xl font-bold leading-none tracking-tight mb-3">
                {summary.estimated > 0 ? formatFromINR(summary.estimated) : '—'}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {travelers > 1 && summary.estimated > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium">
                    <Users className="w-3 h-3" />
                    {formatFromINR(summary.perPersonEstimated)} / person
                  </span>
                )}
                {summary.estimated === 0 && (
                  <span className="text-xs opacity-75">No budget estimate configured yet</span>
                )}
              </div>
            </div>

            {/* Circular Utilization Ring */}
            {summary.estimated > 0 && (
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.2"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke={summary.isOverBudget ? '#ffb4ab' : 'hsl(var(--accent))'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 1, ease: ATELIER_EASE }}
                  />
                </svg>
                <span className="absolute text-xs font-bold tabular-nums">
                  {Math.round(pct)}%
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Spent & Remaining Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <HoverLiftCard lift={-3} className="h-full">
            <div className="h-full bg-surface rounded-3xl border border-border/45 p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] text-muted-foreground uppercase tracking-[0.18em] font-semibold">
                  Spent So Far
                </p>
                {dailyAvg > 0 && (
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-container text-muted-foreground">
                    ~{formatFromINR(dailyAvg)}/day
                  </span>
                )}
              </div>
              <div>
                <p
                  className={cn(
                    'font-heading text-3xl font-bold tracking-tight',
                    summary.isOverBudget ? 'text-destructive' : 'text-foreground'
                  )}
                >
                  {formatFromINR(summary.actual)}
                </p>
                {travelers > 1 && summary.actual > 0 ? (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {formatFromINR(summary.perPersonActual)} per traveler
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {summary.actual === 0 ? 'No expenses recorded yet' : 'Across logged trip entries'}
                  </p>
                )}
              </div>
            </div>
          </HoverLiftCard>

          <HoverLiftCard lift={-3} className="h-full">
            <div className="h-full bg-surface rounded-3xl border border-border/45 p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] text-muted-foreground uppercase tracking-[0.18em] font-semibold">
                  {summary.remaining < 0 ? 'Over Budget By' : 'Remaining'}
                </p>
                {summary.estimated > 0 && (
                  <span
                    className={cn(
                      'text-[11px] font-semibold px-2.5 py-0.5 rounded-full',
                      summary.remaining < 0
                        ? 'bg-destructive/10 text-destructive'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    )}
                  >
                    {summary.remaining < 0 ? 'Alert' : `${Math.round(remainingPct)}% left`}
                  </span>
                )}
              </div>
              <div>
                <p
                  className={cn(
                    'font-heading text-3xl font-bold tracking-tight',
                    summary.remaining < 0
                      ? 'text-destructive'
                      : summary.estimated > 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-muted-foreground'
                  )}
                >
                  {summary.estimated > 0 ? formatFromINR(Math.abs(summary.remaining)) : '—'}
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {summary.estimated === 0
                    ? 'Set a target estimate to track headroom'
                    : summary.remaining < 0
                    ? 'Exceeded planned budget'
                    : 'Available headroom for your itinerary'}
                </p>
              </div>
            </div>
          </HoverLiftCard>
        </div>
      </div>

      {/* === ANIMATED BUDGET HEALTH + PROGRESS === */}
      {summary.estimated > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: ATELIER_EASE }}
          className={cn('rounded-2xl border p-5 backdrop-blur-sm', health?.bg ?? 'bg-surface border-border/40')}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {health && <health.icon className={cn('w-4 h-4', health.color)} />}
              <span className={cn('font-semibold text-sm', health?.color)}>{health?.label}</span>
            </div>
            <span
              className={cn(
                'text-sm font-bold tabular-nums',
                pct >= 100
                  ? 'text-destructive'
                  : pct >= 80
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              )}
            >
              {Math.round(clampedPct)}% used
            </span>
          </div>

          <div className="h-2.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${clampedPct}%` }}
              transition={{ duration: 0.9, ease: ATELIER_EASE }}
              className={cn('h-full rounded-full', health?.barClass ?? 'bg-primary')}
            />
          </div>

          <p className={cn('text-xs mt-2.5', health?.color)}>
            {summary.isOverBudget
              ? `You've exceeded your planned budget by ${formatFromINR(summary.actual - summary.estimated)}.`
              : pct >= 80
              ? `Only ${formatFromINR(summary.remaining)} remaining — keep an eye on upcoming bookings.`
              : summary.actual > 0
              ? `You have ${formatFromINR(summary.remaining)} left to spend across your trip.`
              : 'Start logging expenses to monitor your live pacing.'}
          </p>
        </motion.div>
      )}

      {/* === CONTEXTUAL EDITORIAL INSIGHTS === */}
      {summary.estimated > 0 && (
        <BudgetInsights summary={summary} formatFromINR={formatFromINR} />
      )}
    </div>
  );
}

function BudgetInsights({
  summary,
  formatFromINR,
}: {
  summary: BudgetSummary;
  formatFromINR: (n: number) => string;
}) {
  const insights: { Icon: typeof Target; tone: string; text: string }[] = [];

  if (!summary.isOverBudget && summary.remaining > 0 && summary.actual > 0) {
    insights.push({
      Icon: Target,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      text: `You have ${formatFromINR(summary.remaining)} left for the rest of your trip.`,
    });
  }

  const topActual = [...summary.categoryBreakdown]
    .filter((c) => c.actual > 0)
    .sort((a, b) => b.actual - a.actual)[0];

  if (topActual) {
    const meta = BUDGET_CATEGORY_MAP[topActual.category];
    insights.push({
      Icon: BarChart3,
      tone: 'text-primary bg-primary/10',
      text: `${meta.label} is your largest expense category so far.`,
    });
  }

  const overCat = summary.categoryBreakdown.find((c) => c.estimated > 0 && c.actual > c.estimated);
  if (overCat) {
    const meta = BUDGET_CATEGORY_MAP[overCat.category];
    const over = overCat.actual - overCat.estimated;
    insights.push({
      Icon: AlertTriangle,
      tone: 'text-destructive bg-destructive/10',
      text: `You're ${formatFromINR(over)} over your ${meta.label} estimate.`,
    });
  }

  const topEstimated = [...summary.categoryBreakdown]
    .filter((c) => c.estimated > 0)
    .sort((a, b) => b.estimated - a.estimated)[0];

  if (topEstimated && topEstimated.actual === 0) {
    const meta = BUDGET_CATEGORY_MAP[topEstimated.category];
    insights.push({
      Icon: BedDouble,
      tone: 'text-secondary bg-secondary/10',
      text: `${meta.label} is your largest planned allocation.`,
    });
  }

  if (!insights.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15, ease: ATELIER_EASE }}
      className="bg-surface/90 border border-border/40 rounded-2xl p-5"
    >
      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.18em] mb-3.5 flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-secondary" /> Ledger Insights
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {insights.slice(0, 3).map((insight, i) => {
          const Icon = insight.Icon;
          return (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low/70 border border-border/30 text-sm"
            >
              <span className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0', insight.tone)}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-foreground/85 text-xs leading-relaxed pt-0.5">{insight.text}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
