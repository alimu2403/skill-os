'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession, type QuizQuestion, type LearningSegment } from '@/hooks/useSession'
import ScoreRing from './ScoreRing'
import OutputPhase from './OutputPhase'

interface Mission {
  id: string
  title: string
  type: string
  description: string
  output_requirement: string
  core_concept: string
  xp_reward: number
  skills?: { name: string } | null
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60); const s = seconds % 60
  return s > 0 ? `${m}m ${s}s` : `${m}m`
}
function getResultHeading(score: number): string {
  if (score === 100) return 'Perfect score.'
  if (score >= 75) return 'Solid understanding.'
  if (score >= 50) return 'Good start.'
  return 'Keep studying.'
}

const OPTION_LABELS = ['A', 'B', 'C', 'D']

// ─── Session Header ────────────────────────────────────────────────────────────
function SessionHeader({ skillName, streak }: { skillName: string; streak: number }) {
  return (
    <div style={{
      position: 'sticky', top: 0, zIndex: 20,
      backgroundColor: 'rgba(247,245,240,0.92)',
      backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
      borderBottom: '1px solid #E4E0D8',
    }}>
      <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, padding: '0 24px' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B6560', textDecoration: 'none', fontSize: 13, fontWeight: 500, fontFamily: 'DM Sans, sans-serif' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Dashboard
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#C9A84C', fontSize: 16 }}>◈</span>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, fontWeight: 600, color: '#141210' }}>Skill OS</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {streak > 0 && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              backgroundColor: '#FFF8E6', border: '1px solid #F5DFA0',
              borderRadius: 100, padding: '3px 10px',
              fontSize: 12, fontWeight: 700, color: '#141210',
              fontFamily: 'DM Sans, sans-serif',
            }}>
              {streak}<span style={{ fontSize: 13 }}>🔥</span>
            </span>
          )}
          {skillName && (
            <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: '#A8A39D', fontWeight: 500, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {skillName}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Progress Dots ─────────────────────────────────────────────────────────────
function LearningProgress({ current, total, phase }: { current: number; total: number; phase: 'learning' | 'output' | 'practice' | 'feedback' }) {
  const steps = [
    ...Array.from({ length: total }, (_, i) => i),
    total, total + 1, total + 2,
  ]
  const activeIndex = phase === 'learning' ? current
    : phase === 'output' ? total
    : phase === 'practice' ? total + 1
    : total + 2

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '16px 24px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
        {steps.map((_, i) => {
          const isDone = i < activeIndex; const isActive = i === activeIndex; const isLast = i === steps.length - 1
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: isLast ? 'none' : 1 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, backgroundColor: isDone ? '#C9A84C' : isActive ? '#141210' : '#E4E0D8', transition: 'background-color 0.3s' }} />
              {!isLast && <div style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: isDone ? '#C9A84C' : '#E4E0D8', transition: 'background-color 0.3s' }} />}
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, color: '#A8A39D', fontWeight: 500 }}>
          {phase === 'learning' ? `Concept ${current + 1} of ${total}` : phase === 'output' ? 'Your output' : phase === 'practice' ? 'Knowledge check' : 'Results'}
        </span>
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, color: '#A8A39D', fontWeight: 500 }}>
          {phase === 'feedback' ? '✓ Complete' : `${total + 3} steps`}
        </span>
      </div>
    </div>
  )
}

