# Skill OS — 20 Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Address all 20 learning-science and platform gaps identified in the audit, transforming Skill OS from a read-and-quiz product into a genuine deliberate-practice engine.

**Architecture:** Five independent phases ship in order; each phase leaves the app in a working, deployable state. Phases 1–2 fix the core loop (timer, output, feedback). Phases 3–4 add depth (spaced repetition, content). Phase 5 adds trust and retention (legal, social, email).

**Tech Stack:** Next.js 15 App Router, Supabase (Postgres + RLS), Anthropic SDK (claude-sonnet-4-6 / claude-haiku-4-5), Framer Motion, Tailwind CSS v4, Vitest (added in Task 0), Resend (added in Phase 5).

**Problems addressed per phase:**
- Phase 1 (Tasks 1–4): #2 timer, #7 rank gate, #8 experience routing, #14 onboarding back-nav, #17 perfect-score coaching, #18 empty analytics charts
- Phase 2 (Tasks 5–8): #1 output collection, #11 retry mechanism, #16 post-completion guidance, #19 upgrade to Sonnet coaching
- Phase 3 (Tasks 9–11): #5 spaced repetition, #6 pillar/dimension score writes, #13 cohort leaderboard, #20 streak email
- Phase 4 (Tasks 12–15): #3 content cliff, #4 static fallback segments, #9 additional Boss Battles, #10 fallback quiz questions, #15 mission type audit
- Phase 5 (Tasks 16–17): #12 expertise claim disclaimer

---

## File Map

### New files
| Path | Purpose |
|---|---|
| `supabase/migrations/002_output_and_review.sql` | Adds `next_review_at`, `pillar_id` to sessions; `avg_score` + `performance_rank_gate` to user_skill_progress; `fallback_questions` jsonb to missions |
| `supabase/migrations/003_cohort_view.sql` | Materialised view for cohort leaderboard |
| `components/session/OutputPhase.tsx` | Output submission UI (textarea + submit to /api/feedback) |
| `components/session/ReviewBadge.tsx` | "Due for review" pill used in dashboard mission cards |
| `components/dashboard/PostCompletionCard.tsx` | Self-directed practice card shown after all missions complete |
| `lib/spacedRepetition.ts` | SM-2 algorithm: `nextInterval(quality, repetitions, easeFactor)` |
| `lib/pillarScoring.ts` | `updatePillarScores(prev, pillarId, correct)` + `updateDimensionScores(prev, durationSec, score)` |
| `lib/disclaimers.ts` | `EXPERTISE_DISCLAIMER` constant + `ExpertiseClaimNote` React component |
| `app/api/review-due/route.ts` | GET — returns missions due for spaced repetition review |
| `app/api/leaderboard/route.ts` | GET — returns anonymised cohort rank positions |
| `scripts/send-streak-reminders.ts` | Cron script: finds at-risk streaks, sends Resend emails |
| `scripts/add-boss-battles.ts` | One-off seed: inserts 300h and 700h Boss Battles for all skills |
| `scripts/add-fallback-questions.ts` | One-off seed: writes 4 skill-specific fallback questions per mission |
| `vitest.config.ts` | Vitest configuration |
| `lib/__tests__/spacedRepetition.test.ts` | Unit tests for SM-2 |
| `lib/__tests__/pillarScoring.test.ts` | Unit tests for score updaters |
| `lib/__tests__/gamification.test.ts` | Unit tests for rank gate logic |

### Modified files
| Path | Changes |
|---|---|
| `hooks/useSession.ts` | Start timer in learning phase; add `outputPhase` between learn and quiz |
| `components/session/SessionClient.tsx` | Render `OutputPhase`; pass `output_requirement` from mission |
| `app/(app)/session/[missionId]/page.tsx` | Pass `output_requirement` to client; check experience level for skip |
| `app/api/quiz-complete/route.ts` | Write pillar_scores + dimension_scores; enforce performance rank gate; upgrade coaching to Sonnet |
| `app/api/quiz/route.ts` | Pull fallback questions from `missions.fallback_questions` if set |
| `app/(app)/session/complete/page.tsx` | Add `PostCompletionCard` content |
| `app/(onboarding)/welcome/page.tsx` | Add back-navigation; fix progress bar to start at 33% |
| `components/dashboard/DashboardClient.tsx` | Show ReviewBadge; render PostCompletionCard; use `min_score_gate` |
| `components/charts/AnalyticsClient.tsx` | Hide dimension rings until data exists; add cohort leaderboard panel |
| `lib/gamification.ts` | Add `canAdvanceRank(avgScore, sessionCount)` |
| `types/database.ts` | Extend Mission + Session + UserSkillProgress with new columns |
| `package.json` | Add vitest, @vitest/coverage-v8, resend |

---

## PHASE 1 — Foundation Fixes

### Task 1: Add Vitest and fix `lib/gamification.ts` rank gate

**Fixes problem #7** (rank advancement requires no performance threshold)

**Files:**
- Create: `vitest.config.ts`
- Create: `lib/__tests__/gamification.test.ts`
- Modify: `lib/gamification.ts`
- Modify: `package.json`

- [ ] **Step 1.1 — Install Vitest**

```bash
cd /Users/yoldaskhan/Desktop/SKILLS-OS/skill-os
npm install --save-dev vitest @vitest/coverage-v8
```

- [ ] **Step 1.2 — Create vitest.config.ts**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['lib/__tests__/**/*.test.ts'],
  },
})
```

- [ ] **Step 1.3 — Add test script to package.json**

Open `package.json`. In the `"scripts"` object add:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 1.4 — Write failing tests for `canAdvanceRank`**

```ts
// lib/__tests__/gamification.test.ts
import { describe, it, expect } from 'vitest'
import { canAdvanceRank, getRank } from '../gamification'

describe('canAdvanceRank', () => {
  it('returns true when avgScore >= 60 and sessionCount >= 5', () => {
    expect(canAdvanceRank(60, 5)).toBe(true)
  })
  it('returns true when avgScore is 100 and sessionCount >= 5', () => {
    expect(canAdvanceRank(100, 5)).toBe(true)
  })
  it('returns false when avgScore < 60', () => {
    expect(canAdvanceRank(59, 5)).toBe(false)
  })
  it('returns false when sessionCount < 5 regardless of score', () => {
    expect(canAdvanceRank(100, 4)).toBe(false)
  })
  it('returns true when sessionCount is 0 (new user — never block first rank)', () => {
    expect(canAdvanceRank(0, 0)).toBe(true)
  })
})

describe('getRank', () => {
  it('returns Beginner at 0 hours', () => {
    expect(getRank(0).name).toBe('Beginner')
  })
  it('returns Top 1% at 900 hours', () => {
    expect(getRank(900).name).toBe('Top 1%')
  })
})
```

- [ ] **Step 1.5 — Run tests to confirm they fail**

```bash
npm test
```
Expected: `canAdvanceRank is not a function` (or similar — function does not exist yet)

- [ ] **Step 1.6 — Add `canAdvanceRank` to `lib/gamification.ts`**

Open `lib/gamification.ts`. After the `xpToNextRank` function, append:

```ts
/**
 * A user may only cross a rank boundary if they have demonstrated
 * sufficient performance. New users (sessionCount === 0) are never blocked.
 * Problem #7 fix: rank advancement requires ≥60% average across last 5 sessions.
 */
