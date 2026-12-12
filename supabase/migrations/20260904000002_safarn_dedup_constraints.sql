-- Deduplicate existing itinerary_days and travel_segments and add uniqueness guards

-- 1. Re-point activities on duplicate days to the kept day row (earliest created_at / lowest id)
with ranked_days as (
  select
    id,
    trip_id,
    day_number,
    first_value(id) over (partition by trip_id, day_number order by created_at asc, id asc) as keep_id,
    row_number() over (partition by trip_id, day_number order by created_at asc, id asc) as rn
  from public.itinerary_days
)
update public.trip_activities ta
set day_id = rd.keep_id
from ranked_days rd
where ta.day_id = rd.id and rd.rn > 1;

-- 2. Delete duplicate itinerary_days
with ranked_days as (
  select
    id,
    row_number() over (partition by trip_id, day_number order by created_at asc, id asc) as rn
  from public.itinerary_days
)
delete from public.itinerary_days d
using ranked_days rd
where d.id = rd.id and rd.rn > 1;

-- 3. Delete duplicate travel_segments
with ranked_segments as (
  select
    id,
    row_number() over (partition by trip_id, from_city_id, to_city_id order by created_at asc, id asc) as rn
  from public.travel_segments
)
delete from public.travel_segments s
using ranked_segments rs
where s.id = rs.id and rs.rn > 1;

-- 4. Enforce uniqueness at database level
alter table public.itinerary_days
  add constraint itinerary_days_trip_id_day_number_key unique (trip_id, day_number);

alter table public.travel_segments
  add constraint travel_segments_trip_id_from_to_key unique (trip_id, from_city_id, to_city_id);
