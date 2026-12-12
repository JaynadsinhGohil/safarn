import { HeroSection } from '@/components/features/landing/HeroSection';
import { HowItWorks } from '@/components/features/landing/HowItWorks';
import { TiltedHorizonSection } from '@/components/features/landing/SpatialTravelShowcases';
import { FeaturedItineraries } from '@/components/features/landing/FeaturedItineraries';
import { SocialProof } from '@/components/features/landing/SocialProof';
import { Pricing } from '@/components/features/landing/Pricing';
import { Footer } from '@/components/features/landing/Footer';
import { ScrollProgressBar } from '@/components/shared/MotionPrimitives';

export function Landing() {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollProgressBar />
      <HeroSection />
      <HowItWorks />
      <TiltedHorizonSection />
      <FeaturedItineraries />
      <SocialProof />
      <Pricing />
      <Footer />
    </div>
  );
}
