import type { WeatherDay } from '@/types';
import { WEATHER_FORECASTS, DEFAULT_WEATHER } from '@/data/mock/weather';
import { EXPLORE_DESTINATIONS } from '@/data/mock/destinations';

const WEATHER_CACHE_PREFIX = 'safarn_weather_v1_';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

const memCache = new Map<string, { days: WeatherDay[]; isLive: boolean; fetchedAt: number }>();

function mapWmoCode(code: number): { condition: WeatherDay['condition']; description: string } {
  if (code === 0) return { condition: 'sunny', description: 'Clear sky' };
  if (code === 1 || code === 2) return { condition: 'partly-cloudy', description: 'Partly cloudy' };
  if (code === 3 || code === 45 || code === 48) return { condition: 'cloudy', description: 'Overcast or misty' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { condition: 'rainy', description: 'Rain showers' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { condition: 'snowy', description: 'Snowfall' };
  if (code >= 95) return { condition: 'stormy', description: 'Thunderstorms' };
  return { condition: 'partly-cloudy', description: 'Variable skies' };
}

async function resolveCoordinates(
  destinationId?: string,
  cityName?: string
): Promise<{ lat: number; lng: number } | null> {
  if (destinationId) {
    const dest = EXPLORE_DESTINATIONS.find((d) => d.id === destinationId);
    if (dest?.coordinates) return dest.coordinates;
  }

  const lookupName = cityName || destinationId?.replace(/^dest-/, '');
  if (!lookupName) return null;

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(lookupName)}&count=1&language=en&format=json`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const first = json?.results?.[0];
    if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
      return { lat: first.latitude, lng: first.longitude };
    }
  } catch {
    return null;
  }
  return null;
}

export const weatherService = {
  async getForecast(params: {
    destinationId?: string;
    cityName?: string;
  }): Promise<{ days: WeatherDay[]; isLive: boolean }> {
    const cacheKey = `${params.destinationId || ''}:${params.cityName || ''}`.toLowerCase();
    const inMem = memCache.get(cacheKey);
    if (inMem && Date.now() - inMem.fetchedAt < CACHE_TTL_MS) {
      return { days: inMem.days, isLive: inMem.isLive };
    }

    try {
      const raw = sessionStorage.getItem(`${WEATHER_CACHE_PREFIX}${cacheKey}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { days: WeatherDay[]; isLive: boolean; fetchedAt: number };
        if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS && Array.isArray(parsed.days)) {
          memCache.set(cacheKey, parsed);
          return { days: parsed.days, isLive: parsed.isLive };
        }
      }
    } catch {
      // Ignore storage error
    }

    const coords = await resolveCoordinates(params.destinationId, params.cityName);
    if (coords) {
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean` +
          `&timezone=auto&forecast_days=14`;
        const res = await fetch(url);
        if (res.ok) {
          const json = await res.json();
          const d = json?.daily;
          if (Array.isArray(d?.time)) {
            const days: WeatherDay[] = d.time.map((dateStr: string, idx: number) => {
              const { condition, description } = mapWmoCode(Number(d.weather_code?.[idx] ?? 1));
              return {
                date: dateStr,
                high: Math.round(Number(d.temperature_2m_max?.[idx] ?? 26)),
                low: Math.round(Number(d.temperature_2m_min?.[idx] ?? 18)),
                condition,
                humidity: Math.round(Number(d.relative_humidity_2m_mean?.[idx] ?? 60)),
                description,
              };
            });
            const entry = { days, isLive: true, fetchedAt: Date.now() };
            memCache.set(cacheKey, entry);
            try {
              sessionStorage.setItem(`${WEATHER_CACHE_PREFIX}${cacheKey}`, JSON.stringify(entry));
            } catch {
              // Ignore
            }
            return { days, isLive: true };
          }
        }
      } catch {
        // Fallback below
      }
    }

    const fallback = (params.destinationId && WEATHER_FORECASTS[params.destinationId]) || DEFAULT_WEATHER;
    return { days: fallback, isLive: false };
  },

  async getForDestination(destinationId: string, cityName?: string): Promise<WeatherDay[]> {
    const { days } = await weatherService.getForecast({ destinationId, cityName });
    return days;
  },

  async getForDateRange(
    destinationId: string,
    startDate: string,
    endDate: string,
    cityName?: string
  ): Promise<WeatherDay[]> {
    const forecast = await weatherService.getForDestination(destinationId, cityName);
    return forecast.filter((day) => day.date >= startDate && day.date <= endDate);
  },
};
