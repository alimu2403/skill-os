-- Quiz question bank (seeded per flagship skill)
create table quiz_questions (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid references skills(id) on delete cascade not null,
  pillar_id uuid references pillars(id) on delete cascade,
  mission_id uuid references missions(id) on delete set null,
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  bloom_level text not null check (bloom_level in ('Remember','Understand','Apply','Analyze','Evaluate','Create')),
  difficulty text not null check (difficulty in ('Foundational','Intermediate','Advanced')),
  spaced_rep_interval integer not null default 1 check (spaced_rep_interval in (1,3,7,30)),
  sort_order integer not null default 0
);

create index on quiz_questions(skill_id, pillar_id);
create index on quiz_questions(mission_id);
