-- Issue MVP: initial schema, RLS, and storage.
-- Run in the Supabase SQL editor (or `supabase db push`).

-- Tables
create table public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  lat         double precision,
  lon         double precision,
  timezone    text,
  style_notes text not null default '',
  created_at  timestamptz not null default now()
);

create table public.items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  image_path  text not null,
  category    text not null check (category in
                ('top','bottom','one_piece','outerwear','shoes','accessory','jewelry')),
  subcategory text not null,
  colors      text[] not null default '{}',
  pattern     text,
  material    text,
  formality   smallint not null check (formality between 1 and 5),
  seasons     text[] not null default '{}',
  description text not null default '',
  available   boolean not null default true,
  created_at  timestamptz not null default now()
);
create index items_user_category_idx on public.items (user_id, category);

create table public.outfits (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users on delete cascade,
  local_date       date not null,
  item_ids         uuid[] not null,
  wildcard_item_id uuid not null,
  twist_type       text not null,
  principle        text not null,
  headline         text not null,
  caption          text not null,
  compliment       text not null,
  weather_json     jsonb not null,
  regen_count      smallint not null default 0 check (regen_count between 0 and 2),
  created_at       timestamptz not null default now(),
  unique (user_id, local_date)
);

create table public.feedback (
  id          uuid primary key default gen_random_uuid(),
  outfit_id   uuid not null unique references public.outfits on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  wore_it     boolean,
  felt_great  boolean,
  surprising  boolean,
  created_at  timestamptz not null default now()
);

-- Profile row on first login
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.items    enable row level security;
alter table public.outfits  enable row level security;
alter table public.feedback enable row level security;

create policy "own profile" on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "own items" on public.items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Read-only for users; written by server routes with the secret key.
create policy "read own outfits" on public.outfits for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "own feedback" on public.feedback for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.outfits o
                where o.id = outfit_id and o.user_id = (select auth.uid()))
  );

-- Storage: private bucket, paths like "<user_id>/<item_id>.jpg"
insert into storage.buckets (id, name, public) values ('items', 'items', false);

create policy "own item photos" on storage.objects for all to authenticated
  using (bucket_id = 'items' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'items' and (storage.foldername(name))[1] = (select auth.uid())::text);
