import type { BillingCycle, BillingProvider, PlanId, SubscriptionInfo } from '@/types';
import { supabase } from '@/lib/supabase';

const SUB_KEY_PREFIX = 'safarn_subscription_';

export const PLAN_PRICING = {
  explorer: {
    id: 'explorer' as PlanId,
    name: 'Explorer',
    monthlyINR: 0,
    annualINR: 0,
  },
  pro: {
    id: 'pro' as PlanId,
    name: 'Safarn Pro',
    monthlyINR: 499,
    annualINR: 399,
  },
};

export const DEFAULT_SUBSCRIPTION: SubscriptionInfo = {
  planId: 'explorer',
  billingCycle: 'monthly',
  status: 'active',
  provider: null,
  amountINR: 0,
  currency: 'INR',
  cancelAtPeriodEnd: false,
  isSandbox: false,
};

function getKey(userId?: string) {
  return `${SUB_KEY_PREFIX}${userId || 'guest'}`;
}

function getLocalSubscription(userId?: string): SubscriptionInfo {
  try {
    const raw = localStorage.getItem(getKey(userId));
    return raw ? { ...DEFAULT_SUBSCRIPTION, ...JSON.parse(raw) } : DEFAULT_SUBSCRIPTION;
  } catch {
    return DEFAULT_SUBSCRIPTION;
  }
}

function saveLocalSubscription(info: SubscriptionInfo, userId?: string): void {
  localStorage.setItem(getKey(userId), JSON.stringify(info));
}

function mapRow(row: Record<string, any>): SubscriptionInfo {
  return {
    planId: row.plan_id === 'pro' ? 'pro' : 'explorer',
    billingCycle: row.billing_cycle === 'annual' ? 'annual' : 'monthly',
    status: row.status || 'active',
    provider: row.provider || null,
    providerCustomerId: row.provider_customer_id || undefined,
    providerSubscriptionId: row.provider_subscription_id || undefined,
    amountINR: Number(row.amount_inr ?? 0),
    currency: row.currency || 'INR',
    currentPeriodEnd: row.current_period_end || undefined,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    isSandbox: Boolean(row.provider_subscription_id?.startsWith('sandbox_')),
  };
}

export interface ProviderAvailability {
  razorpayConfigured: boolean;
  stripeConfigured: boolean;
}

