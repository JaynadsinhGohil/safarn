import type { Currency } from '@/types';

const FX_CACHE_KEY = 'safarn_fx_rates_v1';
const FX_CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

// Initial fallback rates relative to INR (overwritten dynamically when live FX API responds)
const FALLBACK_RATES_FROM_INR: Record<Currency, number> = {
  INR: 1,
  USD: 0.0118,
  EUR: 0.0109,
  GBP: 0.0093,
};

let activeRates: Record<Currency, number> = { ...FALLBACK_RATES_FROM_INR };
let ratesUpdatedAt: string | null = null;
let isLiveRates = false;
let pendingFetch: Promise<boolean> | null = null;

// Hydrate cached rates synchronously on module load
try {
  const cachedRaw = localStorage.getItem(FX_CACHE_KEY);
  if (cachedRaw) {
    const cached = JSON.parse(cachedRaw) as {
      rates: Record<Currency, number>;
      updatedAt: string;
      fetchedAtMs: number;
    };
    if (cached?.rates?.USD && cached?.rates?.EUR && cached?.rates?.GBP) {
      activeRates = { ...FALLBACK_RATES_FROM_INR, ...cached.rates, INR: 1 };
      ratesUpdatedAt = cached.updatedAt || null;
      isLiveRates = Date.now() - cached.fetchedAtMs < FX_CACHE_TTL_MS;
    }
  }
} catch {
  // Ignore malformed cache
}

const SYMBOLS: Record<Currency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function persistRates(rates: Record<Currency, number>, updatedAt: string) {
  activeRates = { ...rates, INR: 1 };
  ratesUpdatedAt = updatedAt;
  isLiveRates = true;
  try {
    localStorage.setItem(
      FX_CACHE_KEY,
      JSON.stringify({ rates: activeRates, updatedAt, fetchedAtMs: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export async function refreshLiveRates(force = false): Promise<boolean> {
  if (!force && isLiveRates && ratesUpdatedAt) {
    try {
      const cached = JSON.parse(localStorage.getItem(FX_CACHE_KEY) || '{}');
      if (cached.fetchedAtMs && Date.now() - cached.fetchedAtMs < FX_CACHE_TTL_MS) {
        return true;
      }
    } catch {
      // Continue to fetch
    }
  }

  if (pendingFetch) return pendingFetch;

  pendingFetch = (async () => {
    try {
      // Primary: Open ExchangeRate-API (no API key, CORS enabled, supports INR base)
      const res = await fetch('https://open.er-api.com/v6/latest/INR');
      if (res.ok) {
        const json = await res.json();
        const r = json?.rates;
        if (r?.USD && r?.EUR && r?.GBP) {
          persistRates(
            { INR: 1, USD: Number(r.USD), EUR: Number(r.EUR), GBP: Number(r.GBP) },
            json.time_last_update_utc || new Date().toISOString()
          );
          return true;
        }
      }
    } catch {
      // Try backup API
    }

    try {
      // Backup: Frankfurter ECB rates
      const res = await fetch('https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP');
      if (res.ok) {
        const json = await res.json();
        const r = json?.rates;
        if (r?.USD && r?.EUR && r?.GBP) {
          persistRates(
            { INR: 1, USD: Number(r.USD), EUR: Number(r.EUR), GBP: Number(r.GBP) },
            json.date || new Date().toISOString()
          );
          return true;
        }
      }
    } catch {
      // Keep fallback rates
    }
    return false;
  })().finally(() => {
    pendingFetch = null;
  });

  return pendingFetch;
}

export function convert(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  const inrAmount = from === 'INR' ? amount : amount / activeRates[from];
  return inrAmount * activeRates[to];
}

export function formatCurrency(amount: number, currency: Currency = 'INR'): string {
  const symbol = SYMBOLS[currency];
  if (currency === 'INR') {
    return `${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  }
  return `${symbol}${amount.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}`;
}

export function formatFromINR(amountINR: number, targetCurrency: Currency): string {
  const converted = convert(amountINR, 'INR', targetCurrency);
  return formatCurrency(converted, targetCurrency);
}

export const currencyService = {
  convert,
  format: formatCurrency,
  formatFromINR,
  refreshLiveRates,
  getRateStatus: () => ({
    isLive: isLiveRates,
    updatedAt: ratesUpdatedAt,
    rates: { ...activeRates },
  }),
  getSymbol: (c: Currency) => SYMBOLS[c],
  getCurrencies: (): Currency[] => ['INR', 'USD', 'EUR', 'GBP'],
};
