import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PageContainer } from '@/components/layout/PageContainer';
import { useTrip } from '@/context/TripContext';
import { useSettings } from '@/context/SettingsContext';
import { weatherService } from '@/services/weatherService';
import { EditorialReveal } from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, getDay, isSameMonth, isToday, addMonths, subMonths
} from 'date-fns';
import { ChevronLeft, ChevronRight, CalendarDays, List, MapPin, Pencil, Cloud, Sun, CloudRain, Sparkles } from 'lucide-react';
import type { Trip, ItineraryDay, WeatherDay } from '@/types';
import { cn } from '@/lib/utils';

type ViewMode = 'month' | 'timeline';

function WeatherIcon({ condition }: { condition: WeatherDay['condition'] }) {
  if (condition === 'sunny') return <Sun className="w-3.5 h-3.5 text-amber-500" />;
  if (condition === 'rainy' || condition === 'stormy') return <CloudRain className="w-3.5 h-3.5 text-blue-500" />;
  return <Cloud className="w-3.5 h-3.5 text-muted-foreground" />;
}

export function CalendarView() {
  const { trips } = useTrip();
  const { settings } = useSettings();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<ViewMode>('month');
  const [selectedTripId, setSelectedTripId] = useState<string>('all');
  const [weather, setWeather] = useState<WeatherDay[]>([]);
  const [isLiveWeather, setIsLiveWeather] = useState(false);

  const formatTemp = (celsius: number) =>
    settings.units === 'imperial' ? `${Math.round((celsius * 9) / 5 + 32)}°F` : `${celsius}°C`;

  const filteredTrips = selectedTripId === 'all' ? trips : trips.filter(t => t.id === selectedTripId);
  const firstCity = filteredTrips[0]?.cities?.[0];
  const firstCityDestId = firstCity?.destinationId;
  const firstCityName = firstCity?.name;

  const allDays: (ItineraryDay & { trip: Trip })[] = filteredTrips.flatMap(trip =>
    (trip.days ?? []).map(day => ({ ...day, trip }))
  );

  // Get live Open-Meteo weather for the first destination of the selected/first trip
  useEffect(() => {
    if (!firstCityDestId && !firstCityName) return;
    let active = true;
    weatherService
      .getForecast({ destinationId: firstCityDestId, cityName: firstCityName })
      .then(({ days, isLive }) => {
        if (!active) return;
        setWeather(days);
        setIsLiveWeather(isLive);
      });
    return () => {
      active = false;
    };
  }, [firstCityDestId, firstCityName]);

  const activeWeather = firstCity ? weather : [];

  // Month grid days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart); // 0=Sunday

  const getDayEvents = (date: Date) => allDays.filter(d => isSameDay(parseISO(d.date), date));
  const getWeatherForDate = (date: Date) => activeWeather.find(w => isSameDay(parseISO(w.date), date));

  return (
    <PageContainer maxWidth="wide" className="py-8 pb-24 space-y-8">
      {/* Editorial Atelier Header */}
      <EditorialReveal className="relative rounded-3xl bg-surface-container-low/80 border border-border/40 p-6 md:p-8 overflow-hidden">
        <div className="absolute inset-0 bg-topo-pattern opacity-40 pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <span>Timeline Atelier</span>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-bold">Trip Calendar</h1>
            <p className="text-sm text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
              <span>Visualize every city stay, daily activity, and forecast at a glance.</span>
              {activeWeather.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-background/80 border border-border/50 text-foreground">
                  <Sun className="w-3 h-3 text-amber-500" />
                  {isLiveWeather ? 'Live Open-Meteo Forecast' : 'Seasonal Forecast'}
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2.5 items-center flex-wrap">
            {/* Trip filter */}
            <select
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              aria-label="Filter trips"
              className="h-10 px-4 rounded-full border border-border/50 bg-background/85 backdrop-blur-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="all">All Trips</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            {/* Animated View toggle */}
            <div className="flex p-1 rounded-full bg-background/85 backdrop-blur-md border border-border/50">
              {(['month', 'timeline'] as const).map((mode) => {
                const active = view === mode;
                const Icon = mode === 'month' ? CalendarDays : List;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setView(mode)}
                    className={cn(
                      'relative px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors z-10 capitalize',
                      active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="calendar-view-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5" />
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </EditorialReveal>

      {trips.length === 0 && (
        <div className="text-center py-20">
          <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading text-xl font-semibold mb-2">No trips yet</h3>
          <p className="text-muted-foreground mb-4">Create a trip to see your itinerary on the calendar.</p>
          <Button asChild><Link to="/trips/new">Plan a Trip</Link></Button>
        </div>
      )}

      {trips.length > 0 && view === 'month' && (
        <div className="space-y-6">
          <div className="bg-surface rounded-3xl border border-border/40 shadow-sm overflow-hidden">
            {/* Month nav */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border/40">
              <button onClick={() => setCurrentMonth(m => subMonths(m, 1))} aria-label="Previous month" className="p-2 hover:bg-surface-container rounded-xl transition-colors"><ChevronLeft className="w-5 h-5" /></button>
              <h2 className="font-heading font-semibold text-lg sm:text-xl">{format(currentMonth, 'MMMM yyyy')}</h2>
              <button onClick={() => setCurrentMonth(m => addMonths(m, 1))} aria-label="Next month" className="p-2 hover:bg-surface-container rounded-xl transition-colors"><ChevronRight className="w-5 h-5" /></button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 border-b border-border/40">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="py-2.5 px-1 sm:p-3 text-center text-[11px] sm:text-xs font-medium text-muted-foreground">
                  <span className="sm:hidden">{d[0]}</span>
                  <span className="hidden sm:inline">{d}</span>
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7">
              {/* Padding cells */}
              {Array.from({ length: startPadding }).map((_, i) => (
                <div key={`pad-${i}`} className="border-r border-b border-border/20 min-h-[58px] sm:min-h-[96px] p-1 sm:p-2 bg-surface-container/30" />
              ))}
              {daysInMonth.map((day, idx) => {
                const events = getDayEvents(day);
                const w = getWeatherForDate(day);
                const isCurrentDay = isToday(day);
                const isSelected = isSameDay(day, selectedDate);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      'text-left border-r border-b border-border/20 min-h-[58px] sm:min-h-[96px] p-1 sm:p-2 transition-colors flex flex-col items-stretch focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                      isSelected ? 'bg-primary/10' : isCurrentDay ? 'bg-primary/5' : 'hover:bg-surface-container/40',
                      !isSameMonth(day, currentMonth) && 'opacity-40'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          'text-xs sm:text-sm font-medium w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full',
                          isSelected
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : isCurrentDay
                            ? 'ring-1 ring-primary text-primary'
                            : 'text-foreground'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {w && <span className="hidden sm:inline-flex"><WeatherIcon condition={w.condition} /></span>}
                    </div>
                    {w && <p className="hidden sm:block text-[10px] text-muted-foreground mb-1">{formatTemp(w.high)} / {formatTemp(w.low)}</p>}

                    {/* Mobile compact event dots */}
                    {events.length > 0 && (
                      <div className="sm:hidden flex items-center gap-0.5 mt-auto justify-center pb-0.5">
                        {events.slice(0, 3).map(ev => (
                          <span key={ev.id} className="w-1.5 h-1.5 rounded-full bg-primary" />
                        ))}
                      </div>
                    )}

                    {/* Desktop/tablet trip pills */}
                    <div className="hidden sm:block space-y-0.5">
                      {events.slice(0, 2).map(ev => (
                        <Link
                          key={ev.id}
                          to={`/trips/${ev.tripId}/edit`}
                          onClick={(e) => e.stopPropagation()}
                          className="block px-1.5 py-0.5 bg-primary/15 text-primary text-[10px] rounded-md truncate hover:bg-primary/25 transition-colors"
                        >
                          {ev.trip.name}
                        </Link>
                      ))}
                      {events.length > 2 && <p className="text-[10px] text-muted-foreground">+{events.length - 2} more</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Agenda Card (especially helpful on mobile) */}
          {(() => {
            const selectedEvents = getDayEvents(selectedDate);
            const selectedWeather = getWeatherForDate(selectedDate);
            return (
              <div className="bg-surface rounded-3xl border border-border/40 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Selected Date
                    </p>
                    <h3 className="font-heading text-lg font-bold">
                      {format(selectedDate, 'EEEE, MMM d, yyyy')}
                    </h3>
                  </div>
                  {selectedWeather && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-xs font-medium">
                      <WeatherIcon condition={selectedWeather.condition} />
                      {formatTemp(selectedWeather.high)} / {formatTemp(selectedWeather.low)} · {selectedWeather.description}
                    </span>
                  )}
                </div>

                {selectedEvents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No trip days scheduled on this date.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedEvents.map((ev) => {
                      const cityStop = ev.trip.cities.find(c => c.id === ev.cityId);
                      return (
                        <div key={ev.id} className="p-4 rounded-2xl bg-surface-container-low/70 border border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm">{ev.trip.name}</span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                                Day {ev.dayNumber}
                              </span>
                              {cityStop && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {cityStop.name}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {ev.activities.length > 0
                                ? ev.activities.map(a => a.title).join(' · ')
                                : 'No activities planned yet'}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" asChild className="shrink-0 self-start sm:self-center">
                            <Link to={`/trips/${ev.tripId}/edit`}>
                              <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Day
                            </Link>
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {trips.length > 0 && view === 'timeline' && (
        <div className="space-y-4">
          {filteredTrips.map(trip => (
            <div key={trip.id} className="bg-surface rounded-2xl border border-border/40 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-border/40">
                <div>
                  <h3 className="font-heading font-semibold">{trip.name}</h3>
                  <p className="text-sm text-muted-foreground">{trip.startDate} → {trip.endDate} · {trip.travelers} traveler{trip.travelers !== 1 ? 's' : ''}</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/trips/${trip.id}/edit`}><Pencil className="w-3 h-3 mr-1.5" />Edit</Link>
                </Button>
              </div>
              <div className="divide-y divide-border/30">
                {(trip.days ?? []).map(day => {
                  const w = activeWeather.find(ww => isSameDay(parseISO(ww.date), parseISO(day.date)));
                  const cityStop = trip.cities.find(c => c.id === day.cityId);
                  return (
                    <div key={day.id} className="p-4 flex gap-4">
                      <div className="shrink-0 text-center w-14">
                        <p className="text-xs font-medium text-muted-foreground">Day {day.dayNumber}</p>
                        <p className="text-sm font-semibold">{format(parseISO(day.date), 'dd MMM')}</p>
                        {w && (
                          <div className="flex items-center justify-center gap-0.5 mt-1">
                            <WeatherIcon condition={w.condition} />
                            <span className="text-[10px] text-muted-foreground">{formatTemp(w.high)}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        {cityStop && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                            <MapPin className="w-3 h-3" />{cityStop.name}
                          </div>
                        )}
                        {day.activities.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">No activities planned</p>
                        ) : (
                          <div className="space-y-1">
                            {day.activities.map(act => (
                              <div key={act.id} className="flex items-center gap-2 text-sm">
                                <span className="w-1.5 h-1.5 bg-primary rounded-full shrink-0" />
                                <span className="truncate">{act.title}</span>
                                {act.time && <span className="text-xs text-muted-foreground shrink-0">{act.time}</span>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
