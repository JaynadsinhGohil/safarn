import { useState } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, IndianRupee, ArrowUpRight, Compass } from 'lucide-react';
import { MOCK_ITINERARIES } from '@/data/mock/landingData';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

const CATEGORIES = ['All Journeys', ...Array.from(new Set(MOCK_ITINERARIES.map((i) => i.type)))];

export function FeaturedItineraries() {
  const [selectedCategory, setSelectedCategory] = useState('All Journeys');

  const filtered =
    selectedCategory === 'All Journeys'
      ? MOCK_ITINERARIES
      : MOCK_ITINERARIES.filter((item) => item.type === selectedCategory);

  return (
    <section id="featured-itineraries" className="py-24 md:py-28 bg-background relative overflow-hidden">
      <PageContainer>
        <EditorialReveal className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-3">
              Curated Dossiers
            </p>
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-3">
              Featured Journeys
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl">
              Discover our most loved itineraries crafted by travel experts and refined by the Safarn community.
            </p>
          </div>

          {/* Interactive Filter Pills (horizontally scrollable on mobile) */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-surface-container/60 border border-border/40 w-full lg:w-auto max-w-full overflow-x-auto no-scrollbar">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'relative px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors z-10',
                    active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-itinerary-filter"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                    />
                  )}
                  {category}
                </button>
              );
            })}
          </div>
        </EditorialReveal>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filtered.map((itin, i) => (
              <motion.div
                key={itin.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: ATELIER_EASE }}
                whileHover={{ y: -6, transition: { type: 'spring', stiffness: 340, damping: 24 } }}
              >
                <Card className="overflow-hidden border-border/40 hover:border-primary/40 hover:shadow-2xl transition-all duration-300 group h-full flex flex-col bg-card">
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={itin.image}
                      alt={itin.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <Badge
                        variant="default"
                        className="bg-background/90 text-foreground backdrop-blur-md border-none shadow-sm"
                      >
                        {itin.type}
                      </Badge>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium border border-white/15">
                        <Compass className="w-3 h-3 text-accent" />
                        {itin.duration}
                      </span>
                    </div>

                    {/* Route Stops Breadcrumb */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white/90 text-xs">
                      <span className="truncate font-medium">
                        {itin.stops.join(' → ')}
                      </span>
                    </div>
                  </div>

                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <h3 className="font-heading text-xl font-bold line-clamp-2 group-hover:text-primary transition-colors">
                        {itin.title}
                      </h3>
                      <div className="flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-full shrink-0">
                        <Star className="w-3.5 h-3.5 text-secondary fill-secondary" />
                        <span className="text-xs font-semibold">{itin.rating}</span>
                      </div>
                    </div>

                    <div className="flex items-center text-muted-foreground mb-6 text-xs tracking-wide">
                      <MapPin className="w-3.5 h-3.5 mr-1.5 text-primary shrink-0" />
                      <span>{itin.coordinates}</span>
                      <span className="mx-2">•</span>
                      <span>{itin.reviews} reviews</span>
                    </div>

                    <div className="mt-auto pt-4 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">
                          Starting from
                        </p>
                        <div className="flex items-center text-lg font-heading font-bold">
                          <IndianRupee className="w-4 h-4" />
                          {itin.startingPrice.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <Link
                        to="/signup"
                        className="inline-flex items-center gap-1 text-primary font-semibold text-sm group/link"
                      >
                        Inspect Route
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </PageContainer>
    </section>
  );
}
