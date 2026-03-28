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
