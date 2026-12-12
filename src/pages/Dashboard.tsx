import { useTrip } from '@/context/TripContext';
import { useSettings } from '@/context/SettingsContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Plus, Compass, Calendar, MapPin, IndianRupee, ArrowUpRight, Sparkles, Route } from 'lucide-react';
import { format, parseISO, isAfter, differenceInCalendarDays } from 'date-fns';
import { formatDurationSummary } from '@/lib/dateUtils';
import { motion } from 'framer-motion';
import { AnimatedCounter, ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Dashboard() {
  const { trips, loading } = useTrip();
  const { profile } = useSettings();

  if (loading) {
    return (
      <PageContainer className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </PageContainer>
    );
  }

  const upcomingTrips = trips
    .filter((t) => t.status === 'ongoing' || t.status === 'upcoming' || (t.startDate && isAfter(parseISO(t.startDate), new Date())))
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const nextTrip = upcomingTrips.length > 0 ? upcomingTrips[0] : null;
  const recentTrips = trips.filter((t) => t.id !== nextTrip?.id).slice(0, 3);

  const firstName = profile?.name ? profile.name.split(' ')[0] : 'Explorer';
  const totalStops = trips.reduce((acc, t) => acc + (t.cities?.length || 0), 0);
  const totalBudget = trips.reduce((acc, t) => acc + (t.budget?.totalEstimated || 0), 0);

  const daysUntilNext = nextTrip?.startDate
    ? differenceInCalendarDays(parseISO(nextTrip.startDate), new Date())
    : null;

  const countdownLabel =
    nextTrip?.status === 'ongoing'
      ? 'Live Now'
      : daysUntilNext !== null && daysUntilNext > 0
      ? `In ${daysUntilNext} day${daysUntilNext === 1 ? '' : 's'}`
      : daysUntilNext === 0
      ? 'Departing Today'
      : 'Upcoming';

  const travelPct =
    nextTrip && nextTrip.budget.totalEstimated > 0
      ? Math.min(100, (nextTrip.budget.categories.travel / nextTrip.budget.totalEstimated) * 100)
      : 0;
  const stayPct =
    nextTrip && nextTrip.budget.totalEstimated > 0
      ? Math.min(100, (nextTrip.budget.categories.accommodation / nextTrip.budget.totalEstimated) * 100)
      : 0;

  return (
    <PageContainer maxWidth="wide" className="space-y-10 pb-20">
      {/* Editorial Greeting Banner */}
      <EditorialReveal className="relative rounded-3xl bg-surface-container-low/80 border border-border/40 p-6 md:p-8 overflow-hidden">
        <div className="absolute inset-0 bg-topo-pattern opacity-45 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <span>Travel Atelier</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
              {getGreeting()}, <span className="italic text-primary">{firstName}</span>
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              You have {upcomingTrips.length} upcoming adventure{upcomingTrips.length !== 1 ? 's' : ''} mapped out.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center gap-6 px-5 py-3 rounded-2xl bg-background/85 backdrop-blur-md border border-border/40 shadow-sm">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Trips</p>
                <p className="font-heading text-xl font-bold">
                  <AnimatedCounter value={trips.length} />
                </p>
              </div>
              <div className="h-7 w-px bg-border/60" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Stops</p>
                <p className="font-heading text-xl font-bold">
                  <AnimatedCounter value={totalStops} />
                </p>
              </div>
              <div className="h-7 w-px bg-border/60" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Planned</p>
                <p className="font-heading text-xl font-bold text-primary">
                  <AnimatedCounter value={totalBudget} prefix="₹" />
                </p>
              </div>
            </div>

            <Button size="lg" className="rounded-full gap-2 shadow-lg hover:shadow-xl transition-all" asChild>
              <Link to="/trips/new">
                <Plus className="w-5 h-5" /> Plan New Trip
              </Link>
            </Button>
          </div>
        </div>
      </EditorialReveal>

      {trips.length === 0 ? (
        // Empty State
        <EditorialReveal delay={0.1}>
          <Card className="border-dashed border-2 border-border/60 bg-surface/50">
            <CardContent className="flex flex-col items-center justify-center py-24 text-center">
              <motion.div
                animate={{ rotate: [0, 8, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6"
              >
                <Compass className="w-8 h-8 text-primary" />
              </motion.div>
              <h3 className="text-xl font-heading font-semibold mb-2">Your journey begins here</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                Start building your perfect itinerary. Discover destinations, manage your budget, and keep everything in one place.
              </p>
              <Button size="lg" asChild>
                <Link to="/trips/new">Start Planning</Link>
              </Button>
            </CardContent>
          </Card>
        </EditorialReveal>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-10">
            {/* Upcoming Trip Hero */}
            {nextTrip && (
              <EditorialReveal delay={0.08}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                    <Route className="w-4 h-4 text-primary" />
                    Up Next
                  </h2>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
                    {countdownLabel}
                  </span>
                </div>
                <Link to={`/trips/${nextTrip.id}/itinerary/view`} className="group block">
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <Card className="overflow-hidden border-border/40 shadow-md group-hover:shadow-2xl transition-all duration-300">
                      <div className="relative h-72 md:h-80 w-full overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10" />
                        <img
                          src={nextTrip.coverImage}
                          alt={nextTrip.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />

                        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
                          <span className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-xs font-medium border border-white/15 capitalize">
                            {nextTrip.type} • {nextTrip.status}
                          </span>
                          <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-primary group-hover:border-primary transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>

                        <div className="absolute bottom-0 left-0 w-full p-6 z-20 text-white">
                          <div className="flex items-center gap-2 text-white/80 mb-2 text-sm font-medium">
                            <Calendar className="w-4 h-4 text-accent" />
                            <span>
                              {format(parseISO(nextTrip.startDate), 'MMM d')} -{' '}
                              {format(parseISO(nextTrip.endDate), 'MMM d, yyyy')} •{' '}
                              {formatDurationSummary(nextTrip.startDate, nextTrip.endDate).label}
                            </span>
                          </div>
                          <h3 className="text-3xl font-heading font-bold mb-2">{nextTrip.name}</h3>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-4 h-4 text-accent" />
                              {nextTrip.cities.length > 0
                                ? nextTrip.cities.map((c) => c.name).join(' → ')
                                : `${nextTrip.cities.length} Stops`}
                            </span>
                            <span>
                              • {nextTrip.travelers} Traveler{nextTrip.travelers !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                </Link>
              </EditorialReveal>
            )}

            {/* Recent Trips */}
            {recentTrips.length > 0 && (
              <EditorialReveal delay={0.14}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-heading font-semibold">Recent Trips</h2>
                  <Link to="/trips" className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
                    View All <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recentTrips.map((trip, idx) => (
                    <motion.div
                      key={trip.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.08 * idx, ease: ATELIER_EASE }}
                      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
                    >
                      <Link to={`/trips/${trip.id}/itinerary/view`}>
                        <Card className="group hover:border-primary/50 hover:shadow-md transition-all h-full">
                          <CardContent className="p-0 flex h-32">
                            <div className="w-1/3 h-full overflow-hidden rounded-l-2xl">
                              <img
                                src={trip.coverImage}
                                alt={trip.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <div className="w-2/3 p-4 flex flex-col justify-center">
                              <h4 className="font-semibold text-base line-clamp-1 mb-1 group-hover:text-primary transition-colors">
                                {trip.name}
                              </h4>
                              <p className="text-xs text-muted-foreground mb-2">
                                {format(parseISO(trip.startDate), 'MMM yyyy')} •{' '}
                                {trip.cities.length > 0 ? trip.cities[0].name : 'Custom'}
                              </p>
                              <div className="mt-auto flex items-center justify-between">
                                <span className="text-[11px] font-medium px-2.5 py-0.5 bg-surface-container rounded-full capitalize">
                                  {trip.status}
                                </span>
                                <span className="text-xs font-semibold text-primary">
                                  ₹{trip.budget.totalEstimated.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </EditorialReveal>
            )}
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8">
            {/* Budget Snapshot */}
            {nextTrip && (
              <EditorialReveal delay={0.12}>
                <Card className="border-border/40 bg-surface/70 backdrop-blur-md">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                        Budget Snapshot
                      </h3>
                      <Link to="/budget" className="text-xs font-medium text-primary hover:underline">
                        Open Ledger
                      </Link>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{nextTrip.name}</p>
                    <div className="flex items-end gap-1 mb-6">
                      <IndianRupee className="w-6 h-6 text-foreground mb-1" />
                      <span className="text-4xl font-heading font-bold">
                        <AnimatedCounter value={nextTrip.budget.totalEstimated} />
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-muted-foreground">Flights & Travel</span>
                          <span className="font-medium">
                            ₹{nextTrip.budget.categories.travel.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${travelPct}%` }}
                            transition={{ duration: 0.9, delay: 0.2, ease: ATELIER_EASE }}
                            className="h-full bg-primary rounded-full"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-muted-foreground">Accommodation</span>
                          <span className="font-medium">
                            ₹{nextTrip.budget.categories.accommodation.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${stayPct}%` }}
                            transition={{ duration: 0.9, delay: 0.35, ease: ATELIER_EASE }}
                            className="h-full bg-secondary rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </EditorialReveal>
            )}

            {/* Quick Actions / Inspirations */}
            <EditorialReveal delay={0.18}>
              <Card className="border-border/40 bg-primary/5 overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-primary">
                      Inspiration
                    </h3>
                    <Link to="/explore" className="text-xs font-medium text-primary hover:underline">
                      Explore All
                    </Link>
                  </div>
                  <div className="space-y-4">
                    <Link to="/explore/destination/dest-manali" className="flex items-center gap-3.5 group p-2 -mx-2 rounded-2xl hover:bg-background/70 transition-colors">
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-sm">
                        <img
                          src="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=80&w=200&auto=format&fit=crop"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          alt="Himalayas"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                          Himalayan Escape
                        </p>
                        <p className="text-xs text-muted-foreground">Trending alpine destination</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </Link>

                    <Link to="/explore/destination/dest-goa" className="flex items-center gap-3.5 group p-2 -mx-2 rounded-2xl hover:bg-background/70 transition-colors">
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-sm">
                        <img
                          src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=200&auto=format&fit=crop"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          alt="Goa"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                          Goa Long Weekend
                        </p>
                        <p className="text-xs text-muted-foreground">Perfect coastal getaway</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </EditorialReveal>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