// ─── Learning Phase ────────────────────────────────────────────────────────────
function LearningPhase({ mission, segment, segmentIndex, totalSegments, isLast, onNext, onBack, loading, error }: {
  mission: Mission; segment: LearningSegment; segmentIndex: number; totalSegments: number
  isLast: boolean; onNext: () => void; onBack: () => void; loading: boolean; error: string
}) {
  return (
    <motion.div key={segmentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
      style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#C9A84C' }}>{mission.type}</span>
        <span style={{ color: '#D4CFC6', fontSize: 14 }}>·</span>
        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 500, color: '#A8A39D' }}>Concept {segmentIndex + 1} of {totalSegments}</span>
      </div>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 30, fontWeight: 700, color: '#141210', lineHeight: 1.25, marginBottom: 8 }}>{segment.title}</h1>
      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 16, color: '#6B6560', lineHeight: 1.5, marginBottom: 36 }}>{segment.subtitle}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 36 }}>
        {segment.paragraphs.map((para, i) => (
          <p key={i} style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 16, color: '#2D2926', lineHeight: 1.8, margin: 0 }}>{para}</p>
        ))}
      </div>

      <div style={{ backgroundColor: '#141210', borderRadius: 16, padding: '20px 24px', marginBottom: 36, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <span style={{ color: '#C9A84C', fontSize: 20, lineHeight: 1, marginTop: 2, flexShrink: 0 }}>◈</span>
        <div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#C9A84C', marginBottom: 8 }}>Key Insight</p>
          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: 16, fontStyle: 'italic', color: '#F7F5F0', lineHeight: 1.65, margin: 0 }}>{segment.keyInsight}</p>
        </div>
      </div>

      {error && <div style={{ backgroundColor: '#FFF5F5', border: '1px solid #FCA5A5', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}><p style={{ color: '#DC2626', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>{error}</p></div>}

      <div style={{ display: 'flex', gap: 12 }}>
        {segmentIndex > 0 && (
          <button onClick={onBack} style={{ padding: '14px 24px', borderRadius: 14, backgroundColor: 'transparent', border: '1px solid #D4CFC6', color: '#6B6560', fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>← Back</button>
        )}
        <button onClick={onNext} disabled={loading} style={{ flex: 1, padding: '16px 0', borderRadius: 14, backgroundColor: loading ? '#E4E0D8' : isLast ? '#141210' : '#C9A84C', color: loading ? '#A8A39D' : isLast ? '#FFFFFF' : '#141210', fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700, border: 'none', cursor: loading ? 'default' : 'pointer', transition: 'all 0.2s' }}>
          {loading ? 'Loading quiz…' : isLast ? 'I understand this — Take the quiz →' : `Continue to Concept ${segmentIndex + 2} →`}
        </button>
      </div>
    </motion.div>
  )
}

// ─── Practice Phase (per-question instant feedback) ────────────────────────────
function PracticePhase({ mission, questions, selectedAnswers, revealedAnswers, onSelect, elapsedSeconds, allRevealed, loading, error, onSubmit }: {
  mission: Mission; questions: QuizQuestion[]; selectedAnswers: Record<number, number>
  revealedAnswers: Record<number, boolean>; onSelect: (qi: number, oi: number) => void
  elapsedSeconds: number; allRevealed: boolean; loading: boolean; error: string; onSubmit: () => void
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
      style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#C9A84C', marginBottom: 6 }}>Knowledge Check</p>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700, color: '#141210', lineHeight: 1.3 }}>{mission.title}</h2>
        </div>
        <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 20, fontWeight: 500, color: '#C9A84C' }}>{formatTime(elapsedSeconds)}</span>
      </div>

      <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#6B6560', marginBottom: 28 }}>
        Select an answer to see instantly whether you're right.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 32 }}>
        {questions.map((q, qi) => {
          const selected = selectedAnswers[qi]
          const revealed = revealedAnswers[qi]
          return (
            <motion.div key={qi} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: qi * 0.07 }}
              style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, fontWeight: 600, color: '#141210', lineHeight: 1.6, marginBottom: 18 }}>
                {qi + 1}. {q.question}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {q.options.map((opt, oi) => {
                  const isSelected = selected === oi
                  const isCorrect = oi === q.correctIndex
                  // Colour logic after reveal
                  let borderColor = '#E4E0D8', bgColor = '#F7F5F0', labelBg = '#E4E0D8', labelColor = '#6B6560'
                  if (!revealed && isSelected) { borderColor = '#C9A84C'; bgColor = '#FEFBF0'; labelBg = '#C9A84C'; labelColor = '#FFFFFF' }
                  if (revealed && isCorrect) { borderColor = '#4ADE80'; bgColor = '#F0FFF4'; labelBg = '#22C55E'; labelColor = '#FFFFFF' }
                  if (revealed && isSelected && !isCorrect) { borderColor = '#FCA5A5'; bgColor = '#FFF5F5'; labelBg = '#EF4444'; labelColor = '#FFFFFF' }

                  return (
                    <motion.button key={oi} onClick={() => onSelect(qi, oi)} disabled={revealed}
                      animate={revealed && isSelected && !isCorrect ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                      transition={{ duration: 0.35 }}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '13px 16px', borderRadius: 12, textAlign: 'left', border: `2px solid ${borderColor}`, backgroundColor: bgColor, cursor: revealed ? 'default' : 'pointer', transition: 'all 0.2s', width: '100%' }}
                    >
                      <span style={{ minWidth: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0, backgroundColor: labelBg, color: labelColor, transition: 'all 0.2s' }}>
                        {revealed && isCorrect ? '✓' : revealed && isSelected && !isCorrect ? '✗' : OPTION_LABELS[oi]}
                      </span>
                      <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#141210', lineHeight: 1.55, textAlign: 'left' }}>{opt}</span>
                    </motion.button>
                  )
                })}
              </div>
              {/* Per-question explanation after reveal */}
              <AnimatePresence>
                {revealed && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
                    style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, backgroundColor: '#F0EDE8', overflow: 'hidden' }}>
                    <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: '#6B6560', lineHeight: 1.6, margin: 0 }}>
                      <strong style={{ color: '#141210' }}>Why: </strong>{q.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {error && <div style={{ backgroundColor: '#FFF5F5', border: '1px solid #FCA5A5', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}><p style={{ color: '#DC2626', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>{error}</p></div>}

      <button onClick={onSubmit} disabled={!allRevealed || loading}
        style={{ width: '100%', padding: '16px 0', borderRadius: 14, backgroundColor: allRevealed && !loading ? '#141210' : '#E4E0D8', color: allRevealed && !loading ? '#FFFFFF' : '#A8A39D', fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, border: 'none', cursor: allRevealed && !loading ? 'pointer' : 'default', transition: 'all 0.2s' }}>
        {loading ? 'Saving…' : !allRevealed ? `Answer all ${questions.length} questions to continue` : 'See my results →'}
      </button>
    </motion.div>
  )
}

// ─── Floating XP Animation ────────────────────────────────────────────────────
function FloatingXP({ xp }: { xp: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 0, scale: 0.6 }}
      animate={{ opacity: [0, 1, 1, 0], y: -120, scale: [0.6, 1.3, 1.1, 0.9] }}
      transition={{ duration: 2.2, times: [0, 0.15, 0.65, 1], ease: 'easeOut' }}
      style={{ position: 'fixed', top: '42%', left: '50%', transform: 'translateX(-50%)', fontFamily: 'Playfair Display, serif', fontSize: 42, fontWeight: 700, color: '#C9A84C', textShadow: '0 4px 24px rgba(201,168,76,0.5)', pointerEvents: 'none', zIndex: 100, whiteSpace: 'nowrap' }}
    >
      +{xp} XP ✦
    </motion.div>
  )
}

