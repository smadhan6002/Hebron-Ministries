-- Safe, idempotent migration for Offering Submissions (`public.offering_submissions`).
-- Run this once in Supabase Dashboard -> SQL Editor.
-- Does NOT modify, drop, or replace any existing tables or records.
-- Note: `public.magazine_orders` is defined in its own dedicated migration:
-- supabase/migrations/20261231_create_magazine_orders.sql

-- Verify required existing admin authorization helper before relying on it
DO $$
BEGIN
  IF to_regprocedure('public.is_church_admin()') IS NULL THEN
    RAISE EXCEPTION 'Required function public.is_church_admin() does not exist. Aborting safely without making changes.';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.offering_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL CHECK (char_length(trim(donor_name)) >= 1),
  mobile_number text NOT NULL CHECK (char_length(regexp_replace(mobile_number, '\D', '', 'g')) >= 7),
  amount numeric(12, 2),
  payment_method text NOT NULL DEFAULT 'UPI QR',
  transaction_reference text,
  purpose text DEFAULT 'Tithe & Offering',
  notes text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'verified', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.offering_submissions ENABLE ROW LEVEL SECURITY;

-- Restrict table-level privileges (defense-in-depth alongside RLS)
REVOKE ALL ON public.offering_submissions FROM anon;
GRANT INSERT ON public.offering_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.offering_submissions TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'offering_submissions'
      AND policyname = 'Public can submit offering records'
  ) THEN
    CREATE POLICY "Public can submit offering records"
      ON public.offering_submissions FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        char_length(trim(donor_name)) >= 1
        AND char_length(regexp_replace(mobile_number, '\D', '', 'g')) >= 7
        AND status = 'new'
        AND admin_notes IS NULL
      );
  ELSE
    ALTER POLICY "Public can submit offering records"
      ON public.offering_submissions
      TO anon, authenticated
      WITH CHECK (
        char_length(trim(donor_name)) >= 1
        AND char_length(regexp_replace(mobile_number, '\D', '', 'g')) >= 7
        AND status = 'new'
        AND admin_notes IS NULL
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'offering_submissions'
      AND policyname = 'Admins can manage offering submissions'
  ) THEN
    CREATE POLICY "Admins can manage offering submissions"
      ON public.offering_submissions FOR ALL
      TO authenticated
      USING (public.is_church_admin())
      WITH CHECK (public.is_church_admin());
  END IF;
END $$;
