-- Полная настройка базы данных Esep.kz (таблицы, права GRANT и политики RLS)

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  plan text default 'free' check (plan in ('free', 'pro', 'agency')),
  pro_expires_at timestamptz,
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

create table if not exists public.calculators (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  slug text unique not null,
  title_ru text not null,
  title_kz text default '',
  subtitle_ru text default '',
  subtitle_kz text default '',
  currency text default '₸',
  accent_color text default '#10b981',
  whatsapp_phone text default '77001234567',
  telegram_chat_id text,
  fields jsonb default '[]'::jsonb not null,
  formula text default '0' not null,
  is_published boolean default true,
  views_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.leads (
  id uuid default gen_random_uuid() primary key,
  calculator_id uuid references public.calculators(id) on delete cascade not null,
  total_price numeric not null,
  details jsonb default '{}'::jsonb not null,
  lang text default 'ru',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.calculators enable row level security;
alter table public.leads enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select on table public.profiles to anon;
grant select, insert, update, delete on table public.calculators to authenticated;
grant select on table public.calculators to anon;
grant select, insert on table public.leads to authenticated;
grant insert on table public.leads to anon;
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Public can view calculator owner plan" on public.profiles;
create policy "Public can view calculator owner plan"
  on public.profiles for select
  using (
    auth.uid() = id
    or exists (
      select 1 from public.calculators
      where user_id = profiles.id and is_published = true
    )
  );

drop policy if exists "Public can view published calculators" on public.calculators;
create policy "Public can view published calculators"
  on public.calculators for select
  using (is_published = true);

drop policy if exists "Owners can manage own calculators" on public.calculators;
create policy "Owners can manage own calculators"
  on public.calculators for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Anyone can insert lead for published calculator" on public.leads;
create policy "Anyone can insert lead for published calculator"
  on public.leads for insert
  with check (
    exists (
      select 1 from public.calculators
      where id = calculator_id and is_published = true
    )
  );

drop policy if exists "Owners can view leads of own calculators" on public.leads;
create policy "Owners can view leads of own calculators"
  on public.leads for select
  using (
    exists (
      select 1 from public.calculators
      where id = calculator_id and user_id = auth.uid()
    )
  );