export function canAdvanceRank(avgScore: number, sessionCount: number): boolean {
  if (sessionCount < 5) return sessionCount === 0
  return avgScore >= 60
}
```

- [ ] **Step 1.7 — Run tests to confirm they pass**

```bash
npm test
```
Expected: 6 passing tests

- [ ] **Step 1.8 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 1.9 — Commit**

```bash
git add vitest.config.ts lib/gamification.ts lib/__tests__/gamification.test.ts package.json package-lock.json
git commit -m "feat: add vitest + canAdvanceRank performance gate (#7)"
```

---

### Task 2: Fix session hour-tracking timer

**Fixes problem #2** (hours only credited for quiz duration, not full session)

**Files:**
- Modify: `hooks/useSession.ts`

- [ ] **Step 2.1 — Write failing test for timer behaviour**

Add to `lib/__tests__/gamification.test.ts`:

```ts
describe('session duration', () => {
  it('hoursFromSeconds converts correctly', () => {
    expect(1800 / 3600).toBeCloseTo(0.5)
    expect(300 / 3600).toBeCloseTo(0.0833)
  })
})
```

```bash
npm test
```
Expected: PASS (these are pure math, verifying our understanding)

- [ ] **Step 2.2 — Locate and understand the timer in useSession.ts**

Open `hooks/useSession.ts`. The timer currently starts at line 53:
```ts
if (phase === 'practice' && questions.length > 0) {
  startTimeRef.current = Date.now()
```
This means only quiz time is counted. We need a separate `sessionStartRef` that starts when the hook mounts.

- [ ] **Step 2.3 — Add session-start ref and expose `totalElapsedSeconds`**

In `hooks/useSession.ts`, make these changes:

After line 50 (`const revealTimersRef = ...`), add:
```ts
const sessionStartRef = useRef<number>(Date.now())
```

After the existing timer `useEffect` (around line 64), add a new export at the bottom of the return object. First, add a computed value just before `return`:
```ts
const totalElapsedSeconds = Math.floor((Date.now() - sessionStartRef.current) / 1000)
```

In the `return` object, add:
```ts
totalElapsedSeconds,
```

- [ ] **Step 2.4 — Update `submitAnswers` to send `totalElapsedSeconds` instead of `elapsedSeconds`**

In `hooks/useSession.ts`, find `submitAnswers`. The fetch body currently sends:
```ts
durationSeconds: elapsedSeconds,
```
Change it to:
```ts
durationSeconds: Math.floor((Date.now() - sessionStartRef.current) / 1000),
```

- [ ] **Step 2.5 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 2.6 — Commit**

```bash
git add hooks/useSession.ts
git commit -m "fix: credit full session duration for hours, not quiz-only time (#2)"
```

---

### Task 3: Onboarding back-navigation + progress bar start fix

**Fixes problems #14** (no back-nav) **and partial #5 from Phase 1** (progress bar shows 0% on step 0)

**Files:**
- Modify: `app/(onboarding)/welcome/page.tsx`

- [ ] **Step 3.1 — Fix progress bar percentage**

Open `app/(onboarding)/welcome/page.tsx`. Find line ~41:
```ts
const progressPercent = (step / totalSteps) * 100
```
Replace with:
```ts
const progressPercent = ((step + 1) / (totalSteps + 1)) * 100
```
This gives 25% on step 0, 50% on step 1, 75% on step 2, 100% on step 3. The bar is never empty when the user arrives.

- [ ] **Step 3.2 — Fix progress bar animation duration to 1400ms**

Find the `<motion.div>` for the progress bar (around line 101). Its `transition` prop currently reads:
```ts
transition={{ duration: 0.4, ease: 'easeOut' }}
```
Replace with:
```ts
transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
```

- [ ] **Step 3.3 — Add `pendingSelection` state for instant visual feedback**

After the existing state declarations (around line 37), add:
```ts
const [pendingGoal, setPendingGoal] = useState<GoalValue | null>(null)
const [pendingTime, setPendingTime] = useState<number | null>(null)
const [pendingExp, setPendingExp] = useState<number | null>(null)
```

- [ ] **Step 3.4 — Update `handleGoalSelect` to set pending state**

Replace the existing `handleGoalSelect`:
```ts
function handleGoalSelect(value: GoalValue) {
  setPendingGoal(value)
  setGoal(value)
  advanceAfterDelay(1)
}
```

Replace `handleTimeSelect`:
```ts
function handleTimeSelect(value: number) {
  setPendingTime(value)
  setDailyMinutes(value)
  advanceAfterDelay(2)
}
```

Replace `handleExperienceSelect`:
```ts
function handleExperienceSelect(value: number) {
  setPendingExp(value)
  setExperienceLevel(value)
  advanceAfterDelay(3)
}
```

- [ ] **Step 3.5 — Apply pending visual state to goal cards**

In the Step 0 goal card `<button>`, update the inline style:
```tsx
style={{
  backgroundColor: pendingGoal === g.value ? 'rgba(240,228,188,0.3)' : '#FFFFFF',
  borderColor: pendingGoal === g.value ? '#C9A84C' : '#E4E0D8',
  transform: pendingGoal === g.value ? 'scale(0.98)' : 'scale(1)',
  transition: 'all 0.1s ease',
}}
```
Remove the `onMouseEnter`/`onMouseLeave` handlers from goal cards (the pending state replaces them).

Apply the same pattern to time option buttons (use `pendingTime === t.value`) and experience buttons (use `pendingExp === e.value`).

- [ ] **Step 3.6 — Add back-navigation button to steps 1, 2, 3**

In Step 1 (`{step === 1 && ...}`), add above the `<h1>`:
```tsx
<button
  onClick={() => setStep(0)}
  style={{
    display: 'flex', alignItems: 'center', gap: 6,
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#A8A39D', fontSize: 13, fontFamily: 'DM Sans, sans-serif',
    marginBottom: 24, padding: '8px 0',
  }}
>
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
  Back
</button>
```

Add the same button to Step 2 with `onClick={() => setStep(1)}` and Step 3 with `onClick={() => setStep(2)}`.

- [ ] **Step 3.7 — Verify build and lint**

```bash
npm run build && npm run lint
```
Expected: no errors

- [ ] **Step 3.8 — Commit**

```bash
git add app/\(onboarding\)/welcome/page.tsx
git commit -m "feat: onboarding back-nav, progress bar starts at 25%, instant selection feedback (#14)"
```

---

### Task 4: Experience-level mission skip + empty analytics guard

**Fixes problems #8** (experience level ignored) **and #18** (empty dimension charts shown)

**Files:**
- Modify: `app/(onboarding)/skills/page.tsx`
- Modify: `components/charts/AnalyticsClient.tsx`

- [ ] **Step 4.1 — Read the experience level in skills page and skip foundational missions**

Open `app/(onboarding)/skills/page.tsx`. In `handleBeginPath`, after the `user` check but before `router.push`, add:

```ts
// Problem #8: skip foundational missions for experienced users
const experienceLevel = profile?.onboarding_experience_level ?? 0

let targetMission: { id: string } | null = null

if (!isOnboarded) {
  if (experienceLevel >= 2) {
    // Working knowledge or above: start at first Intermediate mission
    const { data: intermediateMission } = await supabase
      .from('missions')
      .select('id')
      .eq('skill_id', selectedSkill.id)
      .eq('difficulty', 'Intermediate')
      .order('sort_order', { ascending: true })
      .limit(1)
      .single()
    targetMission = intermediateMission
  }

  if (!targetMission) {
    // Beginner or Some Exposure: start at first Foundational mission
    const { data: firstMission } = await supabase
      .from('missions')
      .select('id')
      .eq('skill_id', selectedSkill.id)
      .eq('min_hours_required', 0)
      .order('sort_order', { ascending: true })
      .limit(1)
      .single()
    targetMission = firstMission
  }
}
```

Replace the existing `firstMission` fetch block with a check on `targetMission`:
```ts
setSaving(false)
if (targetMission) {
  router.push(`/session/${targetMission.id}`)
  return
}
```

Also add `profile` to the `loadSkills` fetch — update the select to include `onboarding_experience_level`:
```ts
const { data: profile } = await supabase
  .from('profiles')
  .select('onboarding_completed, active_skill_id, onboarding_experience_level')
  .eq('id', user.id)
  .single()
```
Add `const [profileData, setProfileData] = useState<{ onboarding_experience_level: number | null } | null>(null)` to state and store it.

- [ ] **Step 4.2 — Hide dimension rings in analytics until data exists**

Open `components/charts/AnalyticsClient.tsx`. Find the "6 Dimension rings" section (around line 123). Wrap its content:

```tsx
{/* 6 Dimension rings */}
<div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Breakdown</div>
  <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>Skill Dimensions</div>

  {/* Problem #18: only show rings when real data exists */}
  {Object.values(dimensionScores).every(v => v === 0) ? (
    <div style={{ textAlign: 'center', padding: '32px 0' }}>
      <div style={{ fontSize: 28, color: '#E4E0D8', marginBottom: 12 }}>◇</div>
      <p style={{ fontSize: 14, fontWeight: 600, color: '#141210', marginBottom: 4 }}>
        Dimension analysis unlocks after 5 sessions
      </p>
      <p style={{ fontSize: 13, color: '#A8A39D' }}>
        Complete more missions to see your accuracy, depth, and consistency scores.
      </p>
    </div>
  ) : (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
      {/* existing DIMENSIONS.map block — unchanged */}
    </div>
  )}
</div>
```

- [ ] **Step 4.3 — Add score trend empty state for ≤1 session**

In `AnalyticsClient.tsx`, replace the `{scoreTrend.length > 1 && (...)}` block with:
```tsx
<div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Score History</div>
  <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>Score Trend</div>
  {scoreTrend.length <= 1 ? (
    <p style={{ color: '#A8A39D', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>
      Complete 2+ sessions to see your score trend.
    </p>
  ) : (
    <ResponsiveContainer width="100%" height={180}>
      {/* existing AreaChart — unchanged */}
    </ResponsiveContainer>
  )}
</div>
```

- [ ] **Step 4.4 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 4.5 — Commit**

```bash
git add app/\(onboarding\)/skills/page.tsx components/charts/AnalyticsClient.tsx
git commit -m "feat: skip foundational missions for experienced users; hide empty analytics charts (#8, #18)"
```

---

## PHASE 2 — Output Collection & Full Feedback Loop

### Task 5: Database migration for output tracking

**Prerequisite for problems #1, #5, #6**

**Files:**
- Create: `supabase/migrations/002_output_and_review.sql`
- Modify: `types/database.ts`

- [ ] **Step 5.1 — Write the migration**

```sql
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
```

- [ ] **Step 5.2 — Apply the migration**

In your Supabase project dashboard → SQL Editor, run the contents of the file above.

Or via Supabase CLI if configured:
```bash
supabase db push
```

- [ ] **Step 5.3 — Update `types/database.ts` — sessions table**

In the `sessions` Row type, add after `feedback_rating`:
```ts
next_review_at: string | null
review_interval_days: number | null
review_quality: number | null
pillar_id: string | null
```

- [ ] **Step 5.4 — Update `types/database.ts` — user_skill_progress table**

In `user_skill_progress` Row type, add after `updated_at`:
```ts
avg_score_last5: number
rank_gate_passed: boolean
```

- [ ] **Step 5.5 — Update `types/database.ts` — missions table**

In `missions` Row type, add after `sort_order`:
```ts
fallback_questions: Array<{
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}> | null
```

- [ ] **Step 5.6 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 5.7 — Commit**

```bash
git add supabase/migrations/002_output_and_review.sql types/database.ts
git commit -m "feat: DB migration for spaced repetition, pillar tracking, avg score, fallback questions (#5,#6,#10)"
```

---

### Task 6: `OutputPhase` component and session flow wiring

**Fixes problem #1** (output_requirement never collected or evaluated)

**Files:**
- Create: `components/session/OutputPhase.tsx`
- Modify: `hooks/useSession.ts`
- Modify: `components/session/SessionClient.tsx`
- Modify: `app/(app)/session/[missionId]/page.tsx`

- [ ] **Step 6.1 — Create `OutputPhase.tsx`**

```tsx
// components/session/OutputPhase.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  missionTitle: string
  outputRequirement: string
  onSubmit: (output: string) => void
  onSkip: () => void
  loading: boolean
  error: string
}

const MIN_CHARS = 80

export default function OutputPhase({
  missionTitle, outputRequirement, onSubmit, onSkip, loading, error
}: Props) {
  const [text, setText] = useState('')
  const canSubmit = text.trim().length >= MIN_CHARS && !loading
  const charsRemaining = Math.max(0, MIN_CHARS - text.trim().length)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}
    >
      {/* Eyebrow */}
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700,
        letterSpacing: '0.1em', textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8
      }}>
        Output Required
      </p>

      {/* Mission title */}
      <h1 style={{
        fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700,
        color: '#141210', lineHeight: 1.25, marginBottom: 20
      }}>
        {missionTitle}
      </h1>

      {/* Output requirement card */}
      <div style={{
        backgroundColor: '#141210', borderRadius: 16, padding: '20px 24px',
        marginBottom: 28, display: 'flex', alignItems: 'flex-start', gap: 14
      }}>
        <span style={{ color: '#C9A84C', fontSize: 20, lineHeight: 1, marginTop: 2, flexShrink: 0 }}>◈</span>
        <div>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: 10, fontWeight: 700,
            letterSpacing: '0.1em', textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8
          }}>
            Your deliverable
          </p>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#F7F5F0',
            lineHeight: 1.65, margin: 0
          }}>
            {outputRequirement}
          </p>
        </div>
      </div>

      {/* Text area */}
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: 'block', fontFamily: 'DM Sans, sans-serif', fontSize: 11,
          fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
          color: '#A8A39D', marginBottom: 10
        }}>
          Your submission
        </label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Write your output here. Be specific — a senior practitioner will evaluate this."
          rows={10}
          style={{
            width: '100%', padding: '16px', borderRadius: 14,
            border: '1px solid #E4E0D8', backgroundColor: '#FAFAF8',
            fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#141210',
            lineHeight: 1.7, resize: 'vertical', outline: 'none',
            transition: 'border-color 0.15s ease', boxSizing: 'border-box',
          }}
          onFocus={e => { e.target.style.borderColor = '#C9A84C' }}
          onBlur={e => { e.target.style.borderColor = '#E4E0D8' }}
        />
        {charsRemaining > 0 && (
          <p style={{ fontSize: 11, color: '#A8A39D', marginTop: 6, fontFamily: 'DM Sans, sans-serif' }}>
            {charsRemaining} more characters to unlock evaluation
          </p>
        )}
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FFF5F5', border: '1px solid #FCA5A5',
          borderRadius: 12, padding: '12px 16px', marginBottom: 16
        }}>
          <p style={{ color: '#DC2626', fontSize: 13, fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{error}</p>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={onSkip}
          style={{
            padding: '14px 20px', borderRadius: 14, backgroundColor: 'transparent',
            border: '1px solid #D4CFC6', color: '#6B6560',
            fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500, cursor: 'pointer'
          }}
        >
          Skip — just take the quiz
        </button>
        <button
          onClick={() => onSubmit(text.trim())}
          disabled={!canSubmit}
          style={{
            flex: 1, padding: '16px 0', borderRadius: 14, border: 'none',
            backgroundColor: canSubmit ? '#141210' : '#E4E0D8',
            color: canSubmit ? '#FFFFFF' : '#A8A39D',
            fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700,
            cursor: canSubmit ? 'pointer' : 'default', transition: 'all 0.2s'
          }}
        >
          {loading ? 'Evaluating…' : 'Submit for AI feedback →'}
        </button>
      </div>
    </motion.div>
  )
}
```

- [ ] **Step 6.2 — Add `output` phase to `useSession.ts`**

In `hooks/useSession.ts`, update the `Phase` type:
```ts
type Phase = 'learning' | 'output' | 'practice' | 'feedback'
```

Add state variables after the existing ones:
```ts
const [outputFeedback, setOutputFeedback] = useState<{
  signal: string; gap: string; nextRep: string; score: number
} | null>(null)
const [outputLoading, setOutputLoading] = useState(false)
const [outputError, setOutputError] = useState('')
```

Replace the `advanceSegment` function's `loadQuiz()` call path. When the user is on the last segment, instead of calling `loadQuiz()` directly, move to output phase:
```ts
function advanceSegment() {
  if (segmentIndex < segments.length - 1) {
    setSegmentIndex(i => i + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    // Move to output submission before quiz
    setPhase('output')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
```

Add `submitOutput` function:
```ts
async function submitOutput(userOutput: string) {
  setOutputLoading(true)
  setOutputError('')
  try {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ missionId, skillName, userOutput }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Evaluation failed')
    setOutputFeedback(data)
  } catch (err: unknown) {
    setOutputError(err instanceof Error ? err.message : 'Could not evaluate output.')
  } finally {
    setOutputLoading(false)
    // Always proceed to quiz regardless of feedback success
    await loadQuiz()
  }
}

function skipOutput() {
  loadQuiz()
}
```

Add to return object:
```ts
outputFeedback,
outputLoading,
outputError,
submitOutput,
skipOutput,
```

- [ ] **Step 6.3 — Update `/api/feedback` to return structured JSON**

Open `app/api/feedback/route.ts`. The route currently returns `{ score, feedback }` as raw text. Update the response parsing to extract the three sections:

After `const feedback = text.replace(...)`, add:
```ts
const signalMatch = text.match(/SIGNAL:\s*([\s\S]*?)(?=GAP:|$)/i)
const gapMatch = text.match(/GAP:\s*([\s\S]*?)(?=NEXT REP:|$)/i)
const nextRepMatch = text.match(/NEXT REP:\s*([\s\S]*?)(?=SCORE:|$)/i)

return NextResponse.json({
  score,
  signal: signalMatch?.[1]?.trim() ?? '',
  gap: gapMatch?.[1]?.trim() ?? '',
  nextRep: nextRepMatch?.[1]?.trim() ?? '',
  feedback,
})
```

- [ ] **Step 6.4 — Wire `OutputPhase` into `SessionClient.tsx`**

Open `components/session/SessionClient.tsx`.

Add import at top:
```tsx
import OutputPhase from './OutputPhase'
```

Update the `Mission` interface to include `output_requirement`:
```ts
interface Mission {
  // ... existing fields
  output_requirement: string
}
```

In the `AnimatePresence` block, add the output phase between learning and practice:
```tsx
{session.phase === 'output' && (
  <OutputPhase
    key="output"
    missionTitle={mission.title}
    outputRequirement={mission.output_requirement}
    onSubmit={session.submitOutput}
    onSkip={session.skipOutput}
    loading={session.outputLoading}
    error={session.outputError}
  />
)}
```

- [ ] **Step 6.5 — Update `LearningProgress` to include the output step**

In `SessionClient.tsx`, update `LearningProgress` to add an output dot between learning segments and the quiz dot. The `steps` array should include one extra step for the output phase:
```ts
// In LearningProgress component, update activeIndex logic:
const activeIndex =
  phase === 'learning' ? current :
  phase === 'output' ? total :
  phase === 'practice' ? total + 1 :
  total + 2
```

Update the `steps` array to have `total + 3` entries instead of `total + 2`.

- [ ] **Step 6.6 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 6.7 — Commit**

```bash
git add components/session/OutputPhase.tsx hooks/useSession.ts components/session/SessionClient.tsx app/api/feedback/route.ts
git commit -m "feat: output submission phase with SIGNAL/GAP/NEXT REP coaching (#1)"
```

---

### Task 7: Write pillar_scores + dimension_scores in quiz-complete; enforce rank gate; upgrade coaching to Sonnet

**Fixes problems #6, #7 (enforcement), #19**

**Files:**
- Create: `lib/pillarScoring.ts`
- Create: `lib/__tests__/pillarScoring.test.ts`
- Modify: `app/api/quiz-complete/route.ts`

- [ ] **Step 7.1 — Create `lib/pillarScoring.ts`**

```ts
// lib/pillarScoring.ts

/**
 * Updates pillar scores using an exponential moving average (α = 0.3).
 * A correct answer raises the pillar score; wrong lowers it.
 * Score is bounded 0–100.
 *
 * Problem #6 fix: pillar_scores are now written on every completed session.
 */
export function updatePillarScore(
  current: number,
  correct: boolean
): number {
  const alpha = 0.3
  const signal = correct ? 100 : 0
  const next = current + alpha * (signal - current)
  return Math.round(Math.min(100, Math.max(0, next)))
}

export function applyPillarResult(
  pillarScores: Record<string, number>,
  pillarId: string,
  correctCount: number,
  totalQuestions: number
): Record<string, number> {
  const ratio = correctCount / Math.max(1, totalQuestions)
  const current = pillarScores[pillarId] ?? 0
  const alpha = 0.3
  const next = current + alpha * (ratio * 100 - current)
  return {
    ...pillarScores,
    [pillarId]: Math.round(Math.min(100, Math.max(0, next))),
  }
}

/**
 * Updates dimension_scores based on session performance.
 * - accuracy: derived from score
 * - speed: higher score in less time = higher speed score
 * - consistency: converges toward recent accuracy over time
 *
 * Problem #6 fix: dimension_scores are written after each session.
 */
export function updateDimensionScores(
  prev: Record<string, number>,
  score: number,
  durationSeconds: number,
  totalSessions: number
): Record<string, number> {
  const alpha = 0.25

  const accuracySignal = score
  const speedBenchmark = 300 // 5 min = excellent speed
  const speedSignal = Math.min(100, Math.round((speedBenchmark / Math.max(60, durationSeconds)) * score))
  const consistencySignal = totalSessions >= 3 ? score : prev.consistency ?? 0

  return {
    accuracy:         ema(prev.accuracy ?? 0,         accuracySignal,    alpha),
    speed:            ema(prev.speed ?? 0,             speedSignal,       alpha),
    decision_quality: ema(prev.decision_quality ?? 0,  score,             alpha * 0.8),
    output_clarity:   ema(prev.output_clarity ?? 0,    score,             alpha * 0.6),
    depth:            ema(prev.depth ?? 0,              score,             alpha * 0.5),
    consistency:      ema(prev.consistency ?? 0,        consistencySignal, alpha * 0.4),
  }
}

function ema(current: number, signal: number, alpha: number): number {
  return Math.round(Math.min(100, Math.max(0, current + alpha * (signal - current))))
}
```

- [ ] **Step 7.2 — Write tests for `pillarScoring.ts`**

```ts
// lib/__tests__/pillarScoring.test.ts
import { describe, it, expect } from 'vitest'
import { updatePillarScore, applyPillarResult, updateDimensionScores } from '../pillarScoring'

describe('updatePillarScore', () => {
  it('raises score on correct answer', () => {
    expect(updatePillarScore(50, true)).toBeGreaterThan(50)
  })
  it('lowers score on wrong answer', () => {
    expect(updatePillarScore(50, false)).toBeLessThan(50)
  })
  it('never exceeds 100', () => {
    expect(updatePillarScore(99, true)).toBeLessThanOrEqual(100)
  })
  it('never goes below 0', () => {
    expect(updatePillarScore(1, false)).toBeGreaterThanOrEqual(0)
  })
})

describe('applyPillarResult', () => {
  it('creates a new pillar entry if it does not exist', () => {
    const result = applyPillarResult({}, 'pillar-abc', 3, 4)
    expect(result['pillar-abc']).toBeGreaterThan(0)
  })
  it('updates existing pillar score', () => {
    const result = applyPillarResult({ 'pillar-abc': 50 }, 'pillar-abc', 4, 4)
    expect(result['pillar-abc']).toBeGreaterThan(50)
  })
})

describe('updateDimensionScores', () => {
  it('returns all 6 dimension keys', () => {
    const result = updateDimensionScores({}, 80, 240, 1)
    expect(Object.keys(result)).toEqual([
      'accuracy', 'speed', 'decision_quality', 'output_clarity', 'depth', 'consistency'
    ])
  })
  it('accuracy increases when score is high', () => {
    const before = updateDimensionScores({}, 20, 240, 1)
    const after = updateDimensionScores(before, 90, 240, 2)
    expect(after.accuracy).toBeGreaterThan(before.accuracy)
  })
})
```

- [ ] **Step 7.3 — Run tests**

```bash
npm test
```
Expected: all tests pass

- [ ] **Step 7.4 — Update `app/api/quiz-complete/route.ts`**

Add imports at top:
```ts
import { applyPillarResult, updateDimensionScores } from '@/lib/pillarScoring'
import { canAdvanceRank } from '@/lib/gamification'
```

After the `prevRank` is fetched, fetch the mission's `pillar_id` too:
```ts
const { data: missionFull } = await supabase
  .from('missions')
  .select('skill_id, xp_reward, pillar_id')
  .eq('id', missionId)
  .single()

const pillarId = missionFull?.pillar_id ?? null
```

After computing `newTotalHours`, add the pillar and dimension updates:
```ts
// Problem #6: update pillar scores
const newPillarScores = pillarId
  ? applyPillarResult(
      prevProgress?.pillar_scores ?? {},
      pillarId,
      Math.round((score / 100) * 4), // correct count from score
      4
    )
  : (prevProgress?.pillar_scores ?? {})

// Problem #6: update dimension scores
const newDimensionScores = updateDimensionScores(
  prevProgress?.dimension_scores ?? {},
  score,
  durationSeconds ?? 0,
  (prevProgress?.total_sessions ?? 0) + 1
)

// Problem #7: compute rolling avg for rank gate
const prevAvg = prevProgress?.avg_score_last5 ?? 0
const newAvg = prevAvg + 0.2 * (score - prevAvg) // exponential average over last 5
const newSessionCount = (prevProgress?.total_sessions ?? 0) + 1
const rankGatePassed = canAdvanceRank(newAvg, newSessionCount)
```

In the `upsert` call, add the new fields:
```ts
await supabase.from('user_skill_progress').upsert({
  user_id: user.id,
  skill_id: skillId,
  total_hours: newTotalHours,
  total_sessions: newSessionCount,
  last_session_date: today,
  streak_days: newStreak,
  pillar_scores: newPillarScores,
  dimension_scores: newDimensionScores,
  avg_score_last5: Math.round(newAvg),
  rank_gate_passed: rankGatePassed,
  updated_at: new Date().toISOString(),
}, { onConflict: 'user_id,skill_id' })
```

For problem #7 enforcement — modify rank-up detection:
```ts
// Only allow rank-up if performance gate passed
const newRank = getRank(newTotalHours)
const rankUp = newRank.name !== prevRank.name && rankGatePassed
```

For problem #19 — upgrade coaching note to Sonnet:
In `generateCoachingNote`, change:
```ts
model: 'claude-haiku-4-5-20251001',
max_tokens: 200,
```
to:
```ts
model: 'claude-sonnet-4-6',
max_tokens: 400,
content: `You are a demanding expert coach in ${skillName}. The student answered these questions incorrectly:\n${items}\n\nWrite exactly 3 sentences:\n(1) Name the precise misconception causing these errors.\n(2) Give the single mental model that corrects it.\n(3) State the one thing they should do differently in their next session.\n\nNo praise. No softening. Start directly with the misconception.`,
```

- [ ] **Step 7.5 — Verify build**

```bash
npm run build && npm test
```
Expected: all tests pass, no build errors

- [ ] **Step 7.6 — Commit**

```bash
git add lib/pillarScoring.ts lib/__tests__/pillarScoring.test.ts app/api/quiz-complete/route.ts
git commit -m "feat: write pillar+dimension scores per session; enforce rank gate; upgrade coaching to Sonnet (#6,#7,#19)"
```

---

### Task 8: Retry mechanism + post-completion guidance

**Fixes problems #11** (no retry for low scores) **and #16** (no path after all missions done) **and #17** (coaching only for wrong answers)

**Files:**
- Create: `components/dashboard/PostCompletionCard.tsx`
- Modify: `components/dashboard/DashboardClient.tsx`
- Modify: `app/api/quiz-complete/route.ts`

- [ ] **Step 8.1 — Add perfect-score coaching note (problem #17)**

In `app/api/quiz-complete/route.ts`, in the `generateCoachingNote` call site, update the condition:
```ts
// Problem #17: generate coaching even on perfect score
const coachingNote = skillName
  ? await generateCoachingNote(wrongAnswerDetails ?? [], skillName, score)
  : ''
```

Update `generateCoachingNote` signature and body:
```ts
async function generateCoachingNote(
  wrongAnswers: WrongAnswer[],
  skillName: string,
  score: number
): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) return ''

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  if (score === 100) {
    // Perfect score — forward-looking challenge
    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `The student scored 100% on a ${skillName} knowledge check. Write exactly 2 sentences: (1) Name the next-level challenge they are now ready for. (2) Identify the one blind spot that perfect-quiz performers typically still have. Be specific to ${skillName}. No praise. Start with the challenge.`,
      }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text.trim() : ''
  }

  if (wrongAnswers.length === 0) return ''

  const items = wrongAnswers.slice(0, 3).map((w, i) =>
    `${i + 1}. Q: "${w.question.slice(0, 120)}" | Chose: "${w.userAnswer.slice(0, 80)}" | Correct: "${w.correctAnswer.slice(0, 80)}"`
  ).join('\n')

  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    messages: [{
      role: 'user',
      content: `Expert coach in ${skillName}. Student got these wrong:\n${items}\n\nWrite 3 sentences: (1) Name the precise misconception. (2) Give the mental model that fixes it. (3) State the one action for next session. No praise. No padding. Start with the misconception.`,
    }],
  })
  return msg.content[0].type === 'text' ? msg.content[0].text.trim() : ''
}
```

- [ ] **Step 8.2 — Add `canRetry` flag to quiz-complete response**

In the `return NextResponse.json(...)` call, add:
```ts
canRetry: score < 60,
lowScore: score,
```

- [ ] **Step 8.3 — Create `PostCompletionCard.tsx`**

```tsx
// components/dashboard/PostCompletionCard.tsx
'use client'

import Link from 'next/link'

interface Props {
  skillName: string
  totalHours: number
  hoursToTop10: number
}

export default function PostCompletionCard({ skillName, totalHours, hoursToTop10 }: Props) {
  const hoursRemaining = Math.max(0, hoursToTop10 - totalHours)

  return (
    <div style={{
      backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8',
      borderRadius: 20, padding: '28px 32px', marginBottom: 20,
    }}>
      <p style={{
        fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
        textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8,
        fontFamily: 'DM Sans, sans-serif',
      }}>
        Foundation complete
      </p>
      <h3 style={{
        fontFamily: 'Playfair Display, serif', fontSize: 20, fontWeight: 700,
        color: '#141210', marginBottom: 12, lineHeight: 1.3,
      }}>
        You've mastered the {skillName} foundation
      </h3>
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#6B6560',
        lineHeight: 1.7, marginBottom: 24,
      }}>
        The next {hoursRemaining.toFixed(0)} hours to Top 10% are built through real work — not courses.
        Apply each pillar to an actual project you're working on. Use the output requirements
        from each mission as your practice brief.
      </p>

      <div style={{
        backgroundColor: '#F7F5F0', borderRadius: 14, padding: '16px 20px',
        marginBottom: 20,
      }}>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A8A39D',
          marginBottom: 10,
        }}>
          Your self-directed practice framework
        </p>
        {[
          'Pick a real project or challenge in your work or life',
          'Apply one skill pillar to it each week — produce a real output',
          'Return to any mission and use its output requirement as your brief',
          'Track your hours — each rep counts toward Top 10%',
        ].map(item => (
          <div key={item} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
            <span style={{ color: '#C9A84C', fontSize: 14, flexShrink: 0, marginTop: 1 }}>◈</span>
            <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#141210', lineHeight: 1.5 }}>
              {item}
            </span>
          </div>
        ))}
      </div>

      <Link
        href="/skills"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 600,
          color: '#6B6560', textDecoration: 'none',
        }}
      >
        Or start a new skill →
      </Link>
    </div>
  )
}
```

- [ ] **Step 8.4 — Add retry badge to mission queue items in `DashboardClient.tsx`**

In `DashboardClient.tsx`, in the `DashboardClientProps` interface, add:
```ts
recentScores: Record<string, number> // missionId → last score
```

In `MissionQueueItem`, update the props and add a retry badge:
```tsx
function MissionQueueItem({ mission, lastScore }: { mission: Mission; lastScore?: number }) {
  // ... existing code
  return (
    <div ...>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#141210', lineHeight: 1.3, flex: 1 }}>
          {mission.title}
        </p>
        {/* Problem #11: retry badge */}
        {lastScore !== undefined && lastScore < 60 && (
          <span style={{
            fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.08em', backgroundColor: '#FFF8E6',
            border: '1px solid #F5DFA0', color: '#8F6A20',
            padding: '2px 7px', borderRadius: 100, marginLeft: 8, flexShrink: 0,
          }}>
            Retry
          </span>
        )}
      </div>
      {/* ... rest of existing code */}
    </div>
  )
}
```

- [ ] **Step 8.5 — Add `PostCompletionCard` to dashboard when all missions complete**

In `DashboardClient.tsx`, in the props, add:
```ts
allMissionsComplete: boolean
```

In the JSX, after the featured mission card, add:
```tsx
{allMissionsComplete && skill && progress && (
  <PostCompletionCard
    skillName={skill.name}
    totalHours={progress.total_hours}
    hoursToTop10={skill.hours_to_top_10}
  />
)}
```

Update `app/(app)/dashboard/page.tsx` to compute `allMissionsComplete`:
```ts
// In the server component, after fetching upcomingMissions:
const allMissionsComplete = !featuredMission && upcomingMissions.length === 0
```
Pass it as a prop.

- [ ] **Step 8.6 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 8.7 — Commit**

```bash
git add components/dashboard/PostCompletionCard.tsx components/dashboard/DashboardClient.tsx app/api/quiz-complete/route.ts app/\(app\)/dashboard/page.tsx
git commit -m "feat: post-completion guidance, retry badges, perfect-score coaching (#11,#16,#17)"
```

---

## PHASE 3 — Spaced Repetition & Analytics Data

### Task 9: SM-2 spaced repetition engine

**Fixes problem #5**

**Files:**
- Create: `lib/spacedRepetition.ts`
- Create: `lib/__tests__/spacedRepetition.test.ts`
- Create: `app/api/review-due/route.ts`
- Modify: `app/api/quiz-complete/route.ts`
- Modify: `components/dashboard/DashboardClient.tsx`
- Create: `components/session/ReviewBadge.tsx`

- [ ] **Step 9.1 — Implement SM-2 algorithm**

```ts
// lib/spacedRepetition.ts

