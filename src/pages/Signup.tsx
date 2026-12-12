import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';
import { SignupForm } from '@/components/features/auth/SignupForm';
import { ATELIER_EASE, CompassEmblem } from '@/components/shared/MotionPrimitives';

export function Signup() {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-background relative overflow-hidden">
      {/* Left Editorial Showcase (Desktop) */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop"
          alt="Scenic alpine lake expedition"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-black/45 to-secondary/45" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
              <CompassEmblem size={20} className="text-white" spinSlow={false} />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">Safarn</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs tracking-wider">
            <Compass className="w-3.5 h-3.5 text-accent" />
            51.1784° N, 115.5708° W
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: ATELIER_EASE }}
          className="relative z-10 max-w-md space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-accent font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Issue Your Passport
          </span>
          <h2 className="font-heading text-4xl xl:text-5xl font-bold leading-tight">
            Design journeys that feel like stories worth keeping.
          </h2>
          <p className="text-white/80 text-sm leading-relaxed">
            Create your free Safarn account to organize multi-stop itineraries, track shared expenses, and export print-ready travel guides.
          </p>
        </motion.div>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex items-center justify-center px-4 py-12 bg-topo-pattern">
        <div className="absolute inset-0 bg-background/85 lg:bg-background/90 backdrop-blur-[2px]" />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: ATELIER_EASE }}
          className="relative z-10 w-full max-w-md"
        >
          <SignupForm />
        </motion.div>
      </div>
    </div>
  );
}
