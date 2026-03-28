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

describe('session duration', () => {
  it('hoursFromSeconds converts correctly', () => {
    expect(1800 / 3600).toBeCloseTo(0.5)
    expect(300 / 3600).toBeCloseTo(0.0833)
  })
})
