import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Heart, User, CalendarDays, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/ThemeToggle';
import { CurrencyToggle } from '@/components/features/budget/CurrencyToggle';
import { CompassEmblem } from '@/components/shared/MotionPrimitives';
import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export function TopNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { unreadCount, profile } = useSettings();
  const { logout, isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/dashboard' },
    { name: 'My Trips', path: '/trips' },
    { name: 'Explore', path: '/explore' },
    { name: 'Budget', path: '/budget' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-300 print:hidden border-b border-transparent',
        scrolled
          ? 'bg-background/85 backdrop-blur-xl shadow-sm border-border/40'
          : 'bg-background/65 backdrop-blur-md'
      )}
    >
      <div
        className={cn(
          'max-w-7xl mx-auto px-3 sm:px-4 md:px-8 flex items-center justify-between gap-2 transition-all duration-300',
          scrolled ? 'h-16' : 'h-16 md:h-20'
        )}
      >
        {/* Left: Logo */}
        <div className="flex-1 flex justify-start min-w-0">
          <Link to="/dashboard" className="flex items-center gap-2 sm:gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-sm group-hover:rotate-12 transition-transform duration-300 shrink-0">
              <CompassEmblem size={18} spinSlow={false} />
            </div>
            <span className="font-heading text-lg sm:text-xl font-bold text-primary truncate">
              Safarn
            </span>
          </Link>
        </div>

        {/* Center: Desktop Navigation with sliding pill indicator */}
        <nav className="hidden md:flex flex-shrink-0 items-center gap-1 p-1 rounded-full bg-surface-container/50 border border-border/30" aria-label="Main">
          {navLinks.map((link) => {
            const isActive =
              location.pathname === link.path ||
              (link.path !== '/dashboard' && location.pathname.startsWith(link.path));
            return (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  'relative font-sans text-sm font-medium transition-colors px-4 py-1.5 rounded-full z-10',
                  isActive
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="top-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                  />
                )}
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions (mobile + desktop accessible) */}
        <div className="flex-1 flex items-center justify-end gap-1.5 sm:gap-2.5">
          <ThemeToggle />
          <CurrencyToggle className="hidden sm:block" />

          {/* Notification bell with live pulse — accessible on both mobile & desktop */}
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="flex p-2 text-muted-foreground hover:text-foreground hover:bg-surface-container rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive border border-background" />
              </span>
            )}
          </Link>

          <Button variant="default" className="hidden lg:flex shadow-md" asChild>
            <Link to="/trips/new">Plan New Trip</Link>
          </Button>

          {/* Avatar menu → Settings, Budget, Calendar, Wishlist, Logout */}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex ml-0.5 sm:ml-1 rounded-full border-2 border-transparent hover:border-primary transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  aria-label="User menu"
                >
                  <Avatar className="w-8 h-8 sm:w-9 sm:h-9">
                    <AvatarImage src={profile.avatar} alt={profile.name} />
                    <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-1">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold truncate">{profile.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/budget" className="flex items-center gap-2 cursor-pointer md:hidden">
                    <Wallet className="w-4 h-4" /> Budget Ledger
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/calendar" className="flex items-center gap-2 cursor-pointer">
                    <CalendarDays className="w-4 h-4" /> Trip Calendar
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/wishlist" className="flex items-center gap-2 cursor-pointer">
                    <Heart className="w-4 h-4" /> Wishlist
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings" className="flex items-center gap-2 cursor-pointer">
                    <User className="w-4 h-4" /> Settings &amp; Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login" className="ml-0.5 sm:ml-1">
              <Avatar className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-transparent hover:border-primary cursor-pointer transition-colors">
                <AvatarImage src={profile.avatar} alt={profile.name} />
                <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
              </Avatar>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
