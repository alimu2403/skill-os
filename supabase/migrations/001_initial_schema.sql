-- Skills (static reference data)
create table skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  icon text not null,
  top_10_outcome text not null,
  top_1_outcome text not null,
  hours_to_top_10 integer not null,
  hours_to_top_1 integer not null,
  created_at timestamptz default now()
);

-- Pillars (5 per skill)
create table pillars (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid references skills(id) on delete cascade,
  name text not null,
  sort_order integer not null
);

-- Missions
create table missions (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid references skills(id) on delete cascade,
  pillar_id uuid references pillars(id) on delete set null,
  title text not null,
  type text check (type in ('Analysis','Build','Create','Pitch','Audit','Deconstruct')) not null,
  difficulty text check (difficulty in ('Foundational','Intermediate','Advanced','Boss')) not null,
  description text not null,
  output_requirement text not null,
  core_concept text not null,
  xp_reward integer not null default 50,
  estimated_minutes integer not null,
  min_hours_required integer not null default 0,
  is_boss_battle boolean not null default false,
  sort_order integer not null default 0
);

-- Users (extends Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  onboarding_goal text check (onboarding_goal in ('income','startup','career','mastery')),
  onboarding_daily_minutes integer,
  onboarding_experience_level integer check (onboarding_experience_level between 0 and 3),
  onboarding_completed boolean default false,
  active_skill_id uuid references skills(id),
  subscription_tier text not null default 'free' check (subscription_tier in ('free','pro')),
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- User progress per skill
create table user_skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  skill_id uuid references skills(id) on delete cascade,
  total_hours numeric(8,2) not null default 0,
  total_sessions integer not null default 0,
  streak_days integer not null default 0,
  last_session_date date,
  pillar_scores jsonb not null default '{}',
  dimension_scores jsonb not null default '{"accuracy":0,"speed":0,"decision_quality":0,"output_clarity":0,"depth":0,"consistency":0}',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, skill_id)
);

-- Sessions
create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  mission_id uuid references missions(id),
  skill_id uuid references skills(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds integer,
  user_output text,
  ai_feedback text,
  score integer check (score between 0 and 100),
  xp_earned integer,
  dimension_scores jsonb,
  feedback_rating boolean
);

-- Indexes
create index on sessions(user_id, skill_id, completed_at desc);
create index on user_skill_progress(user_id);
create index on missions(skill_id, min_hours_required);
create index on missions(skill_id, sort_order);

-- RLS Policies
alter table profiles enable row level security;
create policy "Users can read and update their own profile"
  on profiles for all using (auth.uid() = id);

alter table user_skill_progress enable row level security;
create policy "Users own their progress"
  on user_skill_progress for all using (auth.uid() = user_id);

alter table sessions enable row level security;
create policy "Users own their sessions"
  on sessions for all using (auth.uid() = user_id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
