export const RANKS = [
  { name: 'Beginner',     minHours: 0,   maxHours: 50,   percentile: 95 },
  { name: 'Apprentice',   minHours: 50,  maxHours: 150,  percentile: 80 },
  { name: 'Operator',     minHours: 150, maxHours: 300,  percentile: 60 },
  { name: 'Professional', minHours: 300, maxHours: 500,  percentile: 38 },
  { name: 'Expert',       minHours: 500, maxHours: 700,  percentile: 20 },
  { name: 'Elite',        minHours: 700, maxHours: 900,  percentile: 8  },
  { name: 'Top 1%',       minHours: 900, maxHours: 1001, percentile: 1  },
] as const

export type Rank = (typeof RANKS)[number]

export function getRank(hours: number): Rank {
  return RANKS.find(r => hours >= r.minHours && hours < r.maxHours) ?? RANKS[RANKS.length - 1]
}

export function getPhase(hours: number): string {
  if (hours < 100) return 'Foundation'
  if (hours < 300) return 'Competence'
  if (hours < 700) return 'Top 10%'
  return 'Top 1% Trajectory'
}

export function getPercentile(hours: number): number {
  return getRank(hours).percentile
}

export function hoursToNextRank(hours: number): number {
  const rank = getRank(hours)
  return Math.max(0, rank.maxHours - hours)
}

export function getProgressInRank(hours: number): number {
  const rank = getRank(hours)
  const span = rank.maxHours - rank.minHours
  const progress = hours - rank.minHours
  return Math.min(100, Math.round((progress / span) * 100))
}

export function calculateStreak(lastSessionDate: Date | null, currentStreak: number): number {
  if (!lastSessionDate) return 1
  const daysSince = Math.floor((Date.now() - lastSessionDate.getTime()) / 86400000)
  if (daysSince === 0) return currentStreak
  if (daysSince === 1) return currentStreak + 1
  if (daysSince === 2) return currentStreak
  return 1
}

export function daysToTop10(dailyMinutes: number): number {
  return Math.round(300 / (dailyMinutes / 60))
}

export function daysToTop1(dailyMinutes: number): number {
  return Math.round(1000 / (dailyMinutes / 60))
}

export function xpToNextRank(hours: number): number {
  const hoursLeft = hoursToNextRank(hours)
  return Math.round(hoursLeft * 60) // rough XP estimate
}

/**
 * A user may only cross a rank boundary if they have demonstrated
 * sufficient performance. New users (sessionCount === 0) are never blocked.
 * Problem #7 fix: rank advancement requires ≥60% average across last 5 sessions.
 */
export function canAdvanceRank(avgScore: number, sessionCount: number): boolean {
  if (sessionCount < 5) return sessionCount === 0
  return avgScore >= 60
}
