-- ============================================
-- Moving Sale - Initial Schema
-- ============================================

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================
-- Custom Types
-- ============================================
create type listing_status as enum ('draft', 'active', 'sold', 'excluded');

-- ============================================
-- Tables
-- ============================================

-- Profiles (linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  username text unique,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Photos (uploaded room/space images)
create table public.photos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  storage_path text not null,
  public_url text not null,
  ai_processed boolean default false not null,
  ai_raw_response jsonb,
  created_at timestamptz default now() not null
);

-- Listings (individual items for sale)
create table public.listings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  photo_id uuid references public.photos(id) on delete set null,
  title text not null,
  description text not null default '',
  price_cents integer not null default 0,
  status listing_status not null default 'draft',
  image_public_url text not null,
  buyer_email text,
  sold_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Orders (completed purchases)
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  listing_id uuid references public.listings(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete set null,
  buyer_email text not null,
  amount_cents integer not null,
  stripe_checkout_session_id text unique not null,
  created_at timestamptz default now() not null
);

-- ============================================
-- Indexes
-- ============================================
create index idx_listings_user_id on public.listings(user_id);
create index idx_listings_status on public.listings(status);
create index idx_listings_photo_id on public.listings(photo_id);
create index idx_photos_user_id on public.photos(user_id);
create index idx_profiles_username on public.profiles(username);
create index idx_orders_listing_id on public.orders(listing_id);
create index idx_orders_seller_id on public.orders(seller_id);

-- ============================================
-- Auto-create profile on signup
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- Auto-update updated_at
-- ============================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger listings_updated_at
  before update on public.listings
  for each row execute procedure public.update_updated_at();

-- ============================================
-- Row Level Security
-- ============================================

-- Profiles
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Photos
alter table public.photos enable row level security;

create policy "Users can view own photos"
  on public.photos for select
  using (auth.uid() = user_id);

create policy "Users can insert own photos"
  on public.photos for insert
  with check (auth.uid() = user_id);

create policy "Users can update own photos"
  on public.photos for update
  using (auth.uid() = user_id);

create policy "Users can delete own photos"
  on public.photos for delete
  using (auth.uid() = user_id);

-- Listings
alter table public.listings enable row level security;

create policy "Active and sold listings are viewable by everyone"
  on public.listings for select
  using (status in ('active', 'sold') or auth.uid() = user_id);

create policy "Users can insert own listings"
  on public.listings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own listings"
  on public.listings for update
  using (auth.uid() = user_id);

create policy "Users can delete own listings"
  on public.listings for delete
  using (auth.uid() = user_id);

-- Orders
alter table public.orders enable row level security;

create policy "Users can view orders where they are seller"
  on public.orders for select
  using (auth.uid() = seller_id);

-- ============================================
-- Storage Bucket
-- ============================================
insert into storage.buckets (id, name, public)
  values ('photos', 'photos', true)
  on conflict do nothing;

-- Storage policies
create policy "Users can upload photos to own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Anyone can view photos"
  on storage.objects for select
  using (bucket_id = 'photos');

create policy "Users can delete own photos"
  on storage.objects for delete
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
