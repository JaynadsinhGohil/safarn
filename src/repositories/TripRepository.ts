import { supabase } from '../lib/supabase';
import type { Database } from '../types/supabase';

type TripRow = Database['public']['Tables']['trips']['Row'];
type TripInsert = Database['public']['Tables']['trips']['Insert'];
type TripUpdate = Database['public']['Tables']['trips']['Update'];

export type FullTripRow = TripRow & {
  city_stops: Array<{
    id: string;
    trip_id: string;
    destination_id: string | null;
    name: string;
    nights: number;
    order_index: number;
  }>;
  travel_segments: Array<{
    id: string;
    trip_id: string;
    from_city_id: string;
    to_city_id: string;
    mode: string;
    estimated_time: string | null;
    estimated_cost: number | null;
    departure_time: string | null;
    arrival_time: string | null;
  }>;
  itinerary_days: Array<{
    id: string;
    trip_id: string;
    city_id: string;
    date: string;
    day_number: number;
    trip_activities: Array<{
      id: string;
      day_id: string;
      trip_id: string;
      catalog_activity_id: string | null;
      title: string;
      description: string | null;
      time: string | null;
      location: string | null;
      estimated_cost: number | null;
      type: string;
      order_index: number;
    }>;
  }>;
  budgets?: Array<{
    id: string;
    trip_id: string;
    total_estimated: number;
    total_actual: number | null;
    currency: string;
    budget_categories: Array<{
      id: string;
      budget_id: string;
      category: Database['public']['Enums']['expense_category'];
      amount: number;
    }>;
  }>;
  expenses?: Array<{
    id: string;
    trip_id: string;
    title: string;
    amount: number;
    currency: string;
    category: Database['public']['Enums']['expense_category'];
    date: string;
    paid_by: string | null;
    notes: string | null;
  }>;
};

const FULL_TRIP_SELECT = `
  *,
  city_stops(id, trip_id, destination_id, name, nights, order_index),
  travel_segments(id, trip_id, from_city_id, to_city_id, mode, estimated_time, estimated_cost, departure_time, arrival_time),
  itinerary_days(
    id, trip_id, city_id, date, day_number,
    trip_activities(id, day_id, trip_id, catalog_activity_id, title, description, time, location, estimated_cost, type, order_index)
  ),
  budgets(
    id, trip_id, total_estimated, total_actual, currency,
    budget_categories(id, budget_id, category, amount)
  ),
  expenses(id, trip_id, title, amount, currency, category, date, paid_by, notes)
`;

