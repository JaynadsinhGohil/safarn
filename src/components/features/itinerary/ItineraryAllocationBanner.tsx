import { AnimatePresence, motion } from 'framer-motion';
import { format, parseISO, addDays } from 'date-fns';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  Compass,
  Moon,
  Plus,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ATELIER_EASE } from '@/components/shared/MotionPrimitives';
import { formatNights } from '@/lib/dateUtils';
import type { CityStop, ItineraryDay } from '@/types';
import { cn } from '@/lib/utils';

interface ItineraryAllocationBannerProps {
  startDate: string;
  totalTripNights: number;
  allocatedNights: number;
  unallocatedNights: number;
  overAllocatedNights: number;
  unallocatedDays: ItineraryDay[];
  lastCity?: CityStop;
  onTrimOrExtendEndDate: () => void;
  onAddCity: () => void;
  onExtendCityNight: (cityId: string) => void;
  onAddActivity: (dayId: string) => void;
}

/**
 * Displays editorial allocation status cards when trip nights are unallocated
 * or exceed the current trip date range, with one-click resolution actions.
 */
export function ItineraryAllocationBanner({
  startDate,
  totalTripNights,
  allocatedNights,
  unallocatedNights,
  overAllocatedNights,
  unallocatedDays,
  lastCity,
  onTrimOrExtendEndDate,
  onAddCity,
  onExtendCityNight,
  onAddActivity,
}: ItineraryAllocationBannerProps) {
  const targetEndDateLabel = format(addDays(parseISO(startDate), allocatedNights), 'MMM d');
  const assignedPct =
    totalTripNights > 0 ? Math.min(100, Math.round((allocatedNights / totalTripNights) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Over-allocated warning card */}
      <AnimatePresence>
        {overAllocatedNights > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: ATELIER_EASE }}
            className="relative overflow-hidden rounded-3xl border border-destructive/30 bg-gradient-to-br from-destructive/[0.07] via-surface to-surface p-6 shadow-sm"
          >
            <div className="absolute inset-0 bg-topo-pattern opacity-25 pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-destructive/12 border border-destructive/25 text-destructive flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-heading font-bold text-lg text-foreground">
                      {formatNights(allocatedNights)} Planned for a {formatNights(totalTripNights)} Trip
                    </h3>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-destructive/12 text-destructive">
                      +{formatNights(overAllocatedNights)} over
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                    Your city stops exceed your current dates. Extend the trip end date or reduce nights on a stop.
                  </p>
                </div>
              </div>

              <Button onClick={onTrimOrExtendEndDate} className="shrink-0 shadow-md">
                <CalendarPlus className="w-4 h-4 mr-2" />
                Extend End Date to {targetEndDateLabel}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unallocated nights & open days editorial card */}
      <AnimatePresence>
        {(unallocatedNights > 0 || unallocatedDays.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: ATELIER_EASE }}
            className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.07] via-surface to-secondary/[0.05] shadow-sm"
          >
            <div className="absolute inset-0 bg-topo-pattern opacity-30 pointer-events-none" />

            {/* Top accent hairline */}
            <div className="h-1 w-full bg-gradient-to-r from-amber-500/70 via-secondary/60 to-primary/60" />

            <div className="relative z-10 p-6 md:p-7 space-y-6">
              {/* Header & Quick Actions */}
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 shadow-inner">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-heading text-xl md:text-2xl font-bold text-foreground leading-tight">
                        {formatNights(unallocatedNights)} Unallocated
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-semibold border border-amber-500/20">
                        <Sparkles className="w-3 h-3" />
                        {allocatedNights} of {totalTripNights} nights assigned
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
                      Leave these days open for spontaneous exploration, extend a stop, add a new destination, or trim your return date.
                    </p>
                  </div>
                </div>

                {/* Interactive Resolution Pills */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={onAddCity}
                    className="shadow-sm"
                  >
                    <Compass className="w-3.5 h-3.5 mr-1.5" />
                    Add Stop
                  </Button>

                  {lastCity && unallocatedNights > 0 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onExtendCityNight(lastCity.id)}
                      className="border border-border/50"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      1 Night in {lastCity.name}
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onTrimOrExtendEndDate}
                    className="bg-background/80 hover:bg-background"
                  >
                    <Scissors className="w-3.5 h-3.5 mr-1.5 text-secondary" />
                    Trim to {targetEndDateLabel}
                  </Button>
                </div>
              </div>

              {/* Animated Nights Allocation Bar */}
              {totalTripNights > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <span>Itinerary Coverage</span>
                    <span className="tabular-nums">{assignedPct}% scheduled</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-background/80 border border-border/40 overflow-hidden p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${assignedPct}%` }}
                      transition={{ duration: 0.75, ease: ATELIER_EASE }}
                      className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500"
                    />
                  </div>
                </div>
              )}

              {/* Unallocated Days Timeline */}
              {unallocatedDays.length > 0 && (
                <div className="relative pl-5 space-y-2.5 pt-1">
                  {/* Vertical dashed timeline spine */}
                  <div
                    className="absolute left-[7px] top-3 bottom-3 w-px border-l-2 border-dashed border-amber-500/35"
                    aria-hidden="true"
                  />

                  <AnimatePresence initial={false}>
                    {unallocatedDays.map((day, idx) => {
                      const parsed = parseISO(day.date);
                      const activityLabel = `${day.activities.length} activit${
                        day.activities.length === 1 ? 'y' : 'ies'
                      }`;

                      return (
                        <motion.div
                          key={day.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.3, delay: idx * 0.05, ease: ATELIER_EASE }}
                          className="relative group"
                        >
                          {/* Timeline node dot */}
                          <span
                            className="absolute -left-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-surface border-2 border-amber-500/70 group-hover:border-primary group-hover:scale-110 transition-all"
                            aria-hidden="true"
                          />

                          <div
                            className={cn(
                              'flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl',
                              'bg-background/85 backdrop-blur-sm border border-border/45',
                              'hover:border-primary/40 hover:shadow-md transition-all duration-200'
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="px-2.5 py-1 rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300 font-semibold text-xs shrink-0 tabular-nums">
                                Day {day.dayNumber}
                              </span>
                              <div className="min-w-0">
                                <p className="font-medium text-sm text-foreground flex items-center gap-1.5 truncate">
                                  <Calendar className="w-3.5 h-3.5 text-primary/70 shrink-0" />
                                  {format(parsed, 'EEE, MMM d, yyyy')}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Open day · not assigned to a city stop
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                              <span
                                className={cn(
                                  'text-xs font-medium px-2.5 py-1 rounded-full',
                                  day.activities.length > 0
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-surface-container text-muted-foreground'
                                )}
                              >
                                {activityLabel}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onAddActivity(day.id)}
                                className="h-8 px-3 rounded-full text-xs font-medium text-primary hover:bg-primary/10"
                              >
                                <Plus className="w-3.5 h-3.5 mr-1" />
                                Plan Day
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
