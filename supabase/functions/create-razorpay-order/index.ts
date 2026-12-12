// Supabase Edge Function scaffold for Razorpay Checkout
// Deploy with: supabase functions deploy create-razorpay-order
// Required secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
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
    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({ error: 'Razorpay secrets are not configured on this Supabase project.' }),
        { status: 501, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { cycle } = await req.json();
    const amountPaise = cycle === 'annual' ? 399 * 12 * 100 : 499 * 100;
    const auth = btoa(`${keyId}:${keySecret}`);

    const orderRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `safarn_${Date.now()}`,
        notes: { plan: 'pro', cycle: cycle === 'annual' ? 'annual' : 'monthly' },
      }),
    });

    const order = await orderRes.json();
    if (!orderRes.ok) {
      throw new Error(order?.error?.description || 'Failed to create Razorpay order');
    }

    return new Response(
      JSON.stringify({ orderId: order.id, amount: order.amount, currency: order.currency }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected billing error';
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
