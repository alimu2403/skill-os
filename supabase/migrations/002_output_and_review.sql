-- supabase/migrations/002_output_and_review.sql

-- Problem #5: spaced repetition scheduling
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS next_review_at timestamptz,
  ADD COLUMN IF NOT EXISTS review_interval_days integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS review_quality integer CHECK (review_quality BETWEEN 0 AND 5);

-- Problem #6: track which pillar a session targeted
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS pillar_id uuid REFERENCES pillars(id) ON DELETE SET NULL;

-- Problem #6: rolling average score for rank gate
ALTER TABLE user_skill_progress
  ADD COLUMN IF NOT EXISTS avg_score_last5 numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rank_gate_passed boolean DEFAULT false;

-- Problem #10: per-mission fallback questions
ALTER TABLE missions
  ADD COLUMN IF NOT EXISTS fallback_questions jsonb;

-- Index for spaced repetition query
CREATE INDEX IF NOT EXISTS sessions_next_review_idx
  ON sessions(user_id, skill_id, next_review_at)
  WHERE next_review_at IS NOT NULL;
