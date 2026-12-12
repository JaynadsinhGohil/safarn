// Supabase Edge Function scaffold for Stripe Checkout
// Deploy with: supabase functions deploy create-stripe-checkout
// Required secret: STRIPE_SECRET_KEY
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      return new Response(
        JSON.stringify({ error: 'STRIPE_SECRET_KEY is not configured on this Supabase project.' }),
        { status: 501, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { cycle, email, successUrl, cancelUrl } = await req.json();
    const isAnnual = cycle === 'annual';
    const unitAmount = isAnnual ? 399 * 12 * 100 : 499 * 100;

    const form = new URLSearchParams();
    form.set('mode', 'subscription');
    form.set('success_url', successUrl);
    form.set('cancel_url', cancelUrl);
    if (email) form.set('customer_email', email);
    form.set('line_items[0][quantity]', '1');
    form.set('line_items[0][price_data][currency]', 'inr');
    form.set('line_items[0][price_data][unit_amount]', String(unitAmount));
    form.set('line_items[0][price_data][recurring][interval]', isAnnual ? 'year' : 'month');
    form.set('line_items[0][price_data][product_data][name]', `Safarn Pro (${isAnnual ? 'Annual' : 'Monthly'})`);

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    const session = await stripeRes.json();
    if (!stripeRes.ok) {
      throw new Error(session?.error?.message || 'Failed to create Stripe checkout session');
    }

    return new Response(JSON.stringify({ id: session.id, url: session.url }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected Stripe billing error';
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
