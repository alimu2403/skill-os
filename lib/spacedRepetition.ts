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
