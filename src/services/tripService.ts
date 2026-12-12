import { supabase } from '@/lib/supabase';
import type { Trip, TripStatus, CityStop, ItineraryDay, Activity, TravelSegment, ExpenseCategory, Currency } from '@/types';
import type { Database } from '@/types/supabase';
import { mockDb } from './mockDb';
import { TripRepository } from '@/repositories/TripRepository';
import type { FullTripRow } from '@/repositories/TripRepository';
import { parseISO, isAfter, isBefore, isToday } from 'date-fns';
import { generateItineraryDays } from '@/lib/dateUtils';

export const DEFAULT_TRIP_COVER =
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop';

const tripSaveQueues = new Map<string, Promise<unknown>>();

function enqueueTripSave<T>(tripId: string, task: () => Promise<T>): Promise<T> {
  const previous = tripSaveQueues.get(tripId) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  const tracked = next.finally(() => {
    if (tripSaveQueues.get(tripId) === tracked) {
      tripSaveQueues.delete(tripId);
    }
  });
  tripSaveQueues.set(tripId, tracked);
  return next;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toUuid(id: string | undefined, map: Map<string, string>): string {
  if (id && UUID_REGEX.test(id)) return id;
  if (id && map.has(id)) return map.get(id)!;
  const generated = crypto.randomUUID();
  if (id) map.set(id, generated);
  return generated;
}

function normalizeTimeForPostgres(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (amPmMatch) {
    let hours = parseInt(amPmMatch[1], 10);
    const minutes = amPmMatch[2];
    const seconds = amPmMatch[3] || '00';
    const period = amPmMatch[4].toUpperCase();
    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    if (hours >= 0 && hours <= 23) {
      return `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
    }
    return null;
  }

  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (h24Match) {
    const hours = parseInt(h24Match[1], 10);
    const minutes = parseInt(h24Match[2], 10);
    const seconds = parseInt(h24Match[3] || '0', 10);
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59 && seconds >= 0 && seconds <= 59) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
  }

  return null;
}

const VALID_ACTIVITY_TYPES = new Set<Database['public']['Enums']['activity_type']>([
  'sightseeing',
  'food',
  'relaxation',
  'adventure',
  'culture',
  'nature',
  'spiritual',
  'custom',
]);

function normalizeActivityType(type?: string): Database['public']['Enums']['activity_type'] {
  if (type && VALID_ACTIVITY_TYPES.has(type as Database['public']['Enums']['activity_type'])) {
    return type as Database['public']['Enums']['activity_type'];
  }
  return 'custom';
}

const VALID_TRAVEL_MODES = new Set<Database['public']['Enums']['travel_mode']>([
  'flight',
  'train',
  'bus',
  'cab',
  'self-drive',
]);

function normalizeTravelMode(mode?: string): Database['public']['Enums']['travel_mode'] {
  if (mode && VALID_TRAVEL_MODES.has(mode as Database['public']['Enums']['travel_mode'])) {
    return mode as Database['public']['Enums']['travel_mode'];
  }
  return 'flight';
}

const VALID_EXPENSE_CATEGORIES = new Set<ExpenseCategory>([
  'transport',
  'accommodation',
  'activities',
  'food',
  'other',
]);

function normalizeExpenseCategory(category?: string): ExpenseCategory {
  if (category === 'travel') return 'transport';
  if (category && VALID_EXPENSE_CATEGORIES.has(category as ExpenseCategory)) {
    return category as ExpenseCategory;
  }
  return 'other';
}

export function deriveTripStatus(startDate: string, endDate: string, currentStatus?: TripStatus): TripStatus {
  if (currentStatus === 'draft') return 'draft';
  try {
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    const now = new Date();
    if (isBefore(end, now) && !isToday(end)) return 'completed';
    if (isAfter(start, now) && !isToday(start)) return 'upcoming';
    return 'ongoing';
  } catch {
    return currentStatus ?? 'upcoming';
  }
}

// Data Mappers
function mapSupabaseTrip(row: FullTripRow): Trip {
  const budgetRow = Array.isArray(row.budgets) ? row.budgets[0] : row.budgets;
  const catRows = budgetRow?.budget_categories || [];
  const getCatAmount = (cat: ExpenseCategory) =>
    Number(catRows.find(c => c.category === cat)?.amount ?? 0);

  const cities: CityStop[] = row.city_stops
    ? row.city_stops
        .map(c => ({
          id: c.id,
          tripId: c.trip_id,
          destinationId: c.destination_id || '',
          name: c.name,
          nights: c.nights,
          order: c.order_index,
        }))
        .sort((a, b) => a.order - b.order)
    : [];

  // Deduplicate travel segments by fromCityId -> toCityId
  const seenSegments = new Set<string>();
  const travelSegments: TravelSegment[] = [];
  if (row.travel_segments) {
    for (const s of row.travel_segments) {
      const key = `${s.from_city_id}->${s.to_city_id}`;
      if (seenSegments.has(key)) continue;
      seenSegments.add(key);
      travelSegments.push({
        id: s.id,
        fromCityId: s.from_city_id,
        toCityId: s.to_city_id,
        mode: s.mode as TravelSegment['mode'],
        estimatedTime: s.estimated_time || undefined,
        estimatedCost: s.estimated_cost != null ? Number(s.estimated_cost) : undefined,
        departureTime: s.departure_time || undefined,
        arrivalTime: s.arrival_time || undefined,
      });
    }
  }

  // Deduplicate itinerary days by dayNumber, merging activities
  const daysByNumber = new Map<number, ItineraryDay>();
  if (row.itinerary_days) {
    const sortedRawDays = [...row.itinerary_days].sort((a, b) => a.day_number - b.day_number);
    for (const d of sortedRawDays) {
      const mappedActivities: Activity[] = d.trip_activities
        ? d.trip_activities
            .map(a => ({
              id: a.id,
              dayId: a.day_id,
              title: a.title,
              description: a.description || undefined,
              time: a.time ? a.time.substring(0, 5) : undefined,
              location: a.location || undefined,
              estimatedCost: a.estimated_cost != null ? Number(a.estimated_cost) : undefined,
              type: a.type as Activity['type'],
              order: a.order_index,
            }))
            .sort((a, b) => (a.order || 0) - (b.order || 0))
        : [];

      const existingDay = daysByNumber.get(d.day_number);
      if (existingDay) {
        const seenActIds = new Set(existingDay.activities.map(a => a.id));
        for (const act of mappedActivities) {
          if (!seenActIds.has(act.id)) {
            existingDay.activities.push({ ...act, dayId: existingDay.id });
            seenActIds.add(act.id);
          }
        }
      } else {
        daysByNumber.set(d.day_number, {
          id: d.id,
          tripId: d.trip_id,
          date: d.date,
          dayNumber: d.day_number,
          cityId: d.city_id,
          activities: mappedActivities,
        });
      }
    }
  }

  const dedupedRawDays = Array.from(daysByNumber.values()).sort((a, b) => a.dayNumber - b.dayNumber);
  const reconciledDays =
    cities.length > 0
      ? generateItineraryDays(row.id, row.start_date, row.end_date, cities, dedupedRawDays)
      : dedupedRawDays;

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date,
    type: row.type,
    travelers: row.travelers,
    coverImage: row.cover_image || DEFAULT_TRIP_COVER,
    status: row.status as TripStatus,
    notes: row.notes || undefined,
    isPublic: row.is_public,
    shareId: row.share_id || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    budget: budgetRow
      ? {
          totalEstimated: Number(budgetRow.total_estimated ?? 0),
          totalActual: budgetRow.total_actual != null ? Number(budgetRow.total_actual) : undefined,
          currency: budgetRow.currency || 'INR',
          categories: {
            travel: getCatAmount('transport'),
            accommodation: getCatAmount('accommodation'),
            activities: getCatAmount('activities'),
            food: getCatAmount('food'),
            other: getCatAmount('other'),
          },
        }
      : { totalEstimated: 0, currency: 'INR', categories: { travel: 0, accommodation: 0, activities: 0 } },
    expenses: row.expenses
      ? row.expenses.map(e => ({
          id: e.id,
          tripId: e.trip_id,
          title: e.title,
          amount: Number(e.amount),
          currency: (e.currency || 'INR') as Currency,
          category: e.category,
          date: e.date,
          paidBy: e.paid_by || 'You',
          notes: e.notes || undefined,
        }))
      : [],
    cities,
    travelSegments,
    days: reconciledDays,
  };
}

async function syncNestedTripData(tripId: string, ownerId: string, tripData: Partial<Trip>): Promise<void> {
  const cityIdMap = new Map<string, string>();
  const dayIdMap = new Map<string, string>();
  const actIdMap = new Map<string, string>();
  const segIdMap = new Map<string, string>();
  const expIdMap = new Map<string, string>();

  let validCityIds = new Set<string>();

  if (tripData.cities !== undefined) {
    const cityRows = tripData.cities.map((c, idx) => {
      const id = toUuid(c.id, cityIdMap);
      validCityIds.add(id);
      return {
        id,
        trip_id: tripId,
        destination_id: c.destinationId || null,
        name: c.name,
        nights: c.nights || 1,
        order_index: idx,
      };
    });
    await TripRepository.syncCityStops(tripId, cityRows);
  } else {
    const current = await TripRepository.getTripById(tripId);
    if (current?.city_stops) {
      validCityIds = new Set(current.city_stops.map(c => c.id));
    }
  }

  if (tripData.travelSegments !== undefined) {
    const seenSegKeys = new Set<string>();
    const segmentRows = tripData.travelSegments
      .map(s => {
        const fromId = toUuid(s.fromCityId, cityIdMap);
        const toId = toUuid(s.toCityId, cityIdMap);
        if (!validCityIds.has(fromId) || !validCityIds.has(toId)) return null;
        const key = `${fromId}->${toId}`;
        if (seenSegKeys.has(key)) return null;
        seenSegKeys.add(key);
        return {
          id: toUuid(s.id, segIdMap),
          trip_id: tripId,
          from_city_id: fromId,
          to_city_id: toId,
          mode: normalizeTravelMode(s.mode),
          estimated_time: s.estimatedTime || null,
          estimated_cost: s.estimatedCost ?? null,
          departure_time: s.departureTime || null,
          arrival_time: s.arrivalTime || null,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    await TripRepository.syncTravelSegments(tripId, segmentRows);
  }

  if (tripData.days !== undefined) {
    const fallbackCityId = Array.from(validCityIds)[0];
    const dayRows: Array<{ id: string; trip_id: string; city_id: string; date: string; day_number: number }> = [];
    const seenDayNumbers = new Set<number>();
    const activityRows: Array<{
      id: string;
      trip_id: string;
      day_id: string;
      title: string;
      description: string | null;
      time: string | null;
      location: string | null;
      estimated_cost: number | null;
      type: Database['public']['Enums']['activity_type'];
      order_index: number;
    }> = [];

    for (const d of tripData.days) {
      if (seenDayNumbers.has(d.dayNumber)) continue;
      const mappedCityId = d.cityId ? toUuid(d.cityId, cityIdMap) : fallbackCityId;
      if (!mappedCityId || !validCityIds.has(mappedCityId)) continue;
      seenDayNumbers.add(d.dayNumber);

      const dayUuid = toUuid(d.id, dayIdMap);
      dayRows.push({
        id: dayUuid,
        trip_id: tripId,
        city_id: mappedCityId,
        date: d.date,
        day_number: d.dayNumber,
      });

      if (d.activities) {
        d.activities.forEach((a, idx) => {
          activityRows.push({
            id: toUuid(a.id, actIdMap),
            trip_id: tripId,
            day_id: dayUuid,
            title: a.title,
            description: a.description || null,
            time: normalizeTimeForPostgres(a.time),
            location: a.location || null,
            estimated_cost: a.estimatedCost ?? null,
            type: normalizeActivityType(a.type),
            order_index: idx,
          });
        });
      }
    }

    await TripRepository.syncItineraryDays(tripId, dayRows);
    await TripRepository.syncTripActivities(tripId, activityRows);
  }

  if (tripData.budget !== undefined) {
    await TripRepository.syncBudget(tripId, {
      total_estimated: tripData.budget.totalEstimated ?? 0,
      total_actual: tripData.budget.totalActual ?? null,
      currency: tripData.budget.currency || 'INR',
      categories: [
        { category: 'transport', amount: tripData.budget.categories?.travel ?? 0 },
        { category: 'accommodation', amount: tripData.budget.categories?.accommodation ?? 0 },
        { category: 'activities', amount: tripData.budget.categories?.activities ?? 0 },
        { category: 'food', amount: tripData.budget.categories?.food ?? 0 },
        { category: 'other', amount: tripData.budget.categories?.other ?? 0 },
      ],
    });
  }

  if (tripData.expenses !== undefined) {
    const expenseRows = tripData.expenses.map(e => ({
      id: toUuid(e.id, expIdMap),
      trip_id: tripId,
      title: e.title,
      amount: e.amount,
      currency: e.currency || 'INR',
      category: normalizeExpenseCategory(e.category),
      date: e.date,
      paid_by: e.paidBy || null,
      notes: e.notes || null,
    }));
    await TripRepository.syncExpenses(tripId, expenseRows);
  }

  if (tripData.isPublic !== undefined || tripData.shareId !== undefined) {
    await TripRepository.syncPublicShare(
      tripId,
      ownerId,
      tripData.isPublic ?? false,
      tripData.shareId || null
    );
  }
}

export const tripService = {
  async isAuthenticated(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id || null;
  },

  getTrips: async (): Promise<Trip[]> => {
    const userId = await tripService.isAuthenticated();
    if (!userId) return mockDb.getTrips();

    const rows = await TripRepository.getFullTrips();
    return rows.map(mapSupabaseTrip);
  },

  getTripById: async (id: string): Promise<Trip | undefined> => {
    const userId = await tripService.isAuthenticated();
    if (!userId) {
      const trips = await mockDb.getTrips();
      return trips.find(t => t.id === id);
    }

    const row = await TripRepository.getTripById(id);
    if (!row) return undefined;
    const mapped = mapSupabaseTrip(row);

    // Self-heal duplicate itinerary_days or travel_segments in Supabase if present
    const hasDuplicateDays = (row.itinerary_days?.length || 0) !== mapped.days.length;
    const hasDuplicateSegments = (row.travel_segments?.length || 0) !== mapped.travelSegments.length;
    if (hasDuplicateDays || hasDuplicateSegments) {
      enqueueTripSave(id, async () => {
        await syncNestedTripData(id, row.user_id, {
          days: mapped.days,
          travelSegments: mapped.travelSegments,
        });
      }).catch(err => console.warn('Background deduplication cleanup failed:', err));
    }

    return mapped;
  },

  getTripByShareId: async (shareId: string): Promise<Trip | undefined> => {
    try {
      const row = await TripRepository.getTripByShareId(shareId);
      if (row) return mapSupabaseTrip(row);
    } catch {
      // Fallback to local mockDb below
    }

    const localTrips = await mockDb.getTrips();
    return localTrips.find(t => t.shareId === shareId && t.isPublic);
  },

  createTrip: async (tripData: Partial<Trip>): Promise<Trip> => {
    const userId = await tripService.isAuthenticated();
    if (!userId) {
      const trips = await mockDb.getTrips();
      const startDate = tripData.startDate || new Date().toISOString().split('T')[0];
      const endDate = tripData.endDate || startDate;
      const status = deriveTripStatus(startDate, endDate, tripData.status);
      const newTrip: Trip = {
        id: `trip-${Date.now()}`,
        userId: 'user-1',
        name: tripData.name || 'Untitled Trip',
        startDate,
        endDate,
        type: tripData.type || 'Custom',
        travelers: tripData.travelers || 1,
        coverImage: tripData.coverImage || DEFAULT_TRIP_COVER,
        status,
        notes: tripData.notes,
        budget: tripData.budget || { totalEstimated: 0, currency: 'INR', categories: { travel: 0, accommodation: 0, activities: 0 } },
        cities: tripData.cities || [],
        travelSegments: tripData.travelSegments || [],
        days: tripData.days || [],
        expenses: tripData.expenses || [],
        isPublic: tripData.isPublic ?? false,
        shareId: tripData.shareId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await mockDb.saveTrips([newTrip, ...trips]);
      return newTrip;
    }

    const startDate = tripData.startDate || new Date().toISOString().split('T')[0];
    const endDate = tripData.endDate || startDate;
    const status = deriveTripStatus(startDate, endDate, tripData.status);

    const createdTripRow = await TripRepository.createTrip(
      {
        user_id: userId,
        name: tripData.name || 'Untitled Trip',
        start_date: startDate,
        end_date: endDate,
        type: tripData.type || 'Custom',
        travelers: tripData.travelers || 1,
        cover_image: tripData.coverImage || DEFAULT_TRIP_COVER,
        status: status as Database['public']['Enums']['trip_status'],
        notes: tripData.notes || null,
        is_public: tripData.isPublic ?? false,
        share_id: tripData.shareId || null,
      },
      userId
    );

    await syncNestedTripData(createdTripRow.id, userId, tripData);

    const fullTrip = await TripRepository.getTripById(createdTripRow.id);
    return mapSupabaseTrip(fullTrip!);
  },

  updateTrip: async (id: string, tripData: Partial<Trip>): Promise<Trip> => {
    const userId = await tripService.isAuthenticated();
    if (!userId) {
      const trips = await mockDb.getTrips();
      const index = trips.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Trip not found');
      const existing = trips[index];
      let status = tripData.status ?? existing.status;
      if ((tripData.startDate || tripData.endDate) && status !== 'draft') {
        status = deriveTripStatus(tripData.startDate ?? existing.startDate, tripData.endDate ?? existing.endDate, status);
      }
      const updatedTrip = { ...existing, ...tripData, status, updatedAt: new Date().toISOString() };
      trips[index] = updatedTrip;
      await mockDb.saveTrips(trips);
      return updatedTrip;
    }

    return enqueueTripSave(id, async () => {
      const existing = await TripRepository.getTripById(id);
      if (!existing) throw new Error('Trip not found');
      let status = tripData.status ?? existing.status;
      if ((tripData.startDate || tripData.endDate) && status !== 'draft') {
        status = deriveTripStatus(
          tripData.startDate ?? existing.start_date,
          tripData.endDate ?? existing.end_date,
          status as TripStatus
        );
      }

      const updatePayload: Database['public']['Tables']['trips']['Update'] = {
        updated_at: new Date().toISOString(),
      };
      if (tripData.name !== undefined) updatePayload.name = tripData.name;
      if (tripData.startDate !== undefined) updatePayload.start_date = tripData.startDate;
      if (tripData.endDate !== undefined) updatePayload.end_date = tripData.endDate;
      if (tripData.type !== undefined) updatePayload.type = tripData.type;
      if (tripData.travelers !== undefined) updatePayload.travelers = tripData.travelers;
      if (tripData.coverImage !== undefined) updatePayload.cover_image = tripData.coverImage || DEFAULT_TRIP_COVER;
      if (tripData.status !== undefined || tripData.startDate || tripData.endDate) {
        updatePayload.status = status as Database['public']['Enums']['trip_status'];
      }
      if (tripData.notes !== undefined) updatePayload.notes = tripData.notes || null;
      if (tripData.isPublic !== undefined) updatePayload.is_public = tripData.isPublic;
      if (tripData.shareId !== undefined) updatePayload.share_id = tripData.shareId || null;

      await TripRepository.updateTrip(id, updatePayload);
      await syncNestedTripData(id, existing.user_id, tripData);

      const fullTrip = await TripRepository.getTripById(id);
      return mapSupabaseTrip(fullTrip!);
    });
  },

  deleteTrip: async (id: string): Promise<void> => {
    const userId = await tripService.isAuthenticated();
    if (!userId) {
      const trips = await mockDb.getTrips();
      await mockDb.saveTrips(trips.filter(t => t.id !== id));
      return;
    }
    await TripRepository.deleteTrip(id);
  },

  duplicateTrip: async (id: string): Promise<Trip> => {
    let trip = await tripService.getTripById(id);
    if (!trip) {
      // Also check public share lookup if duplicating from a shared itinerary
      const { data } = await supabase
        .from('trips')
        .select('share_id')
        .eq('id', id)
        .eq('is_public', true)
        .single();
      if (data?.share_id) {
        trip = await tripService.getTripByShareId(data.share_id);
      }
    }
    if (!trip) throw new Error('Trip not found');
    const { id: _id, shareId: _shareId, isPublic: _isPublic, ...rest } = trip;
    return tripService.createTrip({ ...rest, name: `${trip.name} (Copy)`, status: 'draft', isPublic: false });
  },

  // GRANULAR OPERATIONS
  addCity: async (tripId: string, city: CityStop): Promise<CityStop> => {
    const created = await TripRepository.createCityStop({
      trip_id: tripId,
      destination_id: city.destinationId || null,
      name: city.name,
      nights: city.nights,
      order_index: city.order,
    });
    return { ...city, id: created.id };
  },

  updateCityStop: async (cityId: string, data: Partial<CityStop>): Promise<void> => {
    const payload: { nights?: number } = {};
    if (data.nights !== undefined) payload.nights = data.nights;
    if (Object.keys(payload).length > 0) {
      await TripRepository.updateCityStop(cityId, payload);
    }
  },

  removeCity: async (cityId: string): Promise<void> => {
    await TripRepository.deleteCityStop(cityId);
  },

  reorderCities: async (updates: { id: string; order: number }[]): Promise<void> => {
    await TripRepository.updateCityStopsOrder(updates.map(u => ({ id: u.id, order_index: u.order })));
  },

  addItineraryDay: async (tripId: string, cityId: string, day: ItineraryDay): Promise<ItineraryDay> => {
    const created = await TripRepository.createItineraryDay({
      trip_id: tripId,
      city_id: cityId,
      date: day.date,
      day_number: day.dayNumber,
    });
    return { ...day, id: created.id };
  },

  removeItineraryDay: async (dayId: string): Promise<void> => {
    await TripRepository.deleteItineraryDay(dayId);
  },

  addActivity: async (tripId: string, dayId: string, activity: Activity, order: number): Promise<Activity> => {
    const created = await TripRepository.createTripActivity({
      trip_id: tripId,
      day_id: dayId,
      title: activity.title,
      description: activity.description,
      time: normalizeTimeForPostgres(activity.time),
      location: activity.location,
      estimated_cost: activity.estimatedCost,
      type: normalizeActivityType(activity.type),
      order_index: order,
    });
    return { ...activity, id: created.id };
  },

  updateActivity: async (activityId: string, data: Partial<Activity>): Promise<void> => {
    const updatePayload: Record<string, unknown> = {};
    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.description !== undefined) updatePayload.description = data.description;
    if (data.time !== undefined) updatePayload.time = normalizeTimeForPostgres(data.time);
    if (data.location !== undefined) updatePayload.location = data.location;
    if (data.estimatedCost !== undefined) updatePayload.estimated_cost = data.estimatedCost;
    if (data.type !== undefined) updatePayload.type = normalizeActivityType(data.type);
    if (data.dayId !== undefined) updatePayload.day_id = data.dayId;

    if (Object.keys(updatePayload).length > 0) {
      await TripRepository.updateTripActivity(activityId, updatePayload);
    }
  },

  removeActivity: async (activityId: string): Promise<void> => {
    await TripRepository.deleteTripActivity(activityId);
  },

  reorderActivities: async (updates: { id: string; order: number }[]): Promise<void> => {
    await TripRepository.updateTripActivitiesOrder(updates.map(u => ({ id: u.id, order_index: u.order })));
  },

  addTravelSegment: async (tripId: string, segment: TravelSegment): Promise<TravelSegment> => {
    const created = await TripRepository.createTravelSegment({
      trip_id: tripId,
      from_city_id: segment.fromCityId,
      to_city_id: segment.toCityId,
      mode: normalizeTravelMode(segment.mode),
      estimated_time: segment.estimatedTime,
      estimated_cost: segment.estimatedCost,
      departure_time: segment.departureTime,
      arrival_time: segment.arrivalTime,
    });
    return { ...segment, id: created.id };
  },

  updateTravelSegmentMode: async (segmentId: string, mode: string): Promise<void> => {
    await TripRepository.updateTravelSegment(segmentId, { mode: normalizeTravelMode(mode) });
  },

  removeTravelSegment: async (segmentId: string): Promise<void> => {
    await TripRepository.deleteTravelSegment(segmentId);
  },
};
