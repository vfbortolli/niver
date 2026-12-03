create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  attendance text not null check (attendance in ('sim', 'nao', 'talvez')),
  companion boolean not null default false,
  song text check (song is null or char_length(song) <= 200),
  check (attendance <> 'nao' or companion = false)
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.rsvps enable row level security;
alter table public.admin_users enable row level security;

revoke all on public.rsvps from anon, authenticated;
revoke all on public.admin_users from anon, authenticated;
grant insert (name, attendance, companion, song) on public.rsvps to anon, authenticated;
grant select on public.rsvps, public.admin_users to authenticated;

create policy "Anyone can submit an RSVP"
  on public.rsvps for insert to anon, authenticated
  with check (true);

create policy "Users can check their own admin status"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

create policy "Admins can read RSVPs"
  on public.rsvps for select to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()));
