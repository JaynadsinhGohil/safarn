import { useState, useEffect } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { exploreService } from '@/services/exploreService';
import type { ExploreDestination } from '@/types';
import { SearchInput } from '@/components/features/explore/SearchInput';
import { ExploreFilters, type FilterState } from '@/components/features/explore/ExploreFilters';
import { DestinationCard } from '@/components/features/explore/DestinationCard';
import { DestinationDrawer } from '@/components/features/explore/DestinationDrawer';
import { Link } from 'react-router-dom';
import { Compass, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

const QUICK_REGIONS = ['All', 'North India', 'South India', 'West India', 'East India', 'International'];

export function Explore() {
  const [destinations, setDestinations] = useState<ExploreDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    region: 'All',
    travelStyle: 'All',
    budgetLevel: 'All',
    bestFor: 'All',
  });
  const [selectedDest, setSelectedDest] = useState<ExploreDestination | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    exploreService
      .getDestinations({
        query: query || undefined,
        region: filters.region !== 'All' ? filters.region : undefined,
        travelStyle: filters.travelStyle !== 'All' ? filters.travelStyle : undefined,
        budgetLevel: filters.budgetLevel !== 'All' ? filters.budgetLevel : undefined,
        bestFor: filters.bestFor !== 'All' ? filters.bestFor : undefined,
      })
      .then((results) => {
        setDestinations(results);
        setLoading(false);
      });
  }, [query, filters]);

  const featured = destinations.slice(0, 3);
  const rest = destinations.slice(3);

  return (
    <PageContainer maxWidth="wide" className="py-8 pb-24">
      {/* Header */}
      <EditorialReveal className="mb-8">
        <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-2">
          <Compass className="w-4 h-4" />
          <span>Curated Atlas</span>
        </div>
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-1.5">
          Explore Destinations
        </h1>
        <p className="text-muted-foreground">
          Handpicked destinations across India and beyond
        </p>
      </EditorialReveal>

      {/* Search + Quick Region Pills + Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search India, Goa, Kerala..."
            className="flex-1"
          />
          <div className="flex gap-2">
            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              className="shrink-0 flex-1 sm:flex-none"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
            </Button>
            <Button variant="outline" asChild className="shrink-0 flex-1 sm:flex-none">
              <Link to="/explore/activities">Activities</Link>
            </Button>
          </div>
        </div>

        {/* Quick Region Chips with sliding pill */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {QUICK_REGIONS.map((region) => {
            const active = filters.region === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, region }))}
                className={cn(
                  'relative px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors z-10 border',
                  active
                    ? 'text-primary-foreground border-transparent'
                    : 'text-muted-foreground border-border/50 hover:text-foreground bg-surface/60'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="explore-region-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                  />
                )}
                {region}
              </button>
            );
          })}
        </div>

        {showFilters && <ExploreFilters filters={filters} onChange={setFilters} />}
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-border/40 animate-pulse">
              <div className="aspect-[4/3] bg-surface-container" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-surface-container rounded w-3/4" />
                <div className="h-3 bg-surface-container rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && destinations.length === 0 && (
        <EditorialReveal className="text-center py-20">
          <Compass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading text-xl font-semibold mb-2">No destinations found</h3>
          <p className="text-muted-foreground mb-4">
            Try a different search or clear your filters.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('');
              setFilters({ region: 'All', travelStyle: 'All', budgetLevel: 'All', bestFor: 'All' });
            }}
          >
            Clear Filters
          </Button>
        </EditorialReveal>
      )}

      {/* Featured Row */}
      {!loading && featured.length > 0 && (
        <div className="mb-10">
          <h2 className="font-heading font-semibold text-xl mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-secondary" />
            Featured Destinations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((dest, idx) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: ATELIER_EASE }}
              >
                <DestinationCard destination={dest} onClick={() => setSelectedDest(dest)} />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* All Destinations */}
      {!loading && rest.length > 0 && (
        <div>
          <h2 className="font-heading font-semibold text-xl mb-4">All Destinations</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {rest.map((dest, idx) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3), ease: ATELIER_EASE }}
              >
                <DestinationCard destination={dest} onClick={() => setSelectedDest(dest)} />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Destination Drawer */}
      {selectedDest && (
        <DestinationDrawer destination={selectedDest} onClose={() => setSelectedDest(null)} />
      )}
    </PageContainer>
  );
}