export class TripRepository {
  /**
   * Fetches all trips for the authenticated user (summary only).
   */
  static async getTrips(): Promise<TripRow[]> {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .order('start_date', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Fetches all trips for the authenticated user with nested stops, days, activities, segments, budgets, and expenses.
   */
  static async getFullTrips(): Promise<FullTripRow[]> {
    const { data, error } = await supabase
      .from('trips')
      .select(FULL_TRIP_SELECT)
      .order('start_date', { ascending: true });

    if (error) throw error;
    return (data || []) as unknown as FullTripRow[];
  }

  /**
   * Fetches a single trip by ID with all nested data.
   */
  static async getTripById(id: string): Promise<FullTripRow | null> {
    const { data, error } = await supabase
      .from('trips')
      .select(FULL_TRIP_SELECT)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // not found
      throw error;
    }
    return data as unknown as FullTripRow;
  }

  /**
   * Fetches a public trip by its share_id with all nested data (accessible without auth via RLS).
   */
  static async getTripByShareId(shareId: string): Promise<FullTripRow | null> {
    const { data, error } = await supabase
      .from('trips')
      .select(FULL_TRIP_SELECT)
      .eq('share_id', shareId)
      .eq('is_public', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as unknown as FullTripRow;
  }

  /**
   * Creates a new trip.
   */
  static async createTrip(trip: TripInsert, _userId?: string): Promise<TripRow> {
    const { data, error } = await supabase
      .from('trips')
      .insert(trip)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Updates trip metadata.
   */
  static async updateTrip(id: string, data: TripUpdate): Promise<void> {
    const { error } = await supabase
      .from('trips')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Deletes a trip (cascade deletes all related rows via FK).
   */
  static async deleteTrip(id: string): Promise<void> {
    const { error } = await supabase
      .from('trips')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ─── City Stops ──────────────────────────────────────────────────────────────

  static async createCityStop(data: {
    trip_id: string;
    destination_id: string | null;
    name: string;
    nights: number;
    order_index: number;
  }): Promise<{ id: string }> {
    const { data: row, error } = await supabase
      .from('city_stops')
      .insert(data)
      .select('id')
      .single();

    if (error) throw error;
    return row;
  }

  static async updateCityStop(id: string, data: { nights?: number }): Promise<void> {
    const { error } = await supabase
      .from('city_stops')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  }

  static async deleteCityStop(id: string): Promise<void> {
    const { error } = await supabase
      .from('city_stops')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async updateCityStopsOrder(updates: { id: string; order_index: number }[]): Promise<void> {
    await Promise.all(
      updates.map(u =>
        supabase.from('city_stops').update({ order_index: u.order_index }).eq('id', u.id)
      )
    );
  }

  // ─── Itinerary Days ───────────────────────────────────────────────────────────

  static async createItineraryDay(data: {
    trip_id: string;
    city_id: string;
    date: string;
    day_number: number;
  }): Promise<{ id: string }> {
    const { data: row, error } = await supabase
      .from('itinerary_days')
      .insert(data)
      .select('id')
      .single();

    if (error) throw error;
    return row;
  }

  static async deleteItineraryDay(id: string): Promise<void> {
    const { error } = await supabase
      .from('itinerary_days')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async deleteDaysNotIn(tripId: string, keepIds: string[]): Promise<void> {
    if (keepIds.length === 0) {
      const { error } = await supabase
        .from('itinerary_days')
        .delete()
        .eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error } = await supabase
      .from('itinerary_days')
      .delete()
      .eq('trip_id', tripId)
      .not('id', 'in', `(${keepIds.join(',')})`);
    if (error) throw error;
  }

  // ─── Activities ───────────────────────────────────────────────────────────────

  static async createTripActivity(data: {
    trip_id: string;
    day_id: string;
    catalog_activity_id?: string | null;
    title: string;
    description?: string | null;
    time?: string | null;
    location?: string | null;
    estimated_cost?: number | null;
    type: string;
    order_index: number;
  }): Promise<{ id: string }> {
    const { data: row, error } = await supabase
      .from('trip_activities')
      .insert(data)
      .select('id')
      .single();

    if (error) throw error;
    return row;
  }

  static async updateTripActivity(id: string, data: Record<string, any>): Promise<void> {
    const { error } = await supabase
      .from('trip_activities')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  }

  static async deleteTripActivity(id: string): Promise<void> {
    const { error } = await supabase
      .from('trip_activities')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async updateTripActivitiesOrder(updates: { id: string; order_index: number }[]): Promise<void> {
    await Promise.all(
      updates.map(u =>
        supabase.from('trip_activities').update({ order_index: u.order_index }).eq('id', u.id)
      )
    );
  }

  // ─── Travel Segments ─────────────────────────────────────────────────────────

  static async createTravelSegment(data: {
    trip_id: string;
    from_city_id: string;
    to_city_id: string;
    mode: string;
    estimated_time?: string | null;
    estimated_cost?: number | null;
    departure_time?: string | null;
    arrival_time?: string | null;
  }): Promise<{ id: string }> {
    const { data: row, error } = await supabase
      .from('travel_segments')
      .insert(data)
      .select('id')
      .single();

    if (error) throw error;
    return row;
  }

  static async updateTravelSegment(id: string, data: { mode?: string }): Promise<void> {
    const { error } = await supabase
      .from('travel_segments')
      .update(data)
      .eq('id', id);

    if (error) throw error;
  }

  static async deleteTravelSegment(id: string): Promise<void> {
    const { error } = await supabase
      .from('travel_segments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ─── Full Sync Helpers ──────────────────────────────────────────────────────

  static async syncCityStops(
    tripId: string,
    stops: Array<{ id: string; trip_id: string; destination_id: string | null; name: string; nights: number; order_index: number }>
  ): Promise<void> {
    const keepIds = stops.map(s => s.id);
    if (keepIds.length === 0) {
      const { error } = await supabase.from('city_stops').delete().eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error: delErr } = await supabase
      .from('city_stops')
      .delete()
      .eq('trip_id', tripId)
      .not('id', 'in', `(${keepIds.join(',')})`);
    if (delErr) throw delErr;

    const { error: upsertErr } = await supabase
      .from('city_stops')
      .upsert(stops, { onConflict: 'id' });
    if (upsertErr) throw upsertErr;
  }

  static async syncTravelSegments(
    tripId: string,
    segments: Array<{
      id: string;
      trip_id: string;
      from_city_id: string;
      to_city_id: string;
      mode: Database['public']['Enums']['travel_mode'];
      estimated_time?: string | null;
      estimated_cost?: number | null;
      departure_time?: string | null;
      arrival_time?: string | null;
    }>
  ): Promise<void> {
    const keepIds = segments.map(s => s.id);
    if (keepIds.length === 0) {
      const { error } = await supabase.from('travel_segments').delete().eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error: delErr } = await supabase
      .from('travel_segments')
      .delete()
      .eq('trip_id', tripId)
      .not('id', 'in', `(${keepIds.join(',')})`);
    if (delErr) throw delErr;

    const { error: upsertErr } = await supabase
      .from('travel_segments')
      .upsert(segments, { onConflict: 'id' });
    if (upsertErr) throw upsertErr;
  }

  static async syncItineraryDays(
    tripId: string,
    days: Array<{ id: string; trip_id: string; city_id: string; date: string; day_number: number }>
  ): Promise<void> {
    const keepIds = days.map(d => d.id);
    await this.deleteDaysNotIn(tripId, keepIds);
    if (days.length === 0) return;

    const { error } = await supabase
      .from('itinerary_days')
      .upsert(days, { onConflict: 'id' });
    if (error) throw error;
  }

  static async syncTripActivities(
    tripId: string,
    activities: Array<{
      id: string;
      trip_id: string;
      day_id: string;
      catalog_activity_id?: string | null;
      title: string;
      description?: string | null;
      time?: string | null;
      location?: string | null;
      estimated_cost?: number | null;
      type: Database['public']['Enums']['activity_type'] | null;
      order_index: number;
    }>
  ): Promise<void> {
    const keepIds = activities.map(a => a.id);
    if (keepIds.length === 0) {
      const { error } = await supabase.from('trip_activities').delete().eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error: delErr } = await supabase
      .from('trip_activities')
      .delete()
      .eq('trip_id', tripId)
      .not('id', 'in', `(${keepIds.join(',')})`);
    if (delErr) throw delErr;

    const { error: upsertErr } = await supabase
      .from('trip_activities')
      .upsert(activities, { onConflict: 'id' });
    if (upsertErr) throw upsertErr;
  }

  static async syncBudget(
    tripId: string,
    budget: {
      total_estimated: number;
      total_actual?: number | null;
      currency: string;
      categories: Array<{ category: Database['public']['Enums']['expense_category']; amount: number }>;
    }
  ): Promise<void> {
    const { data: upserted, error: budgetErr } = await supabase
      .from('budgets')
      .upsert(
        {
          trip_id: tripId,
          total_estimated: budget.total_estimated,
          total_actual: budget.total_actual ?? null,
          currency: budget.currency || 'INR',
        },
        { onConflict: 'trip_id' }
      )
      .select('id')
      .single();

    if (budgetErr) throw budgetErr;

    if (budget.categories.length > 0 && upserted?.id) {
      const { error: catErr } = await supabase
        .from('budget_categories')
        .upsert(
          budget.categories.map(c => ({
            budget_id: upserted.id,
            category: c.category,
            amount: c.amount,
          })),
          { onConflict: 'budget_id,category' }
        );
      if (catErr) throw catErr;
    }
  }

  static async syncExpenses(
    tripId: string,
    expenses: Array<{
      id: string;
      trip_id: string;
      title: string;
      amount: number;
      currency: string;
      category: Database['public']['Enums']['expense_category'];
      date: string;
      paid_by?: string | null;
      notes?: string | null;
    }>
  ): Promise<void> {
    const keepIds = expenses.map(e => e.id);
    if (keepIds.length === 0) {
      const { error } = await supabase.from('expenses').delete().eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error: delErr } = await supabase
      .from('expenses')
      .delete()
      .eq('trip_id', tripId)
      .not('id', 'in', `(${keepIds.join(',')})`);
    if (delErr) throw delErr;

    const { error: upsertErr } = await supabase
      .from('expenses')
      .upsert(expenses, { onConflict: 'id' });
    if (upsertErr) throw upsertErr;
  }

  static async syncPublicShare(
    tripId: string,
    ownerId: string,
    isPublic: boolean,
    shareId: string | null
  ): Promise<void> {
    if (!isPublic || !shareId) {
      const { error } = await supabase.from('public_shares').delete().eq('trip_id', tripId);
      if (error) throw error;
      return;
    }
    const { error } = await supabase
      .from('public_shares')
      .upsert(
        {
          trip_id: tripId,
          owner_id: ownerId,
          share_id: shareId,
          is_active: true,
        },
        { onConflict: 'trip_id' }
      );
    if (error) throw error;
  }
}
