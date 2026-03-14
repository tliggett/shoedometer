-- Shoes table
create table public.shoes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  brand text,
  model text,
  max_miles numeric default 500 not null,
  starting_miles numeric default 0 not null,
  retired boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Runs table
create table public.runs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  shoe_id uuid references public.shoes(id) on delete cascade not null,
  distance_miles numeric not null,
  date date not null,
  notes text,
  created_at timestamptz default now() not null
);

-- Indexes
create index shoes_user_id_idx on public.shoes(user_id);
create index runs_user_id_idx on public.runs(user_id);
create index runs_shoe_id_idx on public.runs(shoe_id);

-- RLS policies
alter table public.shoes enable row level security;
alter table public.runs enable row level security;

create policy "Users can view their own shoes"
  on public.shoes for select using (auth.uid() = user_id);

create policy "Users can insert their own shoes"
  on public.shoes for insert with check (auth.uid() = user_id);

create policy "Users can update their own shoes"
  on public.shoes for update using (auth.uid() = user_id);

create policy "Users can delete their own shoes"
  on public.shoes for delete using (auth.uid() = user_id);

create policy "Users can view their own runs"
  on public.runs for select using (auth.uid() = user_id);

create policy "Users can insert their own runs"
  on public.runs for insert with check (auth.uid() = user_id);

create policy "Users can update their own runs"
  on public.runs for update using (auth.uid() = user_id);

create policy "Users can delete their own runs"
  on public.runs for delete using (auth.uid() = user_id);

-- Auto-update updated_at on shoes
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger shoes_updated_at
  before update on public.shoes
  for each row execute function public.handle_updated_at();
