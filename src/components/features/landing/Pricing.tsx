import { useState } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, IndianRupee, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AnimatedCounter, ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { ProCheckoutDialog } from '@/components/features/billing/ProCheckoutDialog';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export function Pricing() {
  const [annual, setAnnual] = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const proPrice = annual ? 399 : 499;

  return (
    <section id="pricing" className="py-24 md:py-28 bg-background relative overflow-hidden">
      <PageContainer>
        <EditorialReveal className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-3">
            Membership Passports
          </p>
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4">
            Transparent Pricing
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto mb-8">
            Choose the plan that fits your travel rhythm. Upgrade or pause anytime.
          </p>

          {/* Animated Billing Cycle Switch */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-surface-container/70 border border-border/40">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={cn(
                'relative px-5 py-2 rounded-full text-xs font-semibold transition-colors z-10',
                !annual ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {!annual && (
                <motion.span
                  layoutId="pricing-billing-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                />
              )}
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={cn(
                'relative px-5 py-2 rounded-full text-xs font-semibold transition-colors z-10 flex items-center gap-2',
                annual ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {annual && (
                <motion.span
                  layoutId="pricing-billing-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                />
              )}
              Annual
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                  annual ? 'bg-accent text-accent-foreground' : 'bg-secondary/15 text-secondary'
                )}
              >
                Save 20%
              </span>
            </button>
          </div>
        </EditorialReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {/* Free Tier */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, ease: ATELIER_EASE }}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 320, damping: 24 } }}
            className="flex"
          >
            <Card className="flex flex-col w-full border-border/40 hover:border-primary/40 transition-colors p-2">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Explorer</CardTitle>
                <p className="text-xs text-muted-foreground pt-1">For weekend escapes and casual planning</p>
                <div className="mt-4 flex items-baseline text-4xl font-extrabold font-heading">
                  <IndianRupee className="w-7 h-7 -mr-0.5 self-center" />
                  0
                  <span className="ml-1.5 text-lg font-medium text-muted-foreground font-sans">/mo</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-4 mb-8 flex-1">
                  {[
                    'Basic itinerary builder',
                    'Up to 3 active trips',
                    'Community recommendations',
                    'Standard email support',
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 text-primary" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full h-12" asChild>
                  <Link to="/signup">Get Started Free</Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Premium Tier */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6, delay: 0.12, ease: ATELIER_EASE }}
            whileHover={{ y: -6, transition: { type: 'spring', stiffness: 320, damping: 24 } }}
            className="flex relative"
          >
            <div className="absolute -inset-0.5 rounded-[1.25rem] bg-gradient-to-br from-primary/40 via-accent/30 to-secondary/40 blur-md opacity-60 pointer-events-none" />
            <Card className="flex flex-col w-full border-primary/60 bg-surface shadow-xl relative overflow-hidden p-2">
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1.5 text-[11px] font-semibold rounded-bl-2xl uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-accent" />
                Most Popular
              </div>
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">Safarn Pro</CardTitle>
                <p className="text-xs text-muted-foreground pt-1">Full atelier suite for frequent globetrotters</p>
                <div className="mt-4 flex items-baseline text-4xl font-extrabold font-heading text-primary">
                  <IndianRupee className="w-7 h-7 -mr-0.5 self-center" />
                  <AnimatedCounter value={proPrice} duration={0.45} />
                  <span className="ml-1.5 text-lg font-medium text-muted-foreground font-sans">/mo</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ul className="space-y-4 mb-8 flex-1">
                  {[
                    'Unlimited active trips & shared links',
                    'AI-assisted day-by-day route pacing',
                    'Offline printable travel dossiers',
                    'Real-time multi-currency budget tracking',
                    'Priority 24/7 concierge support',
                  ].map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm font-medium">
                      <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 text-primary-foreground" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="default"
                  className="w-full h-12 shadow-lg"
                  onClick={() => {
                    if (isAuthenticated) {
                      setCheckoutOpen(true);
                    } else {
                      navigate(`/signup?plan=pro&cycle=${annual ? 'annual' : 'monthly'}`);
                    }
                  }}
                >
                  Upgrade to Pro
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </PageContainer>

      <ProCheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        defaultCycle={annual ? 'annual' : 'monthly'}
      />
    </section>
  );
}
