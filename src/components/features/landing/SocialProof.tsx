import { PageContainer } from '@/components/layout/PageContainer';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MOCK_TESTIMONIALS } from '@/data/mock/landingData';
import { Quote, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';

const CARD_TILTS = [-1.5, 0, 1.5];

export function SocialProof() {
  return (
    <section className="py-24 md:py-28 bg-surface-container-low overflow-hidden relative">
      <div className="absolute inset-0 bg-topo-pattern opacity-35 pointer-events-none" />

      <PageContainer className="relative z-10">
        <EditorialReveal className="text-center mb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-3">
            Field Notes & Postcards
          </p>
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">
            Traveler Stories
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
            Join thousands of modern explorers who have transformed how they experience the world.
          </p>
        </EditorialReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {MOCK_TESTIMONIALS.map((testimonial, i) => (
            <motion.article
              key={testimonial.id}
              initial={{ opacity: 0, y: 28, rotate: CARD_TILTS[i % CARD_TILTS.length] }}
              whileInView={{ opacity: 1, y: 0, rotate: CARD_TILTS[i % CARD_TILTS.length] }}
              whileHover={{
                y: -8,
                rotate: 0,
                scale: 1.015,
                transition: { type: 'spring', stiffness: 320, damping: 22 },
              }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.65, delay: i * 0.14, ease: ATELIER_EASE }}
              className="bg-background p-8 rounded-3xl border border-border/45 shadow-md hover:shadow-2xl transition-shadow duration-300 relative flex flex-col"
            >
              {/* Circular Airmail Postmark Stamp */}
              <div
                className="absolute top-5 right-5 w-14 h-14 rounded-full border border-dashed border-primary/25 flex items-center justify-center -rotate-12 pointer-events-none"
                aria-hidden="true"
              >
                <span className="text-[8px] font-bold uppercase tracking-widest text-primary/45 text-center leading-tight">
                  SAFARN
                  <br />
                  VERIFIED
                </span>
              </div>

              <div className="flex items-center gap-1 mb-4 text-secondary">
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <Star key={starIdx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              <Quote className="w-7 h-7 text-primary/15 mb-3" />

              <p className="text-foreground leading-relaxed italic mb-8 relative z-10 font-heading text-base sm:text-lg">
                &ldquo;{testimonial.quote}&rdquo;
              </p>

              <div className="flex items-center justify-between gap-3 border-t border-border/40 pt-5 mt-auto">
                <div className="flex items-center gap-3.5">
                  <Avatar className="w-11 h-11 ring-2 ring-primary/15">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-sm">{testimonial.name}</h4>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-surface-container text-muted-foreground shrink-0">
                  {testimonial.tripTag}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
