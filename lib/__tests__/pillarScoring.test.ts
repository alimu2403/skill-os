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
