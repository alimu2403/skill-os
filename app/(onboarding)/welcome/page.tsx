'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { daysToTop10, daysToTop1 } from '@/lib/gamification'
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'

const GOALS = [
  { value: 'income', label: 'Increase my income', icon: '◎', desc: 'Get to $10K/mo and beyond' },
  { value: 'startup', label: 'Build a startup', icon: '◈', desc: 'Skills to launch and grow' },
  { value: 'career', label: 'Advance my career', icon: '◐', desc: 'Become irreplaceable at work' },
  { value: 'mastery', label: 'Pure mastery', icon: '◇', desc: 'Become genuinely world-class' },
] as const

const TIME_OPTIONS = [
  { value: 15, label: '15 min', sub: 'Light — still makes a difference' },
  { value: 30, label: '30 min', sub: 'Solid — top 20% trajectory' },
  { value: 60, label: '1 hour', sub: 'Serious — top 10% in ~1 year' },
  { value: 120, label: '2 hours', sub: 'Elite — fastest possible path' },
]

const EXPERIENCE_OPTIONS = [
  { value: 0, label: 'Complete beginner', sub: 'Starting from zero' },
  { value: 1, label: 'Some exposure', sub: 'Read about it, dabbled' },
  { value: 2, label: 'Working knowledge', sub: 'Used it in real situations' },
  { value: 3, label: 'Experienced', sub: 'Solid foundation, want to level up' },
]

type GoalValue = typeof GOALS[number]['value']

