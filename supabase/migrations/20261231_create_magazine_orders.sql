-- Non-destructive, idempotent migration for the dedicated `public.magazine_orders` table.
-- Preserves all existing tables, records, buckets, and Supabase integrations.
-- Uses existing Admin authentication helper: `public.is_church_admin()` (backed by `public.admin_profiles`).
-- Run once in Supabase Dashboard -> SQL Editor.

CREATE TABLE IF NOT EXISTS public.magazine_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL CHECK (char_length(trim(customer_name)) >= 1),
  mobile_number TEXT NOT NULL CHECK (char_length(regexp_replace(mobile_number, '\D', '', 'g')) >= 7),
  copies_count INTEGER NOT NULL CHECK (copies_count > 0),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS magazine_orders_created_at_idx
  ON public.magazine_orders (created_at DESC);

CREATE INDEX IF NOT EXISTS magazine_orders_status_idx
  ON public.magazine_orders (status);

-- Enable Row Level Security
ALTER TABLE public.magazine_orders ENABLE ROW LEVEL SECURITY;

-- Restrict table-level privileges (defense-in-depth alongside RLS)
REVOKE ALL ON public.magazine_orders FROM anon;
GRANT INSERT ON public.magazine_orders TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.magazine_orders TO authenticated;

DO $$
BEGIN
  -- 1. Public / anonymous users can INSERT valid new orders only.
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'magazine_orders'
      AND policyname = 'Public can insert valid magazine orders'
  ) THEN
    CREATE POLICY "Public can insert valid magazine orders"
      ON public.magazine_orders
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        char_length(trim(customer_name)) >= 1
        AND char_length(regexp_replace(mobile_number, '\D', '', 'g')) >= 7
        AND copies_count > 0
        AND status = 'New'
      );
  END IF;

  -- 2. Authenticated Admin users can SELECT orders.
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'magazine_orders'
      AND policyname = 'Admins can select magazine orders'
  ) THEN
    CREATE POLICY "Admins can select magazine orders"
      ON public.magazine_orders
      FOR SELECT
      TO authenticated
      USING (public.is_church_admin());
  END IF;

  -- 3. Authenticated Admin users can UPDATE orders.
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'magazine_orders'
      AND policyname = 'Admins can update magazine orders'
  ) THEN
    CREATE POLICY "Admins can update magazine orders"
      ON public.magazine_orders
      FOR UPDATE
      TO authenticated
      USING (public.is_church_admin())
      WITH CHECK (public.is_church_admin());
  END IF;

  -- 4. Authenticated Admin users can DELETE orders.
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'magazine_orders'
      AND policyname = 'Admins can delete magazine orders'
  ) THEN
    CREATE POLICY "Admins can delete magazine orders"
      ON public.magazine_orders
      FOR DELETE
      TO authenticated
      USING (public.is_church_admin());
  END IF;
END $$;