// ─── Feedback Phase ────────────────────────────────────────────────────────────
function FeedbackPhase({ result, elapsedSeconds }: { result: NonNullable<ReturnType<typeof useSession>['result']>; elapsedSeconds: number }) {
  const router = useRouter()
  const [showXP, setShowXP] = useState(true)
  const { score, xpEarned, rankUp, newRank, questions, selectedAnswers, coachingNote, upgradeRequired } = result
  const correct = questions.filter((q, i) => selectedAnswers[i] === q.correctIndex).length

  useEffect(() => { const t = setTimeout(() => setShowXP(false), 2500); return () => clearTimeout(t) }, [])

  function handleComplete() {
    if (upgradeRequired) { router.push('/profile') }
    else if (rankUp && newRank) { router.push(`/session/complete?rank=${encodeURIComponent(newRank)}`) }
    else { router.push('/dashboard') }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
      style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}>

      {showXP && xpEarned > 0 && <FloatingXP xp={xpEarned} />}

      {/* Score */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}>
        <ScoreRing score={score} />
        <h2 style={{ marginTop: 20, fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, color: '#141210', textAlign: 'center' }}>{getResultHeading(score)}</h2>
        <p style={{ marginTop: 8, fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#A8A39D' }}>
          {correct}/{questions.length} correct · +{xpEarned} XP · {formatDuration(elapsedSeconds)}
        </p>
      </div>

      {/* AI Coaching Note */}
      {coachingNote && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ backgroundColor: '#141210', borderRadius: 16, padding: '20px 24px', marginBottom: 28, display: 'flex', gap: 14 }}>
          <span style={{ color: '#C9A84C', fontSize: 18, flexShrink: 0, marginTop: 2 }}>◈</span>
          <div>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#C9A84C', marginBottom: 8 }}>Coach Feedback</p>
            <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#F7F5F0', lineHeight: 1.7, margin: 0 }}>{coachingNote}</p>
          </div>
        </motion.div>
      )}

      {/* Upgrade prompt */}
      {upgradeRequired && (
        <div style={{ backgroundColor: '#FEFBF0', border: '2px solid #C9A84C', borderRadius: 16, padding: '20px 24px', marginBottom: 28 }}>
          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: 17, fontWeight: 700, color: '#141210', marginBottom: 8 }}>You've reached 300 hours ✦</p>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#6B6560', lineHeight: 1.6, marginBottom: 0 }}>
            You're now in the top 38% of practitioners. Upgrade to Pro to continue your journey to Top 1% — unlock Boss Battles, advanced analytics, and unlimited multi-skill tracking.
          </p>
        </div>
      )}

      {/* Review */}
      <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 600, color: '#141210', marginBottom: 20 }}>Review</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
        {questions.map((q, qi) => {
          const userChoice = selectedAnswers[qi]; const isCorrect = userChoice === q.correctIndex
          return (
            <div key={qi} style={{ backgroundColor: '#FFFFFF', borderRadius: 18, border: `1px solid ${isCorrect ? '#BBF7D0' : '#FECACA'}`, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', backgroundColor: isCorrect ? '#F0FFF4' : '#FFF5F5', borderBottom: `1px solid ${isCorrect ? '#BBF7D0' : '#FECACA'}`, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 16, lineHeight: 1, marginTop: 3 }}>{isCorrect ? '✓' : '✗'}</span>
                <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 600, color: '#141210', lineHeight: 1.5 }}>{q.question}</p>
              </div>
              <div style={{ padding: '14px 20px' }}>
                {q.options.map((opt, oi) => {
                  const isUserChoice = oi === userChoice; const isCorrectOpt = oi === q.correctIndex
                  let bg = 'transparent', borderColor = '#E4E0D8', labelBg = '#E4E0D8', labelColor = '#6B6560'
                  if (isCorrectOpt) { bg = '#F0FFF4'; borderColor = '#4ADE80'; labelBg = '#22C55E'; labelColor = '#FFFFFF' }
                  if (isUserChoice && !isCorrect) { bg = '#FFF5F5'; borderColor = '#FCA5A5'; labelBg = '#EF4444'; labelColor = '#FFFFFF' }
                  return (
                    <div key={oi} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', borderRadius: 10, border: `1px solid ${borderColor}`, backgroundColor: bg, marginBottom: 8 }}>
                      <span style={{ minWidth: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, backgroundColor: labelBg, color: labelColor, flexShrink: 0 }}>{OPTION_LABELS[oi]}</span>
                      <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#141210', lineHeight: 1.5 }}>{opt}</span>
                    </div>
                  )
                })}
                <div style={{ marginTop: 4, padding: '10px 12px', borderRadius: 10, backgroundColor: '#F0EDE8' }}>
                  <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: '#6B6560', lineHeight: 1.6, margin: 0 }}>
                    <strong style={{ color: '#141210' }}>Why: </strong>{q.explanation}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <button onClick={handleComplete} style={{ width: '100%', padding: '16px 0', borderRadius: 14, backgroundColor: upgradeRequired ? '#C9A84C' : '#141210', color: '#FFFFFF', fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer' }}>
        {upgradeRequired ? 'Upgrade to Pro →' : rankUp ? `You ranked up to ${newRank}! →` : 'Back to dashboard →'}
      </button>
    </motion.div>
  )
}

// ─── Loading Skeleton ──────────────────────────────────────────────────────────
function SessionSkeleton({ skillName, streak }: { skillName: string; streak: number }) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @keyframes sk-shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .sk-shimmer { background: linear-gradient(90deg,#E4E0D8 25%,#EDE9E0 50%,#E4E0D8 75%); background-size:800px 100%; animation:sk-shimmer 1.4s infinite; border-radius:10px; }
      `}</style>
      <SessionHeader skillName={skillName} streak={streak} />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}>
        <div className="sk-shimmer" style={{ height: 14, width: 120, marginBottom: 20 }} />
        <div className="sk-shimmer" style={{ height: 36, width: '75%', marginBottom: 12 }} />
        <div className="sk-shimmer" style={{ height: 20, width: '55%', marginBottom: 36 }} />
        {[1, 2, 3].map(i => (
          <div key={i} className="sk-shimmer" style={{ height: 22, width: `${90 - i * 8}%`, marginBottom: 16 }} />
        ))}
        <div style={{ backgroundColor: '#141210', borderRadius: 16, padding: '20px 24px', marginTop: 36, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span style={{ color: '#C9A84C', fontSize: 20, flexShrink: 0 }}>◈</span>
          <div style={{ flex: 1 }}>
            <div style={{ height: 10, width: 80, backgroundColor: 'rgba(201,168,76,0.3)', borderRadius: 6, marginBottom: 12 }} />
            <div style={{ height: 16, width: '90%', backgroundColor: 'rgba(247,245,240,0.1)', borderRadius: 6, marginBottom: 8 }} />
            <div style={{ height: 16, width: '70%', backgroundColor: 'rgba(247,245,240,0.1)', borderRadius: 6 }} />
          </div>
        </div>
        <div style={{ marginTop: 32, height: 52, backgroundColor: '#E4E0D8', borderRadius: 14 }} />
      </div>
    </div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────
export default function SessionClient({ mission, segments, streak = 0 }: { mission: Mission; segments: LearningSegment[]; streak?: number }) {
  const skillName = (mission.skills as { name: string } | null)?.name ?? ''
  const session = useSession(mission.id, segments, skillName)

  // Show skeleton while segments are still being generated (empty segments array)
  if (!segments || segments.length === 0) {
    return <SessionSkeleton skillName={skillName} streak={streak} />
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', fontFamily: 'DM Sans, sans-serif' }}>
      <SessionHeader skillName={skillName} streak={streak} />
      <LearningProgress current={session.segmentIndex} total={session.totalSegments} phase={session.phase} />

      <AnimatePresence mode="wait">
        {session.phase === 'learning' && session.currentSegment && (
          <LearningPhase key={`seg-${session.segmentIndex}`} mission={mission} segment={session.currentSegment}
            segmentIndex={session.segmentIndex} totalSegments={session.totalSegments} isLast={session.isLastSegment}
            onNext={session.advanceSegment} onBack={session.goBackSegment} loading={session.quizLoading} error={session.error} />
        )}
        {session.phase === 'output' && (
          <OutputPhase key="output"
            missionTitle={mission.title}
            outputRequirement={mission.output_requirement}
            onSubmit={session.submitOutput}
            onSkip={session.skipOutput}
            loading={session.outputLoading}
            error={session.outputError}
          />
        )}
        {session.phase === 'practice' && (
          <PracticePhase key="practice" mission={mission} questions={session.questions} selectedAnswers={session.selectedAnswers}
            revealedAnswers={session.revealedAnswers} onSelect={session.selectAnswer} elapsedSeconds={session.elapsedSeconds}
            allRevealed={session.allRevealed} loading={session.submitLoading} error={session.error} onSubmit={session.submitAnswers} />
        )}
        {session.phase === 'feedback' && session.result && (
          <FeedbackPhase key="feedback" result={session.result} elapsedSeconds={session.elapsedSeconds} />
        )}
      </AnimatePresence>
    </div>
  )
}
