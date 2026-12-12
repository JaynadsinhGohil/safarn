import { Heart, MapPin, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettings } from '@/context/SettingsContext';
import { useCurrency } from '@/hooks/useCurrency';
import type { ExploreDestination } from '@/types';
import { cn } from '@/lib/utils';

interface DestinationCardProps {
  destination: ExploreDestination;
  onClick: () => void;
}

const BUDGET_LABELS = { budget: 'Budget', 'mid-range': 'Mid-Range', luxury: 'Luxury' };
const BUDGET_COLORS = {
  budget: 'text-emerald-700 bg-emerald-50/95 dark:text-emerald-300 dark:bg-emerald-950/80',
  'mid-range': 'text-amber-700 bg-amber-50/95 dark:text-amber-300 dark:bg-amber-950/80',
  luxury: 'text-purple-700 bg-purple-50/95 dark:text-purple-300 dark:bg-purple-950/80',
};

export function DestinationCard({ destination, onClick }: DestinationCardProps) {
  const { isDestinationWishlisted, toggleDestinationWishlist } = useSettings();
  const { formatFromINR } = useCurrency();
  const wishlisted = isDestinationWishlisted(destination.id);

  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: -6, transition: { type: 'spring', stiffness: 340, damping: 24 } }}
      whileTap={{ scale: 0.99 }}
      className="group cursor-pointer rounded-2xl overflow-hidden bg-surface border border-border/40 hover:border-primary/40 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        {/* Wishlist button with spring pop */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.8 }}
          animate={wishlisted ? { scale: [1, 1.25, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleDestinationWishlist(destination.id);
          }}
          className={cn(
            'absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow-sm',
            wishlisted
              ? 'bg-red-500 text-white'
              : 'bg-white/85 backdrop-blur-md text-muted-foreground hover:text-red-500'
          )}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={cn('w-4 h-4', wishlisted && 'fill-current')} />
        </motion.button>

        {/* Budget badge */}
        <span
          className={cn(
            'absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow-sm',
            BUDGET_COLORS[destination.budgetLevel]
          )}
        >
          {BUDGET_LABELS[destination.budgetLevel]}
        </span>

        {/* Bottom info */}
        <div className="absolute bottom-3 left-3.5 right-3.5">
          <h3 className="font-heading font-bold text-white text-xl leading-tight">
            {destination.name}
          </h3>
          <p className="text-white/80 text-xs mt-0.5">
            {destination.state}, {destination.country}
          </p>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
          {destination.description}
        </p>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-primary/70" />
              {destination.suggestedDays} days
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-secondary/70" />
              {destination.region.replace(' India', '')}
            </span>
          </div>
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="font-semibold text-foreground">{destination.rating}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-border/40">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg / day</p>
            <p className="text-sm font-bold text-primary">
              {formatFromINR(destination.avgCostPerDay)}
            </p>
          </div>
          <div className="flex gap-1.5 flex-wrap justify-end">
            {destination.travelStyles.slice(0, 2).map((s) => (
              <span
                key={s}
                className="px-2.5 py-0.5 bg-surface-container rounded-full text-[11px] font-medium text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
