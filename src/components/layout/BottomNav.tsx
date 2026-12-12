import { Link, useLocation } from 'react-router-dom';
import { Home, Map, PlusCircle, Compass, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettings } from '@/context/SettingsContext';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const location = useLocation();
  const { unreadCount } = useSettings();

  const navItems = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'Trips', path: '/trips', icon: Map },
    { name: 'Plan', path: '/trips/new', icon: PlusCircle, isPrimary: true },
    { name: 'Explore', path: '/explore', icon: Compass },
    { name: 'Profile', path: '/settings', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-background/92 backdrop-blur-xl border-t border-border/40 pb-safe print:hidden"
    >
      <div className="flex items-center justify-around h-16 px-1 sm:px-2">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          const Icon = item.icon;

          if (item.isPrimary) {
            return (
              <Link
                key={item.name}
                to={item.path}
                className="flex flex-col items-center justify-center -mt-5 flex-1 min-w-0 group"
              >
                <motion.div
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.06 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30 ring-4 ring-background"
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </motion.div>
                <span className="text-[10px] font-medium mt-1 text-foreground truncate">
                  {item.name}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center flex-1 min-w-0 h-full transition-colors relative px-1',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active-dot"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute top-0 w-8 h-0.5 rounded-full bg-primary"
                />
              )}
              <div className="relative">
                <Icon className={cn('w-5 h-5 sm:w-6 sm:h-6 mb-1 transition-transform', isActive && 'scale-110')} />
                {item.path === '/dashboard' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full" />
                )}
              </div>
              <span className="text-[10px] font-medium truncate max-w-full">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
