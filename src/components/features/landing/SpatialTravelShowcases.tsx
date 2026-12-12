import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { TiltedGridHero, type TiltedGridImage } from '@/components/ui/tilted-grid-hero';
import { EditorialReveal } from '@/components/shared/MotionPrimitives';

export const TRAVEL_HORIZON_IMAGES: TiltedGridImage[] = [
  {
    src: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=75&w=720&auto=format&fit=crop',
    alt: 'Kyoto temple pagoda in autumn foliage, Japan',
  },
  {
    src: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?q=75&w=720&auto=format&fit=crop',
    alt: 'Santorini whitewashed cliffside domes over the Aegean Sea, Greece',
  },
  {
    src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=75&w=720&auto=format&fit=crop',
    alt: 'Turquoise alpine lake and wooden boat in Banff, Canada',
  },
  {
    src: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=75&w=720&auto=format&fit=crop',
    alt: 'Palm-fringed coastline of Goa at golden hour, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?q=75&w=720&auto=format&fit=crop',
    alt: 'Jaipur heritage palace architecture in Rajasthan, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=75&w=720&auto=format&fit=crop',
    alt: 'Serene backwaters of Kerala lined with coconut palms, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=75&w=720&auto=format&fit=crop',
    alt: 'Scenic alpine valley surrounded by snow peaks in Switzerland',
  },
  {
    src: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=75&w=720&auto=format&fit=crop',
    alt: 'Balinese water temple framed by misty mountains, Indonesia',
  },
  {
    src: 'https://images.unsplash.com/photo-1615966650071-855b15f29ad1?q=75&w=720&auto=format&fit=crop',
    alt: 'Lakeside palaces and calm reflections in Udaipur, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?q=75&w=720&auto=format&fit=crop',
    alt: 'High-altitude Himalayan passes of Spiti Valley, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=75&w=720&auto=format&fit=crop',
    alt: 'Crystal turquoise waters of the Andaman Islands, India',
  },
  {
    src: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=75&w=720&auto=format&fit=crop',
    alt: 'Evening lamps and riverside ghats of Varanasi, India',
  },
];

/**
 * Curved 3D panoramic destination carousel showcasing Safarn's global atlas.
 */
export function TiltedHorizonSection() {
  return (
    <section className="py-16 md:py-24 bg-background relative overflow-hidden">
      <PageContainer>
        <EditorialReveal>
          <TiltedGridHero
            images={TRAVEL_HORIZON_IMAGES}
            speed={4.5}
            tileHeight={28}
            curve={76}
            axis={55}
            className="h-[520px] md:h-[580px] w-full rounded-3xl border border-border/50 bg-surface-container-low/70 shadow-xl"
          >
            <div className="absolute inset-0 bg-topo-pattern opacity-35 pointer-events-none" />
            <div className="relative z-10 flex h-full flex-col items-center justify-between py-9 md:py-12 text-center px-4">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-background/85 backdrop-blur-md border border-border/50 text-primary text-xs font-semibold uppercase tracking-[0.18em] shadow-sm">
                  <Globe className="w-3.5 h-3.5" />
                  360° Destination Horizon
                </div>
                <h2 className="text-balance text-3xl sm:text-4xl md:text-5xl font-heading font-bold tracking-tight text-foreground">
                  Every Corner of the Map, <span className="italic text-primary">Brought Into Focus.</span>
                </h2>
              </div>

              <div className="flex flex-col items-center">
                <Button size="default" variant="outline" className="bg-background/90 backdrop-blur-md shadow-sm" asChild>
                  <Link to="/explore">
                    Explore the Atlas <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </TiltedGridHero>
        </EditorialReveal>
      </PageContainer>
    </section>
  );
}
