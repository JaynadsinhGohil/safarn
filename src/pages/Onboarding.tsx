import { Link } from 'react-router-dom';
import { OnboardingFlow } from '@/components/features/onboarding/OnboardingFlow';
import { CompassEmblem } from '@/components/shared/MotionPrimitives';

export function Onboarding() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center relative bg-background bg-topo-pattern overflow-hidden">
      {/* Ambient abstract orbs for onboarding */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-12%] left-[-10%] w-[45%] h-[45%] rounded-full bg-primary/12 blur-[110px] animate-float-slow" />
        <div className="absolute bottom-[-12%] right-[-10%] w-[45%] h-[45%] rounded-full bg-secondary/12 blur-[110px] animate-float-slow" />
      </div>

      <div className="relative z-10 w-full px-4 py-12 flex flex-col items-center">
        <Link to="/" className="mb-8 text-center flex flex-col items-center group">
          <div className="w-11 h-11 rounded-xl bg-primary mx-auto flex items-center justify-center text-primary-foreground shadow-md mb-2 group-hover:rotate-12 transition-transform duration-300">
            <CompassEmblem size={22} spinSlow={false} />
          </div>
          <span className="font-heading text-lg font-bold text-primary">Safarn</span>
        </Link>
        <OnboardingFlow />
      </div>
    </div>
  );
}