export default function WelcomePage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState<GoalValue | null>(null)
  const [dailyMinutes, setDailyMinutes] = useState<number | null>(null)
  const [experienceLevel, setExperienceLevel] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  // Instant selection state — visual feedback fires immediately on tap
  const [pendingGoal, setPendingGoal] = useState<GoalValue | null>(null)
  const [pendingTime, setPendingTime] = useState<number | null>(null)
  const [pendingExp, setPendingExp] = useState<number | null>(null)

  const totalSteps = 3
  // Fix #12: start at 33% so the bar is never empty — user has "arrived" at step 1
  const progressPercent = Math.max(((step) / totalSteps) * 100, 33)

  function handleGoalSelect(value: GoalValue) {
    setPendingGoal(value)   // instant visual feedback
    setGoal(value)
    setTimeout(() => setStep(1), 180)
  }

  function handleTimeSelect(value: number) {
    setPendingTime(value)
    setDailyMinutes(value)
    setTimeout(() => setStep(2), 180)
  }

  function handleExperienceSelect(value: number) {
    setPendingExp(value)
    setExperienceLevel(value)
    setTimeout(() => setStep(3), 180)
  }

  async function handleChooseSkill() {
    if (!goal || dailyMinutes === null || experienceLevel === null) return
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('profiles').update({
        onboarding_goal: goal,
        onboarding_daily_minutes: dailyMinutes,
        onboarding_experience_level: experienceLevel,
      }).eq('id', user.id)
    }
    setSaving(false)
    router.push('/skills')
  }

  const selectedGoal = GOALS.find(g => g.value === goal)
  const selectedTime = TIME_OPTIONS.find(t => t.value === dailyMinutes)
  const selectedExp = EXPERIENCE_OPTIONS.find(e => e.value === experienceLevel)

  const stepVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
    exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
  }

  // Shared card active style helper
  function goalCardStyle(value: GoalValue) {
    const active = pendingGoal === value
    return {
      backgroundColor: active ? 'rgba(201,168,76,0.08)' : '#FFFFFF',
      borderColor: active ? '#C9A84C' : '#E4E0D8',
      boxShadow: active ? '0 0 0 2px rgba(201,168,76,0.2)' : 'none',
      transform: active ? 'scale(0.97)' : 'scale(1)',
      transition: 'all 0.1s ease',
    }
  }

  function timeCardStyle(value: number) {
    const active = pendingTime === value
    return {
      backgroundColor: active ? 'rgba(201,168,76,0.08)' : '#FFFFFF',
      borderColor: active ? '#C9A84C' : '#E4E0D8',
      boxShadow: active ? '0 0 0 2px rgba(201,168,76,0.2)' : 'none',
      transform: active ? 'scale(0.98)' : 'scale(1)',
      transition: 'all 0.1s ease',
    }
  }

  function expCardStyle(value: number) {
    const active = pendingExp === value
    return {
      backgroundColor: active ? 'rgba(201,168,76,0.08)' : '#FFFFFF',
      borderColor: active ? '#C9A84C' : '#E4E0D8',
      boxShadow: active ? '0 0 0 2px rgba(201,168,76,0.2)' : 'none',
      transform: active ? 'scale(0.98)' : 'scale(1)',
      transition: 'all 0.1s ease',
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F7F5F0' }}>
      {/* Fix #3 + #12: progress bar starts at 33%, animates at 1400ms cubic-bezier */}
      <div className="w-full h-[3px]" style={{ backgroundColor: '#E4E0D8' }}>
        <motion.div
          className="h-full"
          style={{ backgroundColor: '#C9A84C' }}
          initial={{ width: '33%' }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[520px]">

          {/* Logo */}
          <div className="flex items-center justify-center mb-10">
            <span className="text-xl mr-2" style={{ color: '#C9A84C' }}>◈</span>
            <span className="text-lg font-semibold tracking-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
              Skill OS
            </span>
          </div>

          <AnimatePresence mode="wait">

            {/* Step 0: Goal */}
            {step === 0 && (
              <motion.div key="step-0" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="mb-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#A8A39D' }}>1 of 3</p>
                  <h1 className="text-3xl font-semibold leading-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
                    What&apos;s your primary goal?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: '#6B6560' }}>This shapes your learning path from day one.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {GOALS.map(g => (
                    <button
                      key={g.value}
                      onClick={() => handleGoalSelect(g.value)}
                      className="rounded-[16px] border p-5 text-left"
                      style={goalCardStyle(g.value)}
                    >
                      <span className="text-2xl block mb-3" style={{ color: '#C9A84C' }}>{g.icon}</span>
                      <p className="text-sm font-semibold mb-1" style={{ color: '#141210' }}>{g.label}</p>
                      <p className="text-xs" style={{ color: '#6B6560' }}>{g.desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 1: Daily time */}
            {step === 1 && (
              <motion.div key="step-1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                {/* Fix #14: back button */}
                <button
                  onClick={() => setStep(0)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A8A39D', fontSize: 13, fontFamily: 'DM Sans, sans-serif', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4, minHeight: 44, padding: '0 4px' }}
                >
                  ← Back
                </button>
                <div className="mb-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#A8A39D' }}>2 of 3</p>
                  <h1 className="text-3xl font-semibold leading-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
                    How much time per day?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: '#6B6560' }}>Even 15 minutes daily compounds into mastery.</p>
                </div>
                <div className="space-y-3">
                  {TIME_OPTIONS.map(t => (
                    <button
                      key={t.value}
                      onClick={() => handleTimeSelect(t.value)}
                      className="w-full rounded-[14px] border px-5 py-4 flex items-center justify-between"
                      style={timeCardStyle(t.value)}
                    >
                      <div className="text-left">
                        <p className="text-sm font-semibold" style={{ color: '#141210' }}>{t.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#6B6560' }}>{t.sub}</p>
                      </div>
                      <span className="text-base" style={{ color: '#C9A84C' }}>→</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Experience */}
            {step === 2 && (
              <motion.div key="step-2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <button
                  onClick={() => setStep(1)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A8A39D', fontSize: 13, fontFamily: 'DM Sans, sans-serif', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4, minHeight: 44, padding: '0 4px' }}
                >
                  ← Back
                </button>
                <div className="mb-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#A8A39D' }}>3 of 3</p>
                  <h1 className="text-3xl font-semibold leading-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
                    What&apos;s your experience level?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: '#6B6560' }}>We&apos;ll calibrate your starting point accordingly.</p>
                </div>
                <div className="space-y-3">
                  {EXPERIENCE_OPTIONS.map(e => (
                    <button
                      key={e.value}
                      onClick={() => handleExperienceSelect(e.value)}
                      className="w-full rounded-[14px] border px-5 py-4 flex items-center justify-between"
                      style={expCardStyle(e.value)}
                    >
                      <div className="text-left">
                        <p className="text-sm font-semibold" style={{ color: '#141210' }}>{e.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: '#6B6560' }}>{e.sub}</p>
                      </div>
                      <span className="text-base" style={{ color: '#C9A84C' }}>→</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Summary */}
            {step === 3 && dailyMinutes !== null && (
              <motion.div key="step-3" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <button
                  onClick={() => setStep(2)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A8A39D', fontSize: 13, fontFamily: 'DM Sans, sans-serif', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4, minHeight: 44, padding: '0 4px' }}
                >
                  ← Back
                </button>
                <div className="mb-8 text-center">
                  <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: '#C9A84C' }}>Your path is ready</p>
                  <h1 className="text-3xl font-semibold leading-tight" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
                    Here&apos;s what the data says
                  </h1>
                </div>

                <div className="rounded-[20px] border p-6 mb-4" style={{ backgroundColor: '#FFFFFF', borderColor: '#E4E0D8' }}>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide font-medium" style={{ color: '#A8A39D' }}>Goal</span>
                      <span className="text-sm font-medium flex items-center gap-1.5" style={{ color: '#141210' }}>
                        <span style={{ color: '#C9A84C' }}>{selectedGoal?.icon}</span>
                        {selectedGoal?.label}
                      </span>
                    </div>
                    <div className="h-px" style={{ backgroundColor: '#E4E0D8' }} />
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide font-medium" style={{ color: '#A8A39D' }}>Daily commitment</span>
                      <span className="text-sm font-medium" style={{ color: '#141210' }}>{selectedTime?.label}</span>
                    </div>
                    <div className="h-px" style={{ backgroundColor: '#E4E0D8' }} />
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide font-medium" style={{ color: '#A8A39D' }}>Starting point</span>
                      <span className="text-sm font-medium" style={{ color: '#141210' }}>{selectedExp?.label}</span>
                    </div>
                  </div>

                  <div className="rounded-[14px] p-4 grid grid-cols-2 gap-4" style={{ backgroundColor: '#F7F5F0' }}>
                    <div className="text-center">
                      <p className="text-2xl font-bold tabular-nums" style={{ fontFamily: 'Playfair Display, serif', color: '#C9A84C' }}>
                        {daysToTop10(dailyMinutes)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#6B6560' }}>days to Top 10%</p>
                    </div>
                    <div className="text-center" style={{ borderLeft: '1px solid #E4E0D8' }}>
                      <p className="text-2xl font-bold tabular-nums" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
                        {daysToTop1(dailyMinutes)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#6B6560' }}>days to Top 1%</p>
                    </div>
                  </div>
                  <p style={{
                    fontFamily: 'DM Sans, sans-serif', fontSize: 10, color: '#A8A39D',
                    lineHeight: 1.5, marginTop: 12, textAlign: 'center',
                  }}>
                    {EXPERTISE_DISCLAIMER_SHORT}
                  </p>
                </div>

                <button
                  onClick={handleChooseSkill}
                  disabled={saving}
                  className="w-full py-4 px-8 rounded-[14px] font-semibold text-sm transition-all disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C)',
                    color: '#141210',
                    boxShadow: '0 2px 20px rgba(201,168,76,0.35)',
                  }}
                >
                  {saving ? 'Saving…' : 'Choose your skill →'}
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
