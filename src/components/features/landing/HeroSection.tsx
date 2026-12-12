import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ImageStreamHero, type CorridorPath } from '@/components/ui/image-stream-hero';
import { AnimatedCounter, ATELIER_EASE, CompassEmblem } from '@/components/shared/MotionPrimitives';
import { TRAVEL_HORIZON_IMAGES } from './SpatialTravelShowcases';

const MOBILE_CORRIDOR_PATH: CorridorPath = {
  perspective: 34,
  cardWidth: 28,
  cardHeight: 38,
  birthHeight: 4.5,
  exitHeight: 62,
  railBirth: -12,
  railExit: 38,
  fan: 3.0,
};

export function HeroSection() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <section className="relative w-full bg-background">
      <ImageStreamHero
        images={TRAVEL_HORIZON_IMAGES}
        cards={9}
        speed={20}
        axis={isMobile ? 34 : 48}
        path={isMobile ? MOBILE_CORRIDOR_PATH : undefined}
        className="min-h-[620px] sm:min-h-[660px] md:min-h-[660px] md:h-[calc(100vh-5rem)] md:max-h-[820px] w-full bg-background border-b border-border/30"
      >
        {/* Subtle topographic pattern + responsive radial veil for legible headline */}
        <div className="absolute inset-0 bg-topo-pattern opacity-45 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_78%_30%_at_50%_27%,hsl(var(--background)/0.94)_0%,hsl(var(--background)/0.72)_48%,transparent_84%)] md:bg-[radial-gradient(ellipse_at_center,hsl(var(--background))_0%,hsl(var(--background)/0.95)_26%,hsl(var(--background)/0.65)_48%,transparent_76%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 h-full flex flex-col items-center justify-between gap-28 sm:gap-32 md:gap-8 py-8 md:py-14 text-center">
          {/* Top Editorial Headline Lockup */}
          <div className="max-w-4xl flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ATELIER_EASE }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-background/85 backdrop-blur-md border border-border/50 shadow-sm mb-5 md:mb-6"
            >
              <CompassEmblem size={18} className="text-primary" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                Atelier Travel Planning
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: ATELIER_EASE }}
              className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-heading font-bold text-foreground leading-[1.08] tracking-tight text-balance drop-shadow-[0_2px_12px_hsl(var(--background)/0.9)]"
            >
              Curate Your Next{' '}
              <span className="relative inline-block text-primary italic font-semibold">
                Masterpiece
                <motion.svg
                  viewBox="0 0 280 18"
                  fill="none"
                  className="absolute -bottom-2 left-0 w-full h-3.5 text-secondary/75 pointer-events-none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M3 13C64 4 190 2 277 11"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: ATELIER_EASE }}
                  />
                </motion.svg>
              </span>{' '}
              Journey.
            </motion.h1>
          </div>

          {/* Bottom Dual CTAs & Metrics Pill */}
          <div className="max-w-2xl flex flex-col items-center space-y-5 md:space-y-6 w-full sm:w-auto">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: ATELIER_EASE }}
              className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto justify-center"
            >
              <Button size="lg" className="h-12 sm:h-14 px-8 text-base rounded-full shadow-xl group" asChild>
                <Link to="/onboarding">
                  Plan Your Trip
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button size="lg" variant="glass" className="h-12 sm:h-14 px-8 text-base rounded-full border-border/60" asChild>
                <a href="#featured-itineraries">Explore Destinations</a>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease: ATELIER_EASE }}
              className="grid grid-cols-3 gap-4 sm:gap-8 px-5 sm:px-6 py-3 rounded-full bg-background/85 backdrop-blur-md border border-border/40 shadow-sm w-full sm:w-auto"
            >
              <div className="text-center">
                <p className="font-heading text-lg sm:text-xl font-bold text-foreground">
                  <AnimatedCounter value={12400} suffix="+" />
                </p>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground tracking-wider uppercase">
                  Routes
                </p>
              </div>
              <div className="text-center border-x border-border/50 px-3 sm:px-6">
                <p className="font-heading text-lg sm:text-xl font-bold text-foreground">
                  <AnimatedCounter value={48} />
                </p>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground tracking-wider uppercase">
                  Regions
                </p>
              </div>
              <div className="text-center">
                <p className="font-heading text-lg sm:text-xl font-bold text-foreground">
                  4.9<span className="text-secondary">★</span>
                </p>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground tracking-wider uppercase">
                  Rating
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </ImageStreamHero>
    </section>
  );
}
