import { useState } from 'react';
import { useTrip } from '@/context/TripContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreVertical, MapPin, Calendar, Users, Copy, Edit, Trash, Share2, IndianRupee, Compass } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { formatDurationSummary } from '@/lib/dateUtils';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'draft', label: 'Drafts' },
];

export function MyTrips() {
  const { trips, deleteTrip, duplicateTrip, updateTripPrivacy, loading } = useTrip();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [shareTripId, setShareTripId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleDuplicate = async (id: string) => {
    await duplicateTrip(id);
    toast({ title: 'Trip duplicated successfully' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this trip?')) {
      await deleteTrip(id);
      toast({ title: 'Trip deleted' });
    }
  };

  const filteredTrips = trips.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === 'all' || t.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const tripToShare = trips.find((t) => t.id === shareTripId);

  if (loading) {
    return (
      <PageContainer className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="wide" className="py-8 space-y-8 pb-24">
      <EditorialReveal className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Your Passport</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-1.5">My Trips</h1>
          <p className="text-muted-foreground">Manage and track all your travel dossiers.</p>
        </div>
        <Button size="lg" className="rounded-full shadow-lg" asChild>
          <Link to="/trips/new">
            <Plus className="w-5 h-5 mr-2" /> Plan New Trip
          </Link>
        </Button>
      </EditorialReveal>

      {/* Filter Bar with animated status pills */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-surface/70 backdrop-blur-md p-2 rounded-2xl border border-border/40">
        <div className="flex items-center gap-1 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 md:pb-0" role="tablist" aria-label="Filter trips by status">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  'relative px-5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap z-10',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mytrips-status-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search trips..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-full bg-background border-border/60"
          />
        </div>
      </div>

      {filteredTrips.length === 0 ? (
        <EditorialReveal>
          <Card className="border-dashed border-2 border-border/60 bg-transparent">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-muted-foreground mb-4">No trips found matching your criteria.</p>
              {search && (
                <Button variant="outline" onClick={() => setSearch('')}>
                  Clear Search
                </Button>
              )}
            </CardContent>
          </Card>
        </EditorialReveal>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredTrips.map((trip, idx) => (
              <motion.div
                key={trip.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25), ease: ATELIER_EASE }}
                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 340, damping: 24 } }}
              >
                <Card className="overflow-hidden group hover:shadow-xl hover:border-primary/40 transition-all duration-300 border-border/40 flex flex-col h-full">
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={trip.coverImage}
                      alt={trip.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                    <div className="absolute top-3.5 left-3.5">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize bg-background/90 text-foreground backdrop-blur-md shadow-sm">
                        {trip.status}
                      </span>
                    </div>
                    <div className="absolute top-3.5 right-3.5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full bg-background/85 hover:bg-background text-foreground shadow-sm backdrop-blur-md"
                            aria-label="Trip options"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem asChild>
                            <Link to={`/trips/${trip.id}/itinerary/view`} className="cursor-pointer flex items-center">
                              <Search className="w-4 h-4 mr-2" /> View
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/trips/${trip.id}/edit`} className="cursor-pointer flex items-center">
                              <Edit className="w-4 h-4 mr-2" /> Edit Itinerary
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setShareTripId(trip.id)} className="cursor-pointer flex items-center">
                            <Share2 className="w-4 h-4 mr-2" /> Share
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicate(trip.id)} className="cursor-pointer flex items-center">
                            <Copy className="w-4 h-4 mr-2" /> Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDelete(trip.id)}
                            className="cursor-pointer flex items-center text-destructive focus:text-destructive focus:bg-destructive/10"
                          >
                            <Trash className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      <span>{trip.type}</span>
                      <span className="flex items-center gap-0.5 font-semibold text-primary">
                        <IndianRupee className="w-3 h-3" /> {trip.budget.totalEstimated.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-xl mb-3 line-clamp-1 group-hover:text-primary transition-colors">
                      <Link to={`/trips/${trip.id}/itinerary/view`}>{trip.name}</Link>
                    </h3>

                    <div className="space-y-2 text-sm text-muted-foreground mt-auto">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 shrink-0 text-primary/60" />
                        <span>
                          {format(parseISO(trip.startDate), 'MMM d')} -{' '}
                          {format(parseISO(trip.endDate), 'MMM d, yyyy')} (
                          {formatDurationSummary(trip.startDate, trip.endDate).label})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 shrink-0 text-secondary/70" />
                        <span className="line-clamp-1">
                          {trip.cities.length > 0 ? trip.cities.map((c) => c.name).join(' → ') : 'No cities added'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 shrink-0 text-foreground/40" />
                        <span>
                          {trip.travelers} Traveler{trip.travelers !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Share Trip Dialog */}
      <Dialog open={!!shareTripId} onOpenChange={(open) => !open && setShareTripId(null)}>
        <DialogContent className="sm:max-w-md bg-background border-border/40">
          <DialogHeader>
            <DialogTitle>Share Trip</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">{tripToShare?.name}</p>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex items-center justify-between p-4 border border-border/40 rounded-xl bg-surface/50">
              <div>
                <p className="font-medium text-sm">Public Link</p>
                <p className="text-xs text-muted-foreground">Anyone with the link can view</p>
              </div>
              <Button
                variant={tripToShare?.isPublic ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  if (tripToShare) {
                    updateTripPrivacy(tripToShare.id, !tripToShare.isPublic);
                  }
                }}
              >
                {tripToShare?.isPublic ? 'Enabled' : 'Enable Link'}
              </Button>
            </div>

            {tripToShare?.isPublic && tripToShare.shareId && (
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={`${window.location.origin}/share/${tripToShare.shareId}`}
                  className="bg-muted/50"
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/share/${tripToShare.shareId}`);
                    toast({ title: 'Link copied to clipboard!' });
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            )}

            <p className="text-xs text-muted-foreground pt-2">
              Anyone with this link can view a read-only copy of your itinerary while Public Link is enabled.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
