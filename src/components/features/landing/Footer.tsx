import { Link } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Globe, MapPin, Mail, Phone } from 'lucide-react';
import { CompassEmblem } from '@/components/shared/MotionPrimitives';

export function Footer() {
  return (
    <footer className="relative bg-surface-container-low pt-16 pb-8 border-t border-border/40 overflow-hidden">
      <PageContainer className="relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold font-heading text-lg group-hover:scale-105 transition-transform shadow-sm">
                <CompassEmblem size={20} spinSlow={false} />
              </div>
              <span className="font-heading text-xl font-bold text-primary">
                Safarn
              </span>
            </Link>
            <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
              Curate your masterpiece journey. The editorial travel planning atelier for modern explorers.
            </p>
            <div className="flex items-center gap-4 text-muted-foreground">
              <a href="#featured-itineraries" aria-label="Explore" className="hover:text-primary transition-colors"><Globe className="w-5 h-5" /></a>
              <a href="#how-it-works" aria-label="How it works" className="hover:text-primary transition-colors"><MapPin className="w-5 h-5" /></a>
              <a href="mailto:hello@safarn.app" aria-label="Email" className="hover:text-primary transition-colors"><Mail className="w-5 h-5" /></a>
              <a href="#pricing" aria-label="Support" className="hover:text-primary transition-colors"><Phone className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">Product</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#how-it-works" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><Link to="/explore" className="hover:text-primary transition-colors">Destinations</Link></li>
              <li><Link to="/onboarding" className="hover:text-primary transition-colors">Trip Quiz</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">Explore</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/explore/activities" className="hover:text-primary transition-colors">Activities</Link></li>
              <li><Link to="/trips" className="hover:text-primary transition-colors">My Trips</Link></li>
              <li><Link to="/budget" className="hover:text-primary transition-colors">Budget Planner</Link></li>
              <li><Link to="/signup" className="hover:text-primary transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">Crafted For</h4>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Slow travelers, detail-loving planners, and spontaneous explorers seeking calm clarity.
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-surface border border-border/50 text-foreground">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All Systems Ready
            </span>
          </div>
        </div>

        {/* Oversized Subtle Watermark */}
        <div className="select-none pointer-events-none text-center my-4 overflow-hidden" aria-hidden="true">
          <span className="font-heading font-black tracking-[0.22em] text-5xl sm:text-7xl md:text-8xl text-foreground/[0.04] uppercase">
            SAFARN
          </span>
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Safarn Travel Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
            <span>English (US)</span>
            <span>INR (₹)</span>
          </div>
        </div>
      </PageContainer>
    </footer>
  );
}
