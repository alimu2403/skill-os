'use client'

import { useState, useEffect, useRef } from 'react'

type Phase = 'learning' | 'output' | 'practice' | 'feedback'

export interface LearningSegment {
  title: string
  subtitle: string
  paragraphs: string[]
  keyInsight: string
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface SessionResult {
  score: number
  xpEarned: number
  rankUp: boolean
  newRank?: string
  sessionId: string
  questions: QuizQuestion[]
  selectedAnswers: Record<number, number>
  coachingNote?: string
  upgradeRequired?: boolean
  newTotalHours?: number
  newStreak?: number
}

export function useSession(missionId: string, segments: LearningSegment[], skillName?: string) {
  const [phase, setPhase] = useState<Phase>('learning')
  const [segmentIndex, setSegmentIndex] = useState(0)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  // Per-question instant reveal (Duolingo-style)
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({})
  const [quizLoading, setQuizLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SessionResult | null>(null)
  const [outputFeedback, setOutputFeedback] = useState<{
    signal: string; gap: string; nextRep: string; score: number
  } | null>(null)
  const [outputLoading, setOutputLoading] = useState(false)
  const [outputError, setOutputError] = useState('')

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef<number | null>(null)
  const revealTimersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({})
  const sessionStartRef = useRef<number>(Date.now())

  useEffect(() => {
    if (phase === 'practice' && questions.length > 0) {
      startTimeRef.current = Date.now()
      timerRef.current = setInterval(() => {
        if (startTimeRef.current) {
          setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000))
        }
      }, 1000)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [phase, questions.length])

  // Clean up reveal timers on unmount
  useEffect(() => {
    return () => { Object.values(revealTimersRef.current).forEach(clearTimeout) }
  }, [])

  function advanceSegment() {
    if (segmentIndex < segments.length - 1) {
      setSegmentIndex(i => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setPhase('output')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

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
      await loadQuiz()
    }
  }

  function skipOutput() {
    loadQuiz()
  }

  function goBackSegment() {
    if (segmentIndex > 0) {
      setSegmentIndex(i => i - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function loadQuiz() {
    setQuizLoading(true)
    setError('')
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? `Server error ${res.status}`)
      if (!data.questions?.length) throw new Error('No questions returned')
      setQuestions(data.questions)
      setPhase('practice')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not load quiz.')
    } finally {
      setQuizLoading(false)
    }
  }

  function selectAnswer(questionIndex: number, optionIndex: number) {
    // Don't allow re-selection after reveal
    if (revealedAnswers[questionIndex]) return
    setSelectedAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }))
    // Reveal after 500ms so the selection tap registers visually first
    revealTimersRef.current[questionIndex] = setTimeout(() => {
      setRevealedAnswers(prev => ({ ...prev, [questionIndex]: true }))
    }, 500)
  }

  async function submitAnswers() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }

    const correctCount = questions.filter((q, i) => selectedAnswers[i] === q.correctIndex).length
    const score = Math.round((correctCount / questions.length) * 100)

    // Build wrong answer details for AI coaching
    const wrongAnswerDetails = questions
      .filter((q, i) => selectedAnswers[i] !== q.correctIndex)
      .map((q, origIdx) => {
        const i = questions.indexOf(q)
        return {
          question: q.question,
          userAnswer: q.options[selectedAnswers[i]] ?? 'No answer',
          correctAnswer: q.options[q.correctIndex],
        }
      })
      // Dedupe (filter ran on filtered array, need original indices)
    const wrongDetails = questions
      .map((q, i) => ({ q, i }))
      .filter(({ i }) => selectedAnswers[i] !== questions[i].correctIndex)
      .map(({ q, i }) => ({
        question: q.question,
        userAnswer: q.options[selectedAnswers[i]] ?? 'No answer',
        correctAnswer: q.options[q.correctIndex],
      }))

    setSubmitLoading(true)
    setError('')
    try {
      const res = await fetch('/api/quiz-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          missionId,
          score,
          durationSeconds: Math.floor((Date.now() - sessionStartRef.current) / 1000),
          wrongAnswerDetails: wrongDetails,
          skillName,
        }),
      })
      if (!res.ok) throw new Error('Failed to save session')
      const data = await res.json()
      setResult({
        score,
        xpEarned: data.xpEarned,
        rankUp: data.rankUp ?? false,
        newRank: data.newRank,
        sessionId: data.sessionId,
        questions,
        selectedAnswers,
        coachingNote: data.coachingNote,
        upgradeRequired: data.upgradeRequired,
        newTotalHours: data.newTotalHours,
        newStreak: data.newStreak,
      })
      setPhase('feedback')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save session.')
    } finally {
      setSubmitLoading(false)
    }
  }

  const allAnswered = questions.length > 0 && questions.every((_, i) => selectedAnswers[i] !== undefined)
  const allRevealed = questions.length > 0 && questions.every((_, i) => revealedAnswers[i])
  const isLastSegment = segmentIndex === segments.length - 1
  const currentSegment = segments[segmentIndex] ?? null

  return {
    phase,
    segmentIndex,
    currentSegment,
    isLastSegment,
    totalSegments: segments.length,
    advanceSegment,
    goBackSegment,
    quizLoading,
    questions,
    selectedAnswers,
    revealedAnswers,
    selectAnswer,
    submitLoading,
    elapsedSeconds,
    error,
    result,
    allAnswered,
    allRevealed,
    submitAnswers,
    outputFeedback,
    outputLoading,
    outputError,
    submitOutput,
    skipOutput,
  }
}