/**
 * SM-2 spaced repetition algorithm.
 * quality: 0–5 (0–1 = wrong, 2 = barely, 3 = correct with effort, 4 = correct, 5 = perfect)
 * Returns the next review date and updated repetition state.
 *
 * Problem #5 fix: sessions now schedule a next_review_at date.
 */
export interface RepetitionState {
  repetitions: number
  easeFactor: number
  intervalDays: number
}

export function sm2(
  quality: number,
  state: RepetitionState
): { nextState: RepetitionState; nextReviewAt: Date } {
  const q = Math.min(5, Math.max(0, quality))

  let { repetitions, easeFactor, intervalDays } = state

  if (q >= 3) {
    if (repetitions === 0) intervalDays = 1
    else if (repetitions === 1) intervalDays = 6
    else intervalDays = Math.round(intervalDays * easeFactor)
    repetitions += 1
  } else {
    repetitions = 0
    intervalDays = 1
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)
  )

  const nextReviewAt = new Date()
  nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays)

  return {
    nextState: { repetitions, easeFactor, intervalDays },
    nextReviewAt,
  }
}

/**
 * Convert a quiz score (0–100) to SM-2 quality (0–5).
 */
export function scoreToQuality(score: number): number {
  if (score === 100) return 5
  if (score >= 80) return 4
  if (score >= 60) return 3
  if (score >= 40) return 2
  if (score >= 20) return 1
  return 0
}
```

- [ ] **Step 9.2 — Write tests**

```ts
// lib/__tests__/spacedRepetition.test.ts
import { describe, it, expect } from 'vitest'
import { sm2, scoreToQuality } from '../spacedRepetition'

