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
