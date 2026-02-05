-- RLS is usually enabled by default on auth.users, skipping explicit enable

-- 1. Profiles Table
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  name text,
  weight_unit text default 'kg',
  theme text default 'dark',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- 2. Custom Exercises Table
create table public.custom_exercises (
  id text primary key, -- storing as text to match existing 'custom_...' format
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  muscle_groups text[] not null,
  equipment text,
  created_at timestamptz default now()
);

alter table public.custom_exercises enable row level security;
create policy "Users can view own custom exercises" on custom_exercises for select using (auth.uid() = user_id);
create policy "Users can create custom exercises" on custom_exercises for insert with check (auth.uid() = user_id);
create policy "Users can delete own custom exercises" on custom_exercises for delete using (auth.uid() = user_id);

-- 3. Programs Table
create table public.programs (
  id text primary key, -- 'custom_...' or uuid
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  duration_weeks int,
  days_per_week int,
  schedule jsonb, -- Storing complex schedule object directly
  start_date timestamptz,
  current_week int default 1,
  created_at timestamptz default now(),
  is_active boolean default false
);

alter table public.programs enable row level security;
create policy "Users can view own programs" on programs for select using (auth.uid() = user_id);
create policy "Users can create programs" on programs for insert with check (auth.uid() = user_id);
create policy "Users can update own programs" on programs for update using (auth.uid() = user_id);
create policy "Users can delete own programs" on programs for delete using (auth.uid() = user_id);

-- 4. Workouts Table
create table public.workouts (
  id text primary key, -- 'workout_...' or uuid
  user_id uuid references auth.users on delete cascade not null,
  name text, -- template name
  date timestamptz default now(),
  duration_minutes int,
  created_at timestamptz default now()
);

alter table public.workouts enable row level security;
create policy "Users can view own workouts" on workouts for select using (auth.uid() = user_id);
create policy "Users can create workouts" on workouts for insert with check (auth.uid() = user_id);
create policy "Users can delete own workouts" on workouts for delete using (auth.uid() = user_id);

-- 5. Workout Sets (Normalized data for analysis)
create table public.workout_sets (
  id uuid default gen_random_uuid() primary key,
  workout_id text references workouts(id) on delete cascade not null,
  exercise_id text not null,
  set_number int,
  weight float,
  reps int,
  completed boolean default true,
  created_at timestamptz default now()
);

alter table public.workout_sets enable row level security;
create policy "Users can view own sets" on workout_sets for select using (auth.uid() = (select user_id from workouts where id = workout_sets.workout_id));
create policy "Users can create sets" on workout_sets for insert with check (auth.uid() = (select user_id from workouts where id = workout_sets.workout_id));

-- 6. Personal Records Table
create table public.personal_records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  exercise_id text not null,
  weight float,
  reps int,
  estimated_1rm float,
  date timestamptz default now(),
  created_at timestamptz default now(),
  unique(user_id, exercise_id) -- Only store current best? Or history? Let's treat this as "current best" for now but allow history via insert
);

alter table public.personal_records drop constraint if exists personal_records_user_id_exercise_id_key;

alter table public.personal_records enable row level security;
create policy "Users can view own prs" on personal_records for select using (auth.uid() = user_id);
create policy "Users can create prs" on personal_records for insert with check (auth.uid() = user_id);

-- Helper triggers to handle updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at before update on profiles
for each row execute procedure update_updated_at_column();