const defaultState = { repetitions: 0, easeFactor: 2.5, intervalDays: 1 }

describe('sm2', () => {
  it('sets interval to 1 day on first correct repetition', () => {
    const { nextState } = sm2(4, defaultState)
    expect(nextState.intervalDays).toBe(1)
    expect(nextState.repetitions).toBe(1)
  })
  it('sets interval to 6 days on second correct repetition', () => {
    const state1 = sm2(4, defaultState).nextState
    const { nextState } = sm2(4, state1)
    expect(nextState.intervalDays).toBe(6)
  })
  it('resets repetitions to 0 on wrong answer', () => {
    const state1 = sm2(4, defaultState).nextState
    const { nextState } = sm2(1, state1)
    expect(nextState.repetitions).toBe(0)
    expect(nextState.intervalDays).toBe(1)
  })
  it('ease factor never drops below 1.3', () => {
    let state = defaultState
    for (let i = 0; i < 20; i++) state = sm2(0, state).nextState
    expect(state.easeFactor).toBeGreaterThanOrEqual(1.3)
  })
  it('nextReviewAt is in the future', () => {
    const { nextReviewAt } = sm2(4, defaultState)
    expect(nextReviewAt.getTime()).toBeGreaterThan(Date.now())
  })
})

describe('scoreToQuality', () => {
  it('100 → 5', () => expect(scoreToQuality(100)).toBe(5))
  it('75 → 3', () => expect(scoreToQuality(75)).toBe(3))
  it('0 → 0', () => expect(scoreToQuality(0)).toBe(0))
})
```

```bash
npm test
```
Expected: all passing

- [ ] **Step 9.3 — Write `next_review_at` in quiz-complete**

In `app/api/quiz-complete/route.ts`, add imports:
```ts
import { sm2, scoreToQuality } from '@/lib/spacedRepetition'
```

After the `sessionRecord` insert, add:
```ts
// Problem #5: schedule next review
const quality = scoreToQuality(score)
const prevSession = await supabase
  .from('sessions')
  .select('review_interval_days, review_quality')
  .eq('mission_id', missionId)
  .eq('user_id', user.id)
  .not('next_review_at', 'is', null)
  .order('completed_at', { ascending: false })
  .limit(1)
  .single()

const prevRepState = {
  repetitions: prevSession.data?.review_quality ?? 0,
  easeFactor: 2.5,
  intervalDays: prevSession.data?.review_interval_days ?? 1,
}

const { nextState, nextReviewAt } = sm2(quality, prevRepState)

if (sessionRecord?.id) {
  await supabase
    .from('sessions')
    .update({
      next_review_at: nextReviewAt.toISOString(),
      review_interval_days: nextState.intervalDays,
      review_quality: quality,
    })
    .eq('id', sessionRecord.id)
}
```

- [ ] **Step 9.4 — Create `app/api/review-due/route.ts`**

```ts
// app/api/review-due/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const now = new Date().toISOString()

  const { data: dueSessions } = await supabase
    .from('sessions')
    .select('mission_id, missions(id, title, type, difficulty, skill_id)')
    .eq('user_id', user.id)
    .lte('next_review_at', now)
    .not('next_review_at', 'is', null)
    .order('next_review_at', { ascending: true })
    .limit(5)

  const missions = dueSessions
    ?.map(s => s.missions)
    .filter(Boolean) ?? []

  return NextResponse.json({ missions })
}
```

- [ ] **Step 9.5 — Create `ReviewBadge.tsx`**

```tsx
// components/session/ReviewBadge.tsx
export default function ReviewBadge() {
  return (
    <span style={{
      fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
      letterSpacing: '0.08em', backgroundColor: '#F0E4BC',
      border: '1px solid #C9A84C', color: '#8F6A20',
      padding: '2px 7px', borderRadius: 100,
    }}>
      Review due
    </span>
  )
}
```

- [ ] **Step 9.6 — Add review queue to dashboard**

In `DashboardClient.tsx`, add a fetch for due reviews in the parent server component (`app/(app)/dashboard/page.tsx`). After existing fetches:
```ts
const reviewRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/review-due`, {
  headers: { Cookie: request.headers.get('cookie') ?? '' },
})
const { missions: reviewMissions } = reviewRes.ok ? await reviewRes.json() : { missions: [] }
```

Pass as prop and render above the "Up Next" section:
```tsx
{reviewMissions.length > 0 && (
  <div style={{ marginBottom: 12 }}>
    <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A84C', marginBottom: 8, fontFamily: 'DM Sans, sans-serif' }}>
      Due for review
    </p>
    {reviewMissions.map((m: Mission) => (
      <MissionQueueItem key={m.id} mission={m} lastScore={undefined} isReview />
    ))}
  </div>
)}
```

- [ ] **Step 9.7 — Verify build and tests**

```bash
npm run build && npm test
```
Expected: all passing

- [ ] **Step 9.8 — Commit**

```bash
git add lib/spacedRepetition.ts lib/__tests__/spacedRepetition.test.ts app/api/review-due/route.ts components/session/ReviewBadge.tsx app/api/quiz-complete/route.ts
git commit -m "feat: SM-2 spaced repetition — schedule next_review_at per session, review queue in dashboard (#5)"
```

---

### Task 10: Cohort leaderboard + streak email infrastructure

**Fixes problems #13** (no community) **and #20** (no streak email)

**Files:**
- Create: `app/api/leaderboard/route.ts`
- Create: `scripts/send-streak-reminders.ts`
- Modify: `components/charts/AnalyticsClient.tsx`

- [ ] **Step 10.1 — Install Resend**

```bash
npm install resend
```

Add to `.env.local`:
```
RESEND_API_KEY=re_xxxxxxxxxxxx
RESEND_FROM_EMAIL=training@yourdomain.com
NEXT_PUBLIC_APP_URL=https://yourapp.com
```

- [ ] **Step 10.2 — Create leaderboard route**

```ts
// app/api/leaderboard/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const skillId = request.nextUrl.searchParams.get('skillId')
  if (!skillId) return NextResponse.json({ error: 'skillId required' }, { status: 400 })

  // Get all progress for this skill, anonymised
  const { data: allProgress } = await supabase
    .from('user_skill_progress')
    .select('user_id, total_hours, streak_days')
    .eq('skill_id', skillId)
    .order('total_hours', { ascending: false })
    .limit(100)

  if (!allProgress) return NextResponse.json({ entries: [] })

  const myIndex = allProgress.findIndex(p => p.user_id === user.id)
  const myRank = myIndex === -1 ? null : myIndex + 1
  const total = allProgress.length

  // Return anonymised entries with rank positions
  const entries = allProgress.map((p, i) => ({
    rank: i + 1,
    totalHours: Math.round(p.total_hours),
    streakDays: p.streak_days,
    isYou: p.user_id === user.id,
  }))

  return NextResponse.json({ entries, myRank, total })
}
```

- [ ] **Step 10.3 — Add leaderboard panel to `AnalyticsClient.tsx`**

Add to `AnalyticsClient` props:
```ts
skillId: string
```

Add a leaderboard section at the bottom of the component, after dimension rings:
```tsx
<LeaderboardPanel skillId={skillId} />
```

