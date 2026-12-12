import { parseISO, differenceInDays, eachDayOfInterval, format, isValid } from 'date-fns';
import type { ItineraryDay, CityStop, Activity, Trip } from '@/types';

/**
 * Calculates the number of nights between two dates.
 */
export function calculateNights(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end)) return 0;

  const diff = differenceInDays(end, start);
  return diff > 0 ? diff : 0;
}

/**
 * Calculates the total number of inclusive calendar days (nights + 1).
 */
export function calculateDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  if (!isValid(start) || !isValid(end) || end < start) return 0;
  return calculateNights(startDate, endDate) + 1;
}

export function formatNights(nights: number): string {
  return `${nights} ${nights === 1 ? 'Night' : 'Nights'}`;
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'Day' : 'Days'}`;
}

export function formatDurationSummary(startDate: string, endDate: string): { nights: number; days: number; label: string } {
  const nights = calculateNights(startDate, endDate);
  const days = calculateDays(startDate, endDate);
  if (days === 0) return { nights: 0, days: 0, label: '0 Days' };
  if (nights === 0) return { nights: 0, days: 1, label: '1 Day (Day Trip)' };
  return {
    nights,
    days,
    label: `${formatNights(nights)} · ${formatDays(days)}`,
  };
}

/**
 * Computes exact day counts for each city stop so city.nights always matches
 * the rendered days. When all nights in the trip are allocated (allocatedNights === totalNights),
 * the final city also receives the departure day (Day N+1).
 * When nights remain unallocated (allocatedNights < totalNights), extra days stay unallocated (cityId: '')
 * rather than inflating the last city's day count beyond its `nights`.
 */
export function computeCityDayCounts(totalDays: number, cities: CityStop[]): number[] {
  if (cities.length === 0 || totalDays <= 0) return cities.map(() => 0);

  const totalNights = Math.max(0, totalDays - 1);
  if (totalNights === 0) {
    // Same-day trip: first city gets Day 1, rest get 0
    return cities.map((_, idx) => (idx === 0 ? 1 : 0));
  }

  const allocatedNights = cities.reduce((sum, c) => sum + Math.max(1, c.nights), 0);
  const counts: number[] = [];
  let usedDays = 0;

  for (let i = 0; i < cities.length; i++) {
    const isLast = i === cities.length - 1;
    const remainingDays = Math.max(0, totalDays - usedDays);
    const desiredNights = Math.max(1, cities[i].nights);

    let daysForCity = Math.min(remainingDays, desiredNights);
    if (isLast && allocatedNights >= totalNights) {
      daysForCity = remainingDays;
    }

    counts.push(daysForCity);
    usedDays += daysForCity;
  }

  return counts;
}

/**
 * Trims city nights from the end backward so total allocated nights do not exceed `maxNights`.
 */
export function trimCitiesToMaxNights(cities: CityStop[], maxNights: number): CityStop[] {
  if (maxNights <= 0) {
    return cities.length > 0 ? [{ ...cities[0], nights: 0 }] : [];
  }

  let updated = cities.map(c => ({ ...c, nights: Math.max(1, c.nights) }));
  let total = updated.reduce((sum, c) => sum + c.nights, 0);

  // If there are more cities than nights, drop trailing cities first
  while (updated.length > maxNights && updated.length > 1) {
    const removed = updated.pop()!;
    total -= removed.nights;
  }

  // Trim excess nights from the last city backward down to minimum 1 night each
  for (let i = updated.length - 1; i >= 0 && total > maxNights; i--) {
    const reducible = updated[i].nights - 1;
    if (reducible > 0) {
      const cut = Math.min(reducible, total - maxNights);
      updated[i] = { ...updated[i], nights: updated[i].nights - cut };
      total -= cut;
    }
  }

  return updated;
}

export interface OrphanedActivity {
  activity: Activity;
  originalDayId: string;
  originalCityId: string;
}

export interface DateAnalysisResult {
  requiresReconciliation: boolean;
  orphanedActivities: OrphanedActivity[];
}

/**
 * Analyzes proposed date/city changes to identify any activities that would be lost.
 */
export function analyzeDateChanges(
  trip: Trip,
  proposedStartDate: string,
  proposedEndDate: string,
  proposedCities: CityStop[]
): DateAnalysisResult {
  const orphanedActivities: OrphanedActivity[] = [];

  if (!isValid(parseISO(proposedStartDate)) || !isValid(parseISO(proposedEndDate))) {
    return { requiresReconciliation: false, orphanedActivities };
  }

  const start = parseISO(proposedStartDate);
  const end = parseISO(proposedEndDate);
  if (end < start) {
    return { requiresReconciliation: false, orphanedActivities };
  }

  const daysInInterval = eachDayOfInterval({ start, end });
  const dayCounts = computeCityDayCounts(daysInInterval.length, proposedCities);

  // Group existing days by city
  const oldDaysByCity: Record<string, ItineraryDay[]> = {};
  trip.days.forEach(day => {
    if (!oldDaysByCity[day.cityId]) oldDaysByCity[day.cityId] = [];
    oldDaysByCity[day.cityId].push(day);
  });

  for (let i = 0; i < proposedCities.length; i++) {
    const city = proposedCities[i];
    const daysToAllocate = dayCounts[i] ?? 0;
    const oldCityDays = oldDaysByCity[city.id] || [];

    if (oldCityDays.length > daysToAllocate) {
      for (let orphanIdx = daysToAllocate; orphanIdx < oldCityDays.length; orphanIdx++) {
        oldCityDays[orphanIdx].activities.forEach(activity => {
          orphanedActivities.push({
            activity,
            originalDayId: oldCityDays[orphanIdx].id,
            originalCityId: city.id
          });
        });
      }
    }
  }

  // Check for cities that were completely removed
  const proposedCityIds = new Set(proposedCities.map(c => c.id));
  trip.cities.forEach(oldCity => {
    if (!proposedCityIds.has(oldCity.id)) {
      const days = oldDaysByCity[oldCity.id] || [];
      days.forEach(day => {
        day.activities.forEach(activity => {
          orphanedActivities.push({
            activity,
            originalDayId: day.id,
            originalCityId: oldCity.id
          });
        });
      });
    }
  });

  // Also check unallocated days that are truncated when endDate shrinks
  const totalAllocatedDays = dayCounts.reduce((s, n) => s + n, 0);
  const proposedUnallocatedCount = Math.max(0, daysInInterval.length - totalAllocatedDays);
  const oldUnallocatedDays = oldDaysByCity[''] || [];
  if (oldUnallocatedDays.length > proposedUnallocatedCount) {
    for (let idx = proposedUnallocatedCount; idx < oldUnallocatedDays.length; idx++) {
      oldUnallocatedDays[idx].activities.forEach(activity => {
        orphanedActivities.push({
          activity,
          originalDayId: oldUnallocatedDays[idx].id,
          originalCityId: '',
        });
      });
    }
  }

  return {
    requiresReconciliation: orphanedActivities.length > 0,
    orphanedActivities
  };
}

/**
 * Generates an array of day objects between startDate and endDate.
 * Allocates days to cities sequentially based on their `nights` property.
 */
export function generateItineraryDays(
  tripId: string,
  startDate: string,
  endDate: string,
  cities: CityStop[],
  oldDays: ItineraryDay[] = []
): ItineraryDay[] {
  if (!startDate || !endDate) return [];
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (!isValid(start) || !isValid(end)) return [];
  if (end < start) return [];

  const daysInInterval = eachDayOfInterval({ start, end });
  const dayCounts = computeCityDayCounts(daysInInterval.length, cities);

  const oldDaysByCity: Record<string, ItineraryDay[]> = {};
  oldDays.forEach(day => {
    if (!oldDaysByCity[day.cityId]) {
      oldDaysByCity[day.cityId] = [];
    }
    oldDaysByCity[day.cityId].push(day);
  });

  const newDays: ItineraryDay[] = [];
  let dateIndex = 0;

  for (let i = 0; i < cities.length; i++) {
    const city = cities[i];
    const daysToAllocate = dayCounts[i] ?? 0;
    const oldCityDays = oldDaysByCity[city.id] || [];

    for (let dayOffset = 0; dayOffset < daysToAllocate; dayOffset++) {
      if (dateIndex >= daysInInterval.length) break;

      const date = daysInInterval[dateIndex];
      const formattedDate = format(date, 'yyyy-MM-dd');

      let activities: Activity[] = [];
      let oldDayId: string = crypto.randomUUID();

      if (dayOffset < oldCityDays.length) {
        activities = [...oldCityDays[dayOffset].activities];
        oldDayId = oldCityDays[dayOffset].id;
      }

      newDays.push({
        id: oldDayId,
        tripId,
        date: formattedDate,
        dayNumber: dateIndex + 1,
        cityId: city.id,
        activities
      });

      dateIndex++;
    }
  }

  const oldUnallocated = oldDaysByCity[''] || [];
  let unallocOffset = 0;
  while (dateIndex < daysInInterval.length) {
    const date = daysInInterval[dateIndex];
    const reused = oldUnallocated[unallocOffset];
    newDays.push({
      id: reused ? reused.id : crypto.randomUUID(),
      tripId,
      date: format(date, 'yyyy-MM-dd'),
      dayNumber: dateIndex + 1,
      cityId: '',
      activities: reused ? [...reused.activities] : []
    });
    dateIndex++;
    unallocOffset++;
  }

  return newDays;
}
