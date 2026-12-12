import { Compass, CalendarDays, PlaneTakeoff, Sparkles } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { motion } from 'framer-motion';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';

const STEPS = [
  {
    number: '01',
    icon: Compass,
    title: 'Discover',
    badge: 'Curated Atlas',
    description:
      'Explore handpicked destinations matched to your pace, season, and travel personality across India and beyond.',
  },
  {
    number: '02',
    icon: CalendarDays,
    title: 'Compose',
    badge: 'Drag & Drop Days',
    description:
      'Shape multi-city itineraries with our tactile day-by-day builder, live budget pacing, and smart weather cues.',
  },
  {
    number: '03',
    icon: PlaneTakeoff,
    title: 'Embark',
    badge: 'Print & Shareable',
    description:
      'Take your polished travel dossier anywhere—ready for offline printing, live currency checks, and effortless sharing.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative bg-surface py-24 md:py-28 overflow-hidden border-y border-border/30">
      <div className="absolute inset-0 bg-topo-pattern opacity-35 pointer-events-none" />

      <PageContainer className="relative z-10">
        <EditorialReveal className="text-center mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            The Safarn Method
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">
            Effortless Planning, <span className="italic text-primary">Elevated</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
            Three thoughtfully choreographed stages from first spark of wanderlust to boarding call.
          </p>
        </EditorialReveal>

        <div className="relative">
          {/* Animated Curved Cartographic Path (Desktop) */}
          <svg
            viewBox="0 0 1000 120"
            fill="none"
            className="hidden md:block absolute top-8 left-[12%] w-[76%] h-24 pointer-events-none z-0 text-primary/35"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 10 60 C 200 5, 320 110, 500 60 C 680 10, 800 115, 990 60"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 1.4, ease: ATELIER_EASE }}
            />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative z-10">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.65, delay: index * 0.16, ease: ATELIER_EASE }}
                  whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 24 } }}
                  className="group relative flex flex-col items-center text-center p-8 rounded-3xl bg-background/85 backdrop-blur-md border border-border/40 shadow-sm hover:shadow-xl hover:border-primary/35 transition-shadow duration-300"
                >
                  {/* Step Number Stamp */}
                  <span className="absolute top-5 right-6 font-heading text-4xl font-bold text-primary/10 group-hover:text-primary/20 transition-colors select-none">
                    {step.number}
                  </span>

                  {/* Orbital Icon Medallion */}
                  <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
                    <motion.div
                      className="absolute inset-0 rounded-full border border-dashed border-primary/30 group-hover:border-primary/70 transition-colors"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 24 + index * 6, repeat: Infinity, ease: 'linear' }}
                    />
                    <div className="w-16 h-16 rounded-full bg-surface-container-low border border-border/50 shadow-inner flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                      <Icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-surface-container text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    {step.badge}
                  </span>

                  <h3 className="text-2xl font-heading font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
