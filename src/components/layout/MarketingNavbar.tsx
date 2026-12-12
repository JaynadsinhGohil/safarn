import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ATELIER_EASE, CompassEmblem } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Features', href: '#how-it-works' },
  { label: 'Destinations', href: '#featured-itineraries' },
  { label: 'Pricing', href: '#pricing' },
];

export function MarketingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'pt-2.5 sm:pt-3 px-3 sm:px-4' : 'pt-0 px-0'
      )}
    >
      <div
        className={cn(
          'mx-auto flex items-center justify-between transition-all duration-300',
          scrolled
            ? 'max-w-5xl h-14 sm:h-16 px-4 sm:px-6 rounded-full bg-background/85 backdrop-blur-xl border border-border/50 shadow-lg'
            : 'max-w-7xl h-16 sm:h-20 px-4 md:px-8 bg-background/75 backdrop-blur-md border-b border-border/30'
        )}
      >
        {/* Left: Logo */}
        <div className="flex-1 flex justify-start min-w-0">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-sm group-hover:rotate-12 transition-transform duration-300 shrink-0">
              <CompassEmblem size={18} spinSlow={false} />
            </div>
            <span className="font-heading text-lg sm:text-xl font-bold text-foreground tracking-tight">
              Safarn
            </span>
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="hidden md:flex flex-shrink-0 items-center gap-8" aria-label="Marketing">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors py-1 group"
            >
              {item.label}
              <span className="absolute left-0 bottom-0 h-0.5 w-0 bg-primary rounded-full transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex-1 flex items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />
          <Button variant="ghost" asChild className="hidden sm:flex">
            <Link to="/login">Log In</Link>
          </Button>
          <Button asChild size="sm" className="sm:h-10 sm:px-5 sm:text-sm shadow-md">
            <Link to="/signup">Start Free</Link>
          </Button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-full text-foreground hover:bg-surface-container transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: ATELIER_EASE }}
            className="md:hidden mx-3 mt-2 rounded-3xl bg-background/95 backdrop-blur-xl border border-border/50 shadow-2xl p-4 space-y-2"
          >
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-2xl text-sm font-medium text-foreground hover:bg-surface-container transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-2 border-t border-border/40 flex gap-2">
              <Button variant="outline" className="flex-1" asChild>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  Log In
                </Link>
              </Button>
              <Button className="flex-1" asChild>
                <Link to="/onboarding" onClick={() => setMobileMenuOpen(false)}>
                  Plan a Trip
                </Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