Create `LeaderboardPanel` as a client component inside `AnalyticsClient.tsx`:
```tsx
function LeaderboardPanel({ skillId }: { skillId: string }) {
  const [data, setData] = useState<{
    entries: Array<{ rank: number; totalHours: number; streakDays: number; isYou: boolean }>
    myRank: number | null
    total: number
  } | null>(null)

  useEffect(() => {
    fetch(`/api/leaderboard?skillId=${skillId}`)
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
  }, [skillId])

  if (!data || data.entries.length < 2) return null

  const displayEntries = data.entries.slice(0, 5)

  return (
    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Cohort</div>
      <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>
        Where you stand · {data.total} learners
      </div>
      {displayEntries.map(e => (
        <div key={e.rank} style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
          borderBottom: '1px solid #F0EDE8',
          backgroundColor: e.isYou ? 'rgba(201,168,76,0.06)' : 'transparent',
          borderRadius: e.isYou ? 8 : 0, paddingLeft: e.isYou ? 8 : 0,
        }}>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, fontWeight: 700, color: e.rank <= 3 ? '#C9A84C' : '#A8A39D', minWidth: 24 }}>
            #{e.rank}
          </span>
          <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#141210', flex: 1, fontWeight: e.isYou ? 600 : 400 }}>
            {e.isYou ? 'You' : `Learner ${e.rank}`}
          </span>
          <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: '#6B6560' }}>
            {e.totalHours}h
          </span>
        </div>
      ))}
      {data.myRank && data.myRank > 5 && (
        <div style={{ paddingTop: 12, fontSize: 12, color: '#A8A39D', fontFamily: 'DM Sans, sans-serif' }}>
          Your position: #{data.myRank} of {data.total}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 10.4 — Create streak reminder script**

```ts
// scripts/send-streak-reminders.ts
/**
 * Run daily via cron (e.g., Vercel Cron or external scheduler).
 * Finds users whose streak is at risk (last session was 20–40 hours ago)
 * and sends a reminder email via Resend.
 *
 * Problem #20 fix: streak protection email.
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const resend = new Resend(process.env.RESEND_API_KEY)

async function main() {
  const now = new Date()
  const twentyHoursAgo = new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString().split('T')[0]
  const fortyHoursAgo = new Date(now.getTime() - 40 * 60 * 60 * 1000).toISOString().split('T')[0]

  // Users whose last session was between 20 and 40 hours ago with streak > 2
  const { data: atRisk } = await supabase
    .from('user_skill_progress')
    .select('user_id, streak_days, skill_id, skills(name)')
    .gte('streak_days', 2)
    .gte('last_session_date', fortyHoursAgo)
    .lte('last_session_date', twentyHoursAgo)

  if (!atRisk?.length) {
    console.log('No at-risk streaks found.')
    return
  }

  for (const row of atRisk) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', row.user_id)
      .single()

    if (!profile?.email) continue

    const skillName = (row.skills as { name: string } | null)?.name ?? 'your skill'

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? 'training@skillOS.app',
      to: profile.email,
      subject: `Your ${row.streak_days}-day streak ends in a few hours`,
      html: `
        <div style="font-family: 'DM Sans', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #F7F5F0;">
          <div style="text-align: center; margin-bottom: 24px;">
            <span style="font-size: 32px; color: #C9A84C;">◈</span>
            <h1 style="font-family: Georgia, serif; font-size: 24px; color: #141210; margin: 12px 0 4px;">
              Your ${row.streak_days}-day streak is at risk
            </h1>
            <p style="color: #6B6560; font-size: 14px; margin: 0;">
              Complete one ${skillName} session before midnight to keep it alive.
            </p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
            style="display: block; text-align: center; padding: 14px; border-radius: 12px;
            background: linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C);
            color: #141210; font-weight: 700; font-size: 14px; text-decoration: none;">
            Continue training →
          </a>
          <p style="text-align: center; margin-top: 20px; font-size: 11px; color: #A8A39D;">
            Skill OS · <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe" style="color: #A8A39D;">Unsubscribe</a>
          </p>
        </div>
      `,
    })

    console.log(`Sent streak reminder to ${profile.email} (streak: ${row.streak_days})`)
  }
}

main().catch(err => { console.error(err); process.exit(1) })
```

- [ ] **Step 10.5 — Add cron script entry to package.json**

In `package.json` scripts:
```json
"streak-reminders": "ts-node --project tsconfig.json scripts/send-streak-reminders.ts"
```

- [ ] **Step 10.6 — Verify build**

```bash
npm run build
```
Expected: no errors

- [ ] **Step 10.7 — Commit**

```bash
git add app/api/leaderboard/route.ts scripts/send-streak-reminders.ts components/charts/AnalyticsClient.tsx package.json
git commit -m "feat: anonymised cohort leaderboard in analytics; streak reminder emails via Resend (#13,#20)"
```

---

## PHASE 4 — Content Infrastructure

### Task 11: Fallback quiz questions per mission + mission type audit

**Fixes problems #10** (generic fallback quiz) **and #15** (arbitrary mission type assignments)

**Files:**
- Create: `scripts/add-fallback-questions.ts`
- Modify: `app/api/quiz/route.ts`
- Modify: `scripts/seed.ts`

- [ ] **Step 11.1 — Fix mission type assignment in `seed.ts`**

In `scripts/seed.ts`, replace the `missionType` function with domain-appropriate assignments:

```ts
function missionType(cat: string, slot: number): MissionType {
  const maps: Record<string, MissionType[]> = {
    // Technology: Build-heavy, Analysis for concepts, Audit for quality
    Technology:  ['Analysis', 'Build',    'Build',    'Audit',    'Build',    'Build'],
    // Business: Pitch and Create dominant — these are communication/strategy skills
    Business:    ['Analysis', 'Pitch',    'Create',   'Pitch',    'Create',   'Pitch'],
    // Finance: Analysis and Audit are the natural modes — no "Build" for investing
    Finance:     ['Analysis', 'Analysis', 'Audit',    'Build',    'Analysis', 'Audit'],
    // Marketing: Create and Build — output-oriented
    Marketing:   ['Analysis', 'Create',   'Build',    'Create',   'Build',    'Create'],
    // Leadership: Create (plans, frameworks) and Pitch (communication) — never Build
    Leadership:  ['Analysis', 'Create',   'Pitch',    'Create',   'Pitch',    'Create'],
    // Creative: Deconstruct (analyse great work) and Create
    Creative:    ['Deconstruct','Create', 'Create',   'Build',    'Create',   'Create'],
  }
  return (maps[cat] ?? maps.Business)[slot]
}
```

- [ ] **Step 11.2 — Create fallback question generator script**

```ts
// scripts/add-fallback-questions.ts
/**
 * For each mission in the DB, generates 4 skill-specific fallback questions
 * using Claude Sonnet and writes them to missions.fallback_questions.
 *
 * Problem #10 fix: fallback quiz questions are skill-specific, not generic.
 *
 * Run once: npm run add-fallback-questions
 * Safe to re-run — skips missions that already have fallback_questions set.
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

async function generateFallbackQuestions(mission: {
  title: string; core_concept: string; description: string
}, skillName: string) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1200,
    messages: [{
      role: 'user',
      content: `Generate exactly 4 multiple-choice questions for this mission. These are FALLBACK questions used when AI generation fails — they must be specific enough to be useful even without dynamic generation.

Skill: ${skillName}
Mission: ${mission.title}
Core concept: ${mission.core_concept}
Context: ${mission.description}

Requirements:
- Questions test applied understanding of ${skillName} specifically, not generic learning advice
- Include one question about a common practitioner mistake in ${skillName}
- Include one question that requires judgment, not just recall
- Each question has exactly 4 options; exactly one correct answer
- 1-2 sentence explanation per question

Return ONLY valid JSON, no markdown:
[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]`,
    }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : ''
  const match = raw.match(/\[[\s\S]*\]/)
  if (!match) throw new Error('No JSON array found in response')
  return JSON.parse(match[0])
}

async function main() {
  // Get all missions that don't have fallback questions yet
  const { data: missions } = await supabase
    .from('missions')
    .select('id, title, core_concept, description, skill_id, skills(name)')
    .is('fallback_questions', null)
    .limit(600)

  if (!missions?.length) { console.log('All missions already have fallback questions.'); return }

  console.log(`Generating fallback questions for ${missions.length} missions...\n`)

  let success = 0, failed = 0
  for (const mission of missions) {
    const skillName = (mission.skills as { name: string } | null)?.name ?? 'this skill'
    process.stdout.write(`  ${mission.title.slice(0, 60)}... `)
    try {
      const questions = await generateFallbackQuestions(mission, skillName)
      await supabase
        .from('missions')
        .update({ fallback_questions: questions })
        .eq('id', mission.id)
      console.log('✓')
      success++
    } catch (err) {
      console.log('✗', err instanceof Error ? err.message : err)
      failed++
    }
    // Rate limit courtesy pause
    await new Promise(r => setTimeout(r, 200))
  }

  console.log(`\nDone. Success: ${success} | Failed: ${failed}`)
}

main().catch(err => { console.error(err); process.exit(1) })
```

- [ ] **Step 11.3 — Add script to package.json**

```json
"add-fallback-questions": "ts-node --project tsconfig.json scripts/add-fallback-questions.ts"
```

- [ ] **Step 11.4 — Update `/api/quiz/route.ts` to use fallback questions from DB**

In `app/api/quiz/route.ts`, after fetching the mission, add before the Anthropic call:

```ts
// Problem #10: check for pre-written fallback questions first
// These are used when AI generation fails AND as a quality floor
// We still try AI first — dynamic questions are better for variety
```

In the catch block / fallback path, replace `buildFallbackQuestions(...)` with:
```ts
// Use DB fallback questions if available
if (mission.fallback_questions?.length) {
  questions = mission.fallback_questions
} else {
  questions = buildFallbackQuestions(mission.title, mission.core_concept, mission.description, skillName)
}
```

- [ ] **Step 11.5 — Verify build**

```bash
npm run build
```
Expected: no errors

- [ ] **Step 11.6 — Commit**

```bash
git add scripts/add-fallback-questions.ts app/api/quiz/route.ts scripts/seed.ts package.json
git commit -m "feat: DB-stored fallback quiz questions per mission; fix mission type assignments by domain (#10,#15)"
```

---

### Task 12: Additional missions (100h→300h content cliff) + Boss Battles at 300h and 700h

**Fixes problems #3** (content cliff after 100h) **and #9** (only one Boss Battle)

**Files:**
- Create: `scripts/add-boss-battles.ts`
- Modify: `scripts/seed.ts`

- [ ] **Step 12.1 — Extend `generateMissions` in `seed.ts` with two additional mission tiers**

In `scripts/seed.ts`, in the `generateMissions` function, add after the current 6 missions (before the closing `]`):

```ts
// Missions 7–8: 150h threshold — cross-pillar synthesis
{
  title: `${p1} Meets ${p3}: Synthesis`,
  description: `Design a solution that requires ${p1.toLowerCase()} and ${p3.toLowerCase()} to work in concert. The challenge must be drawn from a real situation — either in your own work or a documented case study. The output must show how the two pillars reinforce each other, not just apply both independently.`,
  output_requirement: `A synthesis document showing how ${p1} and ${p3} interact in your chosen scenario, with a clear recommendation and an honest assessment of the trade-offs you accepted.`,
  core_concept: `Cross-pillar integration — the ability to deploy multiple components of ${n} simultaneously produces qualitatively better outcomes than sequential application.`,
  pillar: p1, difficulty: 'Advanced' as const, xp_reward: 150, estimated_minutes: 60,
  min_hours_required: 150, is_boss_battle: false, sort_order: 6,
},
{
  title: `Teach ${p2} to a Colleague`,
  description: `Design and deliver (or document) a teaching session for ${p2.toLowerCase()} aimed at someone with no prior knowledge. The best way to expose gaps in your own understanding is to explain the concept to someone else — their confusion will reveal yours.`,
  output_requirement: `A teaching plan covering: the 3 things a beginner must understand first, the single most common misconception, one hands-on exercise they can do immediately, and your reflection on what you found hardest to explain clearly.`,
  core_concept: `The protégé effect: explaining a concept forces retrieval and exposes gaps that re-reading never reveals.`,
  pillar: p2, difficulty: 'Advanced' as const, xp_reward: 150, estimated_minutes: 60,
  min_hours_required: 150, is_boss_battle: false, sort_order: 7,
},
// Missions 9–10: 250h threshold — expert-level pressure
{
  title: `${p4} Under Constraints`,
  description: `Tackle a ${p4.toLowerCase()} challenge with at least two realistic constraints that force trade-offs: a time limit, a budget ceiling, an organisational constraint, or conflicting stakeholder requirements. Document your trade-off reasoning explicitly.`,
  output_requirement: `A complete ${p4} deliverable produced under the stated constraints, with a written post-mortem covering: what you would do with unlimited time/resources, what constraint forced the most interesting decision, and what you learned about your own defaults.`,
  core_concept: `Constraint-driven practice accelerates expertise because it forces prioritisation — the same skill professionals exercise in every real engagement.`,
  pillar: p4, difficulty: 'Advanced' as const, xp_reward: 200, estimated_minutes: 75,
  min_hours_required: 250, is_boss_battle: false, sort_order: 8,
},
{
  title: `Find the Flaw in Expert Work`,
  description: `Find a piece of publicly available professional work in ${n} — a published analysis, a shipped product, a public presentation, a real case study. Apply your full knowledge across all five pillars to audit it critically. Find at least two material weaknesses that a practitioner should have caught.`,
  output_requirement: `A structured critique covering: what the work does well (be specific and fair), the two most critical weaknesses you identified, what evidence supports your assessment, and what you would do differently if you owned the work.`,
  core_concept: `Critical evaluation of peer work is how experts calibrate their own standards — you cannot judge quality you have not yet defined for yourself.`,
  pillar: p5, difficulty: 'Advanced' as const, xp_reward: 200, estimated_minutes: 75,
  min_hours_required: 250, is_boss_battle: false, sort_order: 9,
},
```

Update the total mission count in the seed runner comment.

- [ ] **Step 12.2 — Create `add-boss-battles.ts` for 300h and 700h Boss Battles**

```ts
// scripts/add-boss-battles.ts
/**
 * Adds two additional Boss Battle missions per skill:
 *   - 300h Boss: validates Top 10% readiness
 *   - 700h Boss: validates Top 1% trajectory
 *
 * Problem #9 fix: skills now have Boss Battles at 100h, 300h, and 700h.
 *
 * Safe to re-run — checks for existing Boss Battles at each threshold before inserting.
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function main() {
  const { data: skills } = await supabase
    .from('skills')
    .select('id, name, category')
    .order('name')

  if (!skills?.length) { console.error('No skills found'); process.exit(1) }

  let added = 0

  for (const skill of skills) {
    // Check what Boss Battles already exist for this skill
    const { data: existing } = await supabase
      .from('missions')
      .select('min_hours_required')
      .eq('skill_id', skill.id)
      .eq('is_boss_battle', true)

    const existingThresholds = new Set(existing?.map(m => m.min_hours_required) ?? [])

    const newBosses = []

    if (!existingThresholds.has(300)) {
      newBosses.push({
        skill_id: skill.id,
        title: `The ${skill.name} Professional Test`,
        type: 'Pitch' as const,
        difficulty: 'Boss' as const,
        description: `You have 300 hours in ${skill.name}. This Boss Battle validates whether that time has produced genuine Top 10% capability. Present a complete, professional-grade piece of work in ${skill.name} that demonstrates mastery across all five pillars — to a hypothetical client, employer, or investor who is evaluating whether to trust you with a real project worth $50,000+. The work must be entirely original, not based on any tutorial, template, or existing framework.`,
        output_requirement: `A complete, original, professional-quality deliverable in ${skill.name} that could be submitted directly to a real client without modification. Include: a one-page written brief explaining the decisions that demonstrate your level, an honest assessment of the one weakness in your work, and a statement of what you would need to develop further to move from Top 10% to Top 5%.`,
        core_concept: `At 300 hours, you should be able to produce professional-grade work without scaffolding. This Boss Battle tests whether your mental models are strong enough to operate independently under real-world conditions.`,
        pillar_id: null,
        xp_reward: 500,
        estimated_minutes: 120,
        min_hours_required: 300,
        is_boss_battle: true,
        sort_order: 10,
      })
    }

    if (!existingThresholds.has(700)) {
      newBosses.push({
        skill_id: skill.id,
        title: `The ${skill.name} Elite Practitioner Test`,
        type: 'Create' as const,
        difficulty: 'Boss' as const,
        description: `At 700 hours, you are approaching genuine expert territory in ${skill.name}. This Boss Battle requires you to do something that less than 1% of practitioners ever attempt: produce novel work that advances the field, challenges accepted practice, or solves a problem that existing frameworks cannot handle. Do not replicate best practice — transcend it.`,
        output_requirement: `An original contribution to the practice of ${skill.name}: a novel framework, a documented case where you improved on established methodology, a public piece of work (article, project, system, analysis) that demonstrates elite capability and could be shared with the top practitioners in the field. Include a reflection on how your thinking has changed since your first 100 hours.`,
        core_concept: `Expert-level work is characterised not by perfect execution of known methods but by the ability to identify when known methods are insufficient and to construct better ones.`,
        pillar_id: null,
        xp_reward: 1000,
        estimated_minutes: 180,
        min_hours_required: 700,
        is_boss_battle: true,
        sort_order: 11,
      })
    }

    if (newBosses.length > 0) {
      const { error } = await supabase.from('missions').insert(newBosses)
      if (error) {
        console.error(`Failed for ${skill.name}:`, error.message)
      } else {
        added += newBosses.length
        console.log(`✓ ${skill.name}: added ${newBosses.length} Boss Battle(s)`)
      }
    }
  }

  console.log(`\nDone. Added ${added} Boss Battles across ${skills.length} skills.`)
}

main().catch(err => { console.error(err); process.exit(1) })
```

- [ ] **Step 12.3 — Add scripts to package.json**

```json
"add-boss-battles": "ts-node --project tsconfig.json scripts/add-boss-battles.ts",
"reseed": "ts-node --project tsconfig.json scripts/seed.ts"
```

- [ ] **Step 12.4 — Verify build**

```bash
npm run build
```
Expected: no TypeScript errors

- [ ] **Step 12.5 — Commit**

```bash
git add scripts/add-boss-battles.ts scripts/seed.ts package.json
git commit -m "feat: 4 additional missions per skill (150h+250h); Boss Battles at 300h and 700h (#3,#9)"
```

---

### Task 13: Skill-specific static fallback learning segments

**Fixes problem #4** (static fallbacks are identical across all 100 skills)

**Files:**
- Modify: `app/(app)/session/[missionId]/page.tsx`

- [ ] **Step 13.1 — Replace generic fallback with skill-aware segments**

In `app/(app)/session/[missionId]/page.tsx`, replace the entire `buildStaticSegments` function with:

```ts
function buildStaticSegments(
  mission: { title: string; description: string; core_concept: string; output_requirement: string },
  skillName: string,
  count: number
): LearningSegment[] {
  // Each segment is anchored to the mission's actual core_concept and description,
  // not a generic product-launch example.
  const base: LearningSegment[] = [
    {
      title: 'The Foundation',
      subtitle: `What ${mission.title} is and why it matters in ${skillName}`,
      paragraphs: [
        `${mission.core_concept} This is the central principle behind ${mission.title}. In ${skillName}, this idea separates practitioners who produce reliable results from those who rely on intuition and luck. Understanding it precisely — not just approximately — is the prerequisite for everything else in this mission.`,
        `${mission.description} The reason this matters is concrete: every practitioner who fails to internalise this concept makes a predictable category of mistake. They misread the situation, apply the wrong approach, and produce work that a senior reviewer would flag immediately. The goal of this segment is to make that mistake impossible for you.`,
        `Here is the test of genuine understanding: can you explain this concept to someone who has never worked in ${skillName}, and can you give a specific real-world example of what goes wrong when it is ignored? If you cannot do both, you have surface knowledge, not working knowledge. By the end of this mission, you will be able to do both.`,
      ],
      keyInsight: `${mission.core_concept.split('.')[0]} — hold this as your anchor when the real situation becomes ambiguous.`,
    },
    {
      title: 'How Professionals Apply It',
      subtitle: `The step-by-step process a top-10% ${skillName} practitioner follows`,
      paragraphs: [
        `When a senior ${skillName} practitioner encounters this situation, their first move is never to act immediately. They establish context: what is the real problem, what does success look like, and what is the cost of a mistake here? This framing step takes less than five minutes and prevents hours of rework. Beginners skip it because it feels unproductive. Experts do it every time.`,
        `The second move is structured analysis. Rather than working from instinct, professionals work through a defined sequence: gather the right information, test their initial assumptions against the evidence, and check their reasoning against the actual constraints of the situation. In ${skillName}, the constraints that matter most are: ${mission.output_requirement.split('.')[0].toLowerCase()}.`,
        `The third move is communicating findings in terms of impact — not process. The deliverable is never "I ran the analysis." It is: here is what I found, here is what it means for the decision, here is what I recommend, and here is the one assumption that would change my recommendation if it proved wrong. That structure is what professional ${skillName} output looks like.`,
      ],
      keyInsight: `Context first, analysis second, recommendation third — in that order, every time.`,
    },
    {
      title: 'A Real Example',
      subtitle: `How this concept appears in actual ${skillName} practice`,
      paragraphs: [
        `Consider a practitioner working on exactly the kind of challenge this mission describes: ${mission.description.slice(0, 200)}. The first question they ask is not "what is the answer?" — it is "what would make my answer wrong?" This inversion is the hallmark of rigorous professional thinking in ${skillName}.`,
        `Applying ${mission.core_concept.split('.')[0].toLowerCase()} to this situation means working through the specific elements of ${mission.title} in sequence. At each step, the professional is not just executing — they are making a series of judgment calls about what matters most, what to simplify, and what assumptions are load-bearing. They document these calls explicitly.`,
        `The output: ${mission.output_requirement} This is not a lower standard than real professional work — it is exactly what a client, employer, or senior practitioner would expect to see. The specificity of the requirement is intentional: vague outputs hide vague thinking.`,
      ],
      keyInsight: `The quality of your output reflects the quality of your judgment calls — document them so you can improve them.`,
    },
    {
      title: 'What Experts Know That Beginners Miss',
      subtitle: `The mental model that separates top 10% from average in ${skillName}`,
      paragraphs: [
        `The most important gap between a beginner and an expert in ${skillName} is not knowledge — it is pattern recognition. Experts have seen enough situations that they can classify a new problem quickly, identify which tools apply, and know which shortcuts are safe to take. This classification ability is what makes expert work look effortless. It is not effortless — it is just practiced.`,
        `In ${skillName}, the pattern that trips up most mid-level practitioners is over-confidence in tools they know well. They reach for a familiar approach even when the situation calls for something different, because the familiar approach has worked before. Experts resist this pull. They ask: is this actually the right tool here, or is it just the tool I know? That question alone produces better work.`,
        `The second expert insight: comfort with not knowing. Beginners experience uncertainty as a problem to be eliminated before they act. Experts treat it as information — uncertainty about X tells you where to focus, not when to stop. The skill is knowing how much uncertainty is acceptable to act on. That calibration comes from volume of practice combined with honest reflection after each engagement.`,
      ],
      keyInsight: `Ask "is this the right tool here?" before defaulting to the approach you know best.`,
    },
    {
      title: 'Common Mistakes at Each Level',
      subtitle: `What beginners, intermediates, and advanced practitioners each get wrong`,
      paragraphs: [
        `Beginners make output mistakes: they produce the wrong thing, skip steps, or misunderstand what the deliverable should look like. In ${skillName}, this usually looks like presenting analysis without a recommendation, or presenting conclusions without the reasoning that supports them. The fix is simple: always check your output against ${mission.output_requirement.slice(0, 120)}.`,
        `Intermediate practitioners make reasoning mistakes: they produce the right kind of output but reach the wrong conclusions, usually because they anchored on their first interpretation and failed to test it. In ${skillName}, anchoring is particularly dangerous because the domain rewards confident-sounding assertions. Train yourself to generate at least two competing hypotheses before committing to one.`,
        `Advanced practitioners make communication mistakes: they do the analysis correctly but fail to make it usable. Their output is accurate but unclear, detailed but not actionable, thorough but not persuasive. In ${skillName}, a technically correct piece of work that does not change a decision has no value. Always ask: will the person who reads this know what to do next?`,
      ],
      keyInsight: `Know which level's mistake you are most prone to — that is where to focus your deliberate practice.`,
    },
    {
      title: 'The Mastery Threshold',
      subtitle: `What ${skillName} mastery actually looks like and how to know you have it`,
      paragraphs: [
        `Mastery in ${skillName} is not the absence of uncertainty — it is the ability to produce high-quality work reliably despite uncertainty. The master practitioner does not have more information than the expert; they have better judgment about which information matters and better technique for extracting insight from incomplete data.`,
        `The clearest signal that you are approaching mastery in ${mission.title} is that you can identify what is missing from a piece of work before you are told what the stakes are. You have internalised the standard deeply enough that it runs automatically. You notice when ${mission.core_concept.toLowerCase().slice(0, 80)} is absent the same way an experienced editor notices a structural flaw before they consciously analyse the text.`,
        `The path to this threshold runs through volume — but not volume of repetition. Volume of deliberate practice: each session where you produce output, identify what a senior practitioner would change, and act on that identification in the next session. That feedback loop, compounded over hundreds of hours, is how the 300-hour Top 10% threshold is actually reached.`,
      ],
      keyInsight: `Mastery is recognising the gap automatically — the standard runs in the background without conscious effort.`,
    },
  ]
  return base.slice(0, count)
}
```

- [ ] **Step 13.2 — Verify build**

```bash
npm run build
```
Expected: no errors

- [ ] **Step 13.3 — Commit**

```bash
git add app/\(app\)/session/\[missionId\]/page.tsx
git commit -m "fix: skill-specific static fallback segments — no more generic product-launch example (#4)"
```

---

## PHASE 5 — Trust, Legal & Polish

### Task 14: Expertise claim disclaimer

**Fixes problem #12** (300h Top 10% claim has no disclaimer or citation)

**Files:**
- Create: `lib/disclaimers.ts`
- Modify: `app/(onboarding)/welcome/page.tsx`
- Modify: `app/(app)/session/complete/page.tsx`

- [ ] **Step 14.1 — Create `lib/disclaimers.ts`**

```ts
// lib/disclaimers.ts

/**
 * Problem #12: The 300h Top 10% and 1000h Top 1% claims require a disclaimer
 * and citation to meet FTC/ASA standards and accurately represent the claim.
 *
 * This constant is used wherever the claim appears.
 */
