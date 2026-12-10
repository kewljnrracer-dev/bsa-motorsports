-- Run once in the Supabase SQL Editor to support formula-specific fixtures.
ALTER TABLE public.race_meetings
  ADD COLUMN IF NOT EXISTS formula text,
  ADD COLUMN IF NOT EXISTS start_time time,
  ADD COLUMN IF NOT EXISTS description text;

-- Existing fixtures remain visible under "All formulas" until a formula is assigned.