export const billingService = {
  getConfiguredProviders(): ProviderAvailability {
    return {
      razorpayConfigured: Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID),
      stripeConfigured: Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY),
    };
  },

  getLocal(userId?: string): SubscriptionInfo {
    return getLocalSubscription(userId);
  },

  async fetchForUser(userId: string): Promise<SubscriptionInfo> {
    const local = getLocalSubscription(userId);
    try {
      const { data: row, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && row) {
        const mapped = mapRow(row);
        saveLocalSubscription(mapped, userId);
        return mapped;
      }

      if (error) {
        const { data: authData } = await supabase.auth.getUser();
        const metaSub = authData?.user?.user_metadata?.safarn_subscription as SubscriptionInfo | undefined;
        if (metaSub) {
          saveLocalSubscription(metaSub, userId);
          return metaSub;
        }
      }
      return local;
    } catch {
      return local;
    }
  },

  async persistSubscription(info: SubscriptionInfo, userId?: string): Promise<SubscriptionInfo> {
    saveLocalSubscription(info, userId);

    if (!userId) return info;

    try {
      const { error } = await supabase.from('subscriptions').upsert(
        {
          user_id: userId,
          plan_id: info.planId,
          billing_cycle: info.billingCycle,
          status: info.status,
          provider: info.provider,
          provider_customer_id: info.providerCustomerId || null,
          provider_subscription_id: info.providerSubscriptionId || null,
          amount_inr: info.amountINR,
          currency: info.currency,
          current_period_end: info.currentPeriodEnd || null,
          cancel_at_period_end: info.cancelAtPeriodEnd,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
      if (error) {
        // Fallback persistence in user_metadata if subscriptions migration hasn't run yet
        await supabase.auth.updateUser({
          data: { safarn_subscription: info },
        });
      }
    } catch {
      await supabase.auth.updateUser({
        data: { safarn_subscription: info },
      }).catch(() => undefined);
    }

    return info;
  },

  /**
   * Starts either live gateway checkout (when keys + Edge Function are deployed)
   * or activates a checkout-ready sandbox pass for QA / client preview.
   */
  async startCheckout(params: {
    userId?: string;
    email?: string;
    name?: string;
    provider: BillingProvider;
    cycle: BillingCycle;
  }): Promise<{ mode: 'live-redirect' | 'live-modal' | 'sandbox'; subscription?: SubscriptionInfo; checkoutUrl?: string }> {
    const amountINR = params.cycle === 'annual' ? PLAN_PRICING.pro.annualINR * 12 : PLAN_PRICING.pro.monthlyINR;
    const providers = billingService.getConfiguredProviders();

    // 1. Live Stripe Checkout via Supabase Edge Function
    if (params.provider === 'stripe' && providers.stripeConfigured && params.userId) {
      const { data, error } = await supabase.functions.invoke('create-stripe-checkout', {
        body: {
          cycle: params.cycle,
          email: params.email,
          successUrl: `${window.location.origin}/settings?tab=billing&checkout=success`,
          cancelUrl: `${window.location.origin}/settings?tab=billing&checkout=canceled`,
        },
      });
      if (error) throw new Error(error.message || 'Stripe checkout initialization failed.');
      if (data?.url) {
        window.location.assign(data.url);
        return { mode: 'live-redirect', checkoutUrl: data.url };
      }
    }

    // 2. Live Razorpay Order via Supabase Edge Function
    if (params.provider === 'razorpay' && providers.razorpayConfigured && params.userId) {
      const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
        body: { cycle: params.cycle },
      });
      if (error) throw new Error(error.message || 'Razorpay order creation failed.');
      if (data?.orderId && typeof (window as any).Razorpay === 'function') {
        const RazorpayCtor = (window as any).Razorpay;
        const result = await new Promise<SubscriptionInfo>((resolve, reject) => {
          const rzp = new RazorpayCtor({
            key: import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount: data.amount,
            currency: data.currency || 'INR',
            name: 'Safarn',
            description: `Safarn Pro (${params.cycle === 'annual' ? 'Annual' : 'Monthly'})`,
            order_id: data.orderId,
            prefill: { name: params.name || '', email: params.email || '' },
            handler: async (resp: { razorpay_payment_id: string }) => {
              const periodEnd = new Date();
              periodEnd.setMonth(periodEnd.getMonth() + (params.cycle === 'annual' ? 12 : 1));
              const sub = await billingService.persistSubscription(
                {
                  planId: 'pro',
                  billingCycle: params.cycle,
                  status: 'active',
                  provider: 'razorpay',
                  providerSubscriptionId: resp.razorpay_payment_id,
                  amountINR,
                  currency: 'INR',
                  currentPeriodEnd: periodEnd.toISOString(),
                  cancelAtPeriodEnd: false,
                  isSandbox: false,
                },
                params.userId
              );
              resolve(sub);
            },
            modal: {
              ondismiss: () => reject(new Error('Payment window closed before completion.')),
            },
          });
          rzp.open();
        });
        return { mode: 'live-modal', subscription: result };
      }
    }

    // 3. Checkout-ready Sandbox Preview (when merchant keys aren't configured yet)
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + (params.cycle === 'annual' ? 12 : 1));

    const sandboxSub = await billingService.persistSubscription(
      {
        planId: 'pro',
        billingCycle: params.cycle,
        status: 'trialing',
        provider: params.provider,
        providerSubscriptionId: `sandbox_${params.provider}_${Date.now()}`,
        amountINR,
        currency: 'INR',
        currentPeriodEnd: periodEnd.toISOString(),
        cancelAtPeriodEnd: false,
        isSandbox: true,
      },
      params.userId
    );

    return { mode: 'sandbox', subscription: sandboxSub };
  },

  async downgradeToExplorer(userId?: string): Promise<SubscriptionInfo> {
    const current = getLocalSubscription(userId);
    const updated: SubscriptionInfo = {
      ...DEFAULT_SUBSCRIPTION,
      provider: current.provider,
      cancelAtPeriodEnd: false,
    };
    return billingService.persistSubscription(updated, userId);
  },
};