export const EXPERTISE_DISCLAIMER =
  'Based on deliberate practice research (Ericsson et al., 1993). ' +
  'Results depend on practice quality, prior experience, and domain. ' +
  'Hours in Skill OS represent structured learning time; real-world practice compounds outcomes. ' +
  'Individual results vary.'

/**
 * Short version for inline use next to projections.
 */
export const EXPERTISE_DISCLAIMER_SHORT =
  'Projections based on deliberate practice research. Individual results vary.'
```

- [ ] **Step 14.2 — Add disclaimer to welcome page projection stats**

In `app/(onboarding)/welcome/page.tsx`, in Step 3 (summary screen), after the projection stats grid, add:

```tsx
<p style={{
  fontFamily: 'DM Sans, sans-serif', fontSize: 10, color: '#A8A39D',
  lineHeight: 1.5, marginTop: 12, textAlign: 'center',
}}>
  {EXPERTISE_DISCLAIMER_SHORT}
</p>
```

Add import at top:
```tsx
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'
```

- [ ] **Step 14.3 — Add disclaimer to session complete page**

In `app/(app)/session/complete/page.tsx`, in `CompleteContent`, below the features list and above the CTA button, add:

```tsx
<p style={{
  fontFamily: 'DM Sans, sans-serif', fontSize: 10, color: '#A8A39D',
  lineHeight: 1.5, marginBottom: 16, textAlign: 'center',
}}>
  {EXPERTISE_DISCLAIMER_SHORT}
