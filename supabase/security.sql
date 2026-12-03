-- Security tables for rate limiting and abuse detection

-- Table for tracking submission attempts by IP
create table if not exists public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ip_address text not null,
  submission_count integer not null default 1,
  last_submission timestamptz not null default now(),
  blocked boolean not null default false,
  block_reason text,
  unique(ip_address)
);

-- Table for security logs (optional, can be enabled later)
create table if not exists public.security_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_type text not null,
  ip_address text,
  rsvp_id uuid references public.rsvps(id) on delete set null,
  details jsonb,
  severity text not null check (severity in ('low', 'medium', 'high'))
);

-- Enable RLS
alter table public.rate_limits enable row level security;
alter table public.security_logs enable row level security;

-- Only admins can read these tables
revoke all on public.rate_limits from anon, authenticated;
revoke all on public.security_logs from anon, authenticated;
grant select on public.rate_limits, public.security_logs to authenticated;

create policy "Admins can read rate limits"
  on public.rate_limits for select to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));

create policy "Admins can read security logs"
  on public.security_logs for select to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));

-- Allow service role to manage rate limits (via Edge Functions)
grant insert, update on public.rate_limits to service_role;
grant insert on public.security_logs to service_role;
