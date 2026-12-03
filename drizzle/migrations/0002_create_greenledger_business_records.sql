CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  business_ref text,
  business_name text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  location text,
  email text,
  phone text,
  opportunity_score integer NOT NULL DEFAULT 50 CHECK (opportunity_score BETWEEN 0 AND 100),
  estimated_weekly_kg numeric(10,2) NOT NULL DEFAULT 0 CHECK (estimated_weekly_kg >= 0),
  stage text NOT NULL DEFAULT 'New' CHECK (stage IN ('New', 'Qualified', 'Contacted', 'Negotiation', 'Converted', 'Lost')),
  assigned_to text,
  last_contact_at timestamptz,
  next_follow_up date,
  waste_categories text[] NOT NULL DEFAULT ARRAY[]::text[],
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can read their own leads" ON public.leads FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can create their own leads" ON public.leads FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can update their own leads" ON public.leads FOR UPDATE TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can delete their own leads" ON public.leads FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE INDEX leads_owner_created_idx ON public.leads (owner_id, created_at DESC);
CREATE INDEX leads_owner_stage_idx ON public.leads (owner_id, stage);

CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  business_ref text,
  business_name text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  contact_name text,
  email text,
  phone text,
  address text,
  monthly_value numeric(12,2) NOT NULL DEFAULT 0 CHECK (monthly_value >= 0),
  service text,
  collection_frequency text,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'At risk', 'Paused', 'Closed')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers TO authenticated;
GRANT ALL ON public.customers TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can read their own customers" ON public.customers FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can create their own customers" ON public.customers FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can update their own customers" ON public.customers FOR UPDATE TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can delete their own customers" ON public.customers FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE INDEX customers_owner_created_idx ON public.customers (owner_id, created_at DESC);

CREATE TABLE public.quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  business_name text NOT NULL,
  service text NOT NULL DEFAULT 'General waste collection',
  collection_frequency text NOT NULL DEFAULT 'Weekly',
  estimated_quantity_kg numeric(10,2) NOT NULL DEFAULT 0 CHECK (estimated_quantity_kg >= 0),
  unit_price numeric(10,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  discount_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 100),
  total numeric(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  status text NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Accepted', 'Rejected', 'Expired')),
  expires_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quotations TO authenticated;
GRANT ALL ON public.quotations TO service_role;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can read their own quotations" ON public.quotations FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can create their own quotations" ON public.quotations FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can update their own quotations" ON public.quotations FOR UPDATE TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can delete their own quotations" ON public.quotations FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE INDEX quotations_owner_created_idx ON public.quotations (owner_id, created_at DESC);

CREATE TABLE public.interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  subject_type text NOT NULL CHECK (subject_type IN ('Lead', 'Customer')),
  subject_id text NOT NULL,
  subject_name text NOT NULL,
  kind text NOT NULL DEFAULT 'Note',
  summary text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interactions TO authenticated;
GRANT ALL ON public.interactions TO service_role;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can read their own interactions" ON public.interactions FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can create their own interactions" ON public.interactions FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can update their own interactions" ON public.interactions FOR UPDATE TO authenticated USING (owner_id = (SELECT auth.uid())) WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "Members can delete their own interactions" ON public.interactions FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE INDEX interactions_owner_created_idx ON public.interactions (owner_id, created_at DESC);