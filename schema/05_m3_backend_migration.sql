-- =========================================================
-- SMART BIKE RENTAL APP
-- Milestone 3: Backend Database Migration
-- =========================================================

BEGIN;

-- 1. USERS: Add phone number for profile updates

ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS phone VARCHAR(30);


-- 2. BIKES: Add smart lock and live GPS fields

ALTER TABLE public.bikes
ADD COLUMN IF NOT EXISTS lock_state VARCHAR(10) NOT NULL DEFAULT 'LOCKED',
ADD COLUMN IF NOT EXISTS lat NUMERIC(10,7),
ADD COLUMN IF NOT EXISTS lng NUMERIC(10,7),
ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ;

-- Synchronize existing lock states with existing bike statuses
UPDATE public.bikes
SET lock_state =
    CASE
        WHEN LOWER(status) = 'rented' THEN 'UNLOCKED'
        ELSE 'LOCKED'
    END;


-- 3. RENTALS: Add sustainability measurements

ALTER TABLE public.rentals
ADD COLUMN IF NOT EXISTS co2_saved_g NUMERIC(12,2) NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS calories_burned NUMERIC(12,2) NOT NULL DEFAULT 0;


-- 4. QR CODES: Create the table needed for bike unlocking

CREATE TABLE IF NOT EXISTS public.qr_codes (
    qr_id SERIAL PRIMARY KEY,
    bike_id INTEGER NOT NULL
        REFERENCES public.bikes(bike_id) ON DELETE CASCADE,
    payload TEXT NOT NULL UNIQUE,
    qr_data_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 5. Add database validation constraints safely

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_bikes_lock_state'
          AND conrelid = 'public.bikes'::regclass
    ) THEN
        ALTER TABLE public.bikes
        ADD CONSTRAINT chk_bikes_lock_state
        CHECK (lock_state IN ('LOCKED', 'UNLOCKED'));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_bikes_lat_range'
          AND conrelid = 'public.bikes'::regclass
    ) THEN
        ALTER TABLE public.bikes
        ADD CONSTRAINT chk_bikes_lat_range
        CHECK (lat IS NULL OR lat BETWEEN -90 AND 90);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_bikes_lng_range'
          AND conrelid = 'public.bikes'::regclass
    ) THEN
        ALTER TABLE public.bikes
        ADD CONSTRAINT chk_bikes_lng_range
        CHECK (lng IS NULL OR lng BETWEEN -180 AND 180);
    END IF;
END $$;


-- 6. Add useful indexes

CREATE INDEX IF NOT EXISTS idx_qr_codes_bike_active
ON public.qr_codes (bike_id, is_active);

CREATE UNIQUE INDEX IF NOT EXISTS idx_qr_codes_one_active_per_bike
ON public.qr_codes (bike_id)
WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_bike_problems_status_reported
ON public.bike_problems (status, reported_at DESC);


COMMIT;