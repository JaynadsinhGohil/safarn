import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, CreditCard, IndianRupee, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { billingService, PLAN_PRICING } from '@/services/billingService';
import type { BillingCycle, BillingProvider } from '@/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface ProCheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCycle?: BillingCycle;
}

export function ProCheckoutDialog({
  open,
  onOpenChange,
  defaultCycle = 'annual',
}: ProCheckoutDialogProps) {
  const { startProCheckout, subscription } = useSettings();
  const { toast } = useToast();
  const [cycle, setCycle] = useState<BillingCycle>(defaultCycle);
  const [provider, setProvider] = useState<BillingProvider>('razorpay');
  const [submitting, setSubmitting] = useState(false);

  const providers = billingService.getConfiguredProviders();
  const isSelectedProviderLive =
    provider === 'razorpay' ? providers.razorpayConfigured : providers.stripeConfigured;

  const monthlyRate = cycle === 'annual' ? PLAN_PRICING.pro.annualINR : PLAN_PRICING.pro.monthlyINR;
  const totalDue = cycle === 'annual' ? monthlyRate * 12 : monthlyRate;

  const handleCheckout = async () => {
    setSubmitting(true);
    try {
      const res = await startProCheckout(provider, cycle);
      if (res.mode === 'sandbox') {
        toast({
          title: 'Safarn Pro Preview Activated',
          description: `Activated via ${provider === 'razorpay' ? 'Razorpay' : 'Stripe'} checkout-ready sandbox (${cycle}). Add live merchant keys when ready to accept real payments.`,
        });
        onOpenChange(false);
      } else if (res.mode === 'live-modal') {
        toast({
          title: 'Welcome to Safarn Pro!',
          description: 'Your subscription is now active.',
        });
        onOpenChange(false);
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Checkout interrupted',
        description: err?.message || 'Could not start checkout session.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-background border-border/50 p-6 sm:p-7">
        <DialogHeader>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-secondary mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Safarn Pro Membership</span>
          </div>
          <DialogTitle className="font-heading text-2xl font-bold">
            {subscription.planId === 'pro' ? 'Manage Safarn Pro Plan' : 'Upgrade to Safarn Pro'}
          </DialogTitle>
          <DialogDescription>
            Unlimited multi-city trips, print-ready travel dossiers, live currency analytics, and priority concierge tools.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Billing Cycle Toggle */}
          <div className="grid grid-cols-2 gap-3">
            {(['annual', 'monthly'] as const).map((option) => {
              const selected = cycle === option;
              const rate = option === 'annual' ? PLAN_PRICING.pro.annualINR : PLAN_PRICING.pro.monthlyINR;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCycle(option)}
                  className={cn(
                    'p-3.5 rounded-2xl border-2 text-left transition-all relative',
                    selected
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border/50 bg-surface hover:border-primary/40'
                  )}
                >
                  {option === 'annual' && (
                    <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wider">
                      Save 20%
                    </span>
                  )}
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground capitalize">
                    {option}
                  </p>
                  <p className="font-heading text-xl font-bold mt-1 flex items-center">
                    <IndianRupee className="w-4 h-4 -mr-0.5" />
                    {rate}
                    <span className="text-xs font-normal text-muted-foreground ml-1">/mo</span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Payment Gateway Selector */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment Gateway
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProvider('razorpay')}
                className={cn(
                  'p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3',
                  provider === 'razorpay'
                    ? 'border-primary bg-primary/5'
                    : 'border-border/50 bg-surface hover:border-primary/30'
                )}
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm">Razorpay</span>
                    {provider === 'razorpay' && <Check className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">UPI, RuPay, Cards, NetBanking</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProvider('stripe')}
                className={cn(
                  'p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3',
                  provider === 'stripe'
                    ? 'border-primary bg-primary/5'
                    : 'border-border/50 bg-surface hover:border-primary/30'
                )}
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm">Stripe</span>
                    {provider === 'stripe' && <Check className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Global Cards &amp; Apple Pay</p>
                </div>
              </button>
            </div>
          </div>

          {/* Gateway Mode Notice */}
          <div className="rounded-2xl border border-border/50 bg-surface-container-low/70 p-3.5 text-xs text-muted-foreground flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              {isSelectedProviderLive ? (
                <p>
                  <span className="font-semibold text-foreground">Live checkout ready:</span>{' '}
                  You will be redirected to secure {provider === 'razorpay' ? 'Razorpay' : 'Stripe'} payment verification.
                </p>
              ) : (
                <p>
                  <span className="font-semibold text-foreground">Checkout-ready preview mode:</span>{' '}
                  Merchant keys ({provider === 'razorpay' ? 'VITE_RAZORPAY_KEY_ID' : 'VITE_STRIPE_PUBLISHABLE_KEY'}) are not set yet, so clicking below activates a sandbox Safarn Pro pass on your account.
                </p>
              )}
            </div>
          </div>

          {/* Summary & CTA */}
          <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {cycle === 'annual' ? 'Billed annually' : 'Billed monthly'}
              </p>
              <p className="font-heading text-lg font-bold">
                ₹{totalDue.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-muted-foreground">
                  /{cycle === 'annual' ? 'year' : 'month'}
                </span>
              </p>
            </div>

            <Button onClick={handleCheckout} disabled={submitting} className="min-w-[170px] h-11">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
              {isSelectedProviderLive ? 'Proceed to Pay' : 'Activate Pro Preview'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
