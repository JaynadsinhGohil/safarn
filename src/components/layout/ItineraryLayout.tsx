import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavbar } from './TopNavbar';
import { BottomNav } from './BottomNav';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useTrip } from '@/context/TripContext';
import { calculateNights, formatDurationSummary, formatNights } from '@/lib/dateUtils';

export function ItineraryLayout() {
  const [panelOpen, setPanelOpen] = useState(true);

  const { activeTrip } = useTrip();

  const totalTripNights = activeTrip ? calculateNights(activeTrip.startDate, activeTrip.endDate) : 0;
  const allocatedNights = activeTrip
    ? activeTrip.cities.reduce((sum, c) => sum + Math.max(0, c.nights), 0)
    : 0;
  const durationLabel = activeTrip
    ? formatDurationSummary(activeTrip.startDate, activeTrip.endDate).label
    : '';

  const scrollToCity = (cityId: string) => {
    const el = document.getElementById(`city-stop-${cityId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen md:h-screen w-full bg-background text-foreground flex flex-col md:overflow-hidden print:h-auto print:overflow-visible print:bg-white print:text-black">
      <TopNavbar />

      <div className="flex flex-1 flex-col md:flex-row pt-16 md:pt-20 md:overflow-hidden relative print:pt-0 print:overflow-visible print:block">
        {/* Mobile Trip Stops Quick-Jump Bar */}
        {activeTrip && activeTrip.cities.length > 0 && (
          <div className="md:hidden bg-surface-container-low/90 backdrop-blur-md border-b border-border/40 px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar print:hidden">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground shrink-0 pr-1">
              Stops
            </span>
            {activeTrip.cities.map((city, idx) => (
              <button
                key={city.id}
                type="button"
                onClick={() => scrollToCity(city.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-background border border-border/50 text-xs font-medium shrink-0 hover:border-primary/50 transition-colors"
              >
                <span className="text-primary font-semibold">{idx + 1}.</span>
                <span className="truncate max-w-[120px]">{city.name}</span>
                <span className="text-[10px] text-muted-foreground">({city.nights}n)</span>
              </button>
            ))}
          </div>
        )}

        {/* Contextual Left Panel (Desktop only) */}
        <aside
          className={cn(
            "hidden md:flex flex-col bg-surface-container-low border-r border-border/40 transition-all duration-300 relative z-10 print:hidden",
            panelOpen ? "w-80" : "w-16"
          )}
        >
          <div className="p-4 flex items-center justify-between border-b border-border/40 h-16">
            {panelOpen && (
              <div className="min-w-0">
                <h2 className="font-heading font-semibold text-lg text-primary truncate">Trip Stops</h2>
                {durationLabel && (
                  <p className="text-[11px] text-muted-foreground truncate">{durationLabel}</p>
                )}
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPanelOpen(!panelOpen)}
              aria-label={panelOpen ? 'Collapse stops panel' : 'Expand stops panel'}
              className={cn("shrink-0", !panelOpen && "mx-auto")}
            >
              {panelOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {panelOpen ? (
              <div className="space-y-3">
                {activeTrip?.cities.map((city, idx) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => scrollToCity(city.id)}
                    className="w-full text-left p-3 rounded-lg bg-surface border border-border/50 shadow-sm flex items-start gap-3 hover:border-primary/50 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">
                        {idx + 1}. {city.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatNights(city.nights)}
                      </p>
                    </div>
                  </button>
                ))}
                {(!activeTrip?.cities || activeTrip.cities.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">No stops added yet.</p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                {activeTrip?.cities.map((city, idx) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => scrollToCity(city.id)}
                    title={`${city.name} (${formatNights(city.nights)})`}
                    className="w-8 h-8 rounded-full bg-surface border border-border/50 flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    <span className="text-xs font-medium">{idx + 1}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {panelOpen && activeTrip && totalTripNights > 0 && (
            <div className="p-4 border-t border-border/40 bg-surface/60 text-xs">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span>Nights Allocated</span>
                <span className={cn(
                  "font-semibold",
                  allocatedNights === totalTripNights ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                )}>
                  {allocatedNights} / {totalTripNights}
                </span>
              </div>
              {allocatedNights < totalTripNights && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  {formatNights(totalTripNights - allocatedNights)} unallocated
                </p>
              )}
              {allocatedNights > totalTripNights && (
                <p className="text-[11px] text-destructive">
                  {formatNights(allocatedNights - totalTripNights)} over trip dates
                </p>
              )}
            </div>
          )}
        </aside>

        {/* Main Builder Workspace */}
        <main className="flex-1 md:h-full overflow-y-auto bg-background relative z-0 pb-20 md:pb-0 print:h-auto print:overflow-visible print:pb-0 print:bg-white">
          <Outlet />
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