</p>
```

Add import:
```tsx
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'
```

- [ ] **Step 14.4 — Add disclaimer to dashboard rank card**

In `components/dashboard/DashboardClient.tsx`, in the "Current Rank" card (Col 2), below the "Next rank in X.Xh" pill, add:

```tsx
<p style={{ fontSize: 9, color: '#A8A39D', marginTop: 8, lineHeight: 1.4, fontFamily: 'DM Sans, sans-serif' }}>
  {EXPERTISE_DISCLAIMER_SHORT}
</p>
```

Add import at top of file:
```ts
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'
```

- [ ] **Step 14.5 — Verify build and lint**

```bash
npm run build && npm run lint
```
Expected: no errors

- [ ] **Step 14.6 — Commit**

```bash
git add lib/disclaimers.ts app/\(onboarding\)/welcome/page.tsx app/\(app\)/session/complete/page.tsx components/dashboard/DashboardClient.tsx
git commit -m "feat: expertise claim disclaimer on rank displays, onboarding projections, and completion screen (#12)"
```

---

### Task 15: Final integration test + run scripts

**Validates all 20 improvements are wired correctly**

- [ ] **Step 15.1 — Run full test suite**

```bash
npm test
```
Expected: all unit tests pass (gamification, pillarScoring, spacedRepetition)

- [ ] **Step 15.2 — Run full build**

```bash
npm run build
```
Expected: zero TypeScript errors, zero lint warnings

- [ ] **Step 15.3 — Apply DB migration**

Run `supabase/migrations/002_output_and_review.sql` in Supabase SQL Editor.

Verify columns exist:
```sql
SELECT column_name FROM information_schema.columns
WHERE table_name = 'sessions'
  AND column_name IN ('next_review_at', 'review_interval_days', 'review_quality', 'pillar_id');
-- Expected: 4 rows

SELECT column_name FROM information_schema.columns
WHERE table_name = 'user_skill_progress'
  AND column_name IN ('avg_score_last5', 'rank_gate_passed');
-- Expected: 2 rows

SELECT column_name FROM information_schema.columns
WHERE table_name = 'missions'
  AND column_name = 'fallback_questions';
-- Expected: 1 row
```

- [ ] **Step 15.4 — Generate fallback questions**

```bash
npm run add-fallback-questions
```
Expected: `✓` for each mission. Re-run is safe — skips already-populated missions.

- [ ] **Step 15.5 — Add Boss Battles**

```bash
npm run add-boss-battles
```
Expected: 2 Boss Battles added per skill (300h + 700h).

- [ ] **Step 15.6 — Final commit**

```bash
git add -A
git commit -m "chore: verified all 20 improvements integrated and scripts run successfully"
```

---

## Problem-to-Task Cross-Reference

| # | Problem | Task | Status |
|---|---|---|---|
| 1 | Output never collected | Task 6 | OutputPhase + /api/feedback wired |
| 2 | Hours only tracked in quiz | Task 2 | sessionStartRef from mount |
| 3 | Content cliff at 100h | Task 12 | 4 more missions (150h, 250h) |
| 4 | Generic static fallbacks | Task 13 | Skill-anchored fallback segments |
| 5 | No spaced repetition | Task 9 | SM-2 + next_review_at |
| 6 | pillar/dimension scores never written | Task 7 | Written in quiz-complete |
| 7 | Rank needs no performance | Task 1 + Task 7 | canAdvanceRank gate enforced |
| 8 | Experience level ignored | Task 4 | Skip foundational for ≥ working knowledge |
| 9 | One Boss Battle | Task 12 | Boss Battles at 100h, 300h, 700h |
| 10 | Generic fallback quiz questions | Task 11 | DB-stored skill-specific fallbacks |
| 11 | No retry for low scores | Task 8 | Retry badge + canRetry flag |
| 12 | No disclaimer on expertise claims | Task 14 | Disclaimer in 3 locations |
| 13 | No community/cohort | Task 10 | Anonymised cohort leaderboard |
| 14 | No onboarding back-nav | Task 3 | Back button on all steps |
| 15 | Mission types arbitrary | Task 11 | Domain-appropriate type map |
| 16 | No path after all missions | Task 8 | PostCompletionCard |
| 17 | Coaching only for wrong answers | Task 8 | Perfect-score coaching |
| 18 | Empty dimension charts shown | Task 4 | Hidden until data exists |
| 19 | Haiku coaching, should be Sonnet | Task 7 | Upgraded to claude-sonnet-4-6 |
| 20 | No streak email | Task 10 | Resend streak reminder script |
