import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CompassEmblem } from '@/components/shared/MotionPrimitives';
import { cn } from '@/lib/utils';

export function MarketingNavbar() {
  const [scrolled, setScrolled] = useState(false);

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
        scrolled ? 'pt-3 px-4' : 'pt-0 px-0'
      )}
    >
      <div
        className={cn(
          'mx-auto flex items-center justify-between transition-all duration-300',
          scrolled
            ? 'max-w-5xl h-16 px-5 md:px-6 rounded-full bg-background/85 backdrop-blur-xl border border-border/50 shadow-lg'
            : 'max-w-7xl h-20 px-4 md:px-8 bg-background/70 backdrop-blur-md border-b border-border/30'
        )}
      >
        {/* Left: Logo */}
        <div className="flex-1 flex justify-start">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-sm group-hover:rotate-12 transition-transform duration-300">
              <CompassEmblem size={18} spinSlow={false} />
            </div>
            <span className="font-heading text-xl font-bold text-foreground tracking-tight">
              Safarn
            </span>
          </Link>
        </div>

        {/* Center: Navigation */}
        <nav className="hidden md:flex flex-shrink-0 items-center gap-8" aria-label="Marketing">
          {[
            { label: 'Features', href: '#how-it-works' },
            { label: 'Destinations', href: '#featured-itineraries' },
            { label: 'Pricing', href: '#pricing' },
          ].map((item) => (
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
        <div className="flex-1 flex items-center justify-end gap-3">
          <ThemeToggle />
          <Button variant="ghost" asChild className="hidden sm:flex">
            <Link to="/login">Log In</Link>
          </Button>
          <Button asChild className="shadow-md">
            <Link to="/signup">Start Free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
