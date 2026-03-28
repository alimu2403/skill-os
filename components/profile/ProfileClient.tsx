'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/shared/BottomNav'
import type { Profile, Skill, UserSkillProgress } from '@/types/database'

const TIME_OPTIONS = [
  { minutes: 15, label: '15 min', sublabel: 'Quick daily practice' },
  { minutes: 30, label: '30 min', sublabel: 'Steady progress' },
  { minutes: 60, label: '1 hour', sublabel: 'Serious commitment' },
  { minutes: 120, label: '2 hours', sublabel: 'Accelerated mastery' },
]

const GOAL_LABELS: Record<string, string> = {
  income: 'Increase my income',
  startup: 'Build a startup',
  career: 'Advance my career',
  mastery: 'Master the skill',
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.35 },
  }),
}

interface Props {
  email: string
  profile: Profile
  mySkills: Skill[]
  progressMap: Record<string, UserSkillProgress>
}

export default function ProfileClient({ email, profile, mySkills, progressMap }: Props) {
  const router = useRouter()
  const [dailyMinutes, setDailyMinutes] = useState(profile.onboarding_daily_minutes ?? 30)
  const [savingTime, setSavingTime] = useState(false)
  const [timeSaved, setTimeSaved] = useState(false)
  const [switchingSkill, setSwitchingSkill] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  async function handleTimeChange(minutes: number) {
    setDailyMinutes(minutes)
    setSavingTime(true)
    setTimeSaved(false)
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ onboarding_daily_minutes: minutes }),
      })
      setTimeSaved(true)
      setTimeout(() => setTimeSaved(false), 2000)
    } finally {
      setSavingTime(false)
    }
  }

  async function handleSwitchSkill(skillId: string) {
    if (switchingSkill) return
    setSwitchingSkill(skillId)
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active_skill_id: skillId }),
      })
      router.push('/dashboard')
    } finally {
      setSwitchingSkill(null)
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const activeSkill = mySkills.find(s => s.id === profile.active_skill_id) ?? null

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', paddingBottom: 100, fontFamily: 'DM Sans, sans-serif' }}>
      {/* Header */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 20,
        backgroundColor: 'rgba(247,245,240,0.92)',
        backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '1px solid #E4E0D8',
      }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, padding: '0 24px' }}>
          <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B6560', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Dashboard
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#C9A84C', fontSize: 16 }}>◈</span>
            <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, fontWeight: 600, color: '#141210' }}>Skill OS</span>
          </div>
          <div style={{ width: 80 }} />
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px 0' }}>

        {/* Account */}
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible"
          style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#A8A39D', marginBottom: 16 }}>
            Account
          </p>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: '20px 24px', border: '1px solid #E4E0D8' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 600, color: '#141210', marginBottom: 4 }}>{email}</p>
                {profile.onboarding_goal && (
                  <p style={{ fontSize: 13, color: '#6B6560' }}>Goal: {GOAL_LABELS[profile.onboarding_goal] ?? profile.onboarding_goal}</p>
                )}
              </div>
              <span style={{
                backgroundColor: profile.subscription_tier === 'pro' ? '#FEFBF0' : '#F7F5F0',
                border: `1px solid ${profile.subscription_tier === 'pro' ? '#C9A84C' : '#E4E0D8'}`,
                color: profile.subscription_tier === 'pro' ? '#C9A84C' : '#6B6560',
                fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
                textTransform: 'uppercase', padding: '4px 12px', borderRadius: 100,
              }}>
                {profile.subscription_tier === 'pro' ? '✦ Pro' : 'Free'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Daily Practice Time */}
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible"
          style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#A8A39D' }}>
              Daily Practice Time
            </p>
            {savingTime && <span style={{ fontSize: 11, color: '#A8A39D', fontWeight: 500 }}>Saving…</span>}
            {timeSaved && !savingTime && <span style={{ fontSize: 11, color: '#22C55E', fontWeight: 600 }}>✓ Saved</span>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {TIME_OPTIONS.map(opt => {
              const selected = dailyMinutes === opt.minutes
              return (
                <button
                  key={opt.minutes}
                  onClick={() => handleTimeChange(opt.minutes)}
                  disabled={savingTime}
                  style={{
                    padding: '16px 20px', borderRadius: 16, textAlign: 'left',
                    border: `2px solid ${selected ? '#C9A84C' : '#E4E0D8'}`,
                    backgroundColor: selected ? '#FEFBF0' : '#FFFFFF',
                    cursor: savingTime ? 'default' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <p style={{
                    fontFamily: 'Playfair Display, serif',
                    fontSize: 18, fontWeight: 700,
                    color: selected ? '#C9A84C' : '#141210',
                    marginBottom: 4,
                  }}>
                    {opt.label}
                  </p>
                  <p style={{ fontSize: 12, color: '#6B6560', fontWeight: 400 }}>{opt.sublabel}</p>
                </button>
              )
            })}
          </div>
          <p style={{ fontSize: 12, color: '#A8A39D', marginTop: 12, lineHeight: 1.5 }}>
            This controls how deeply each session teaches concepts — more time means more learning segments before the quiz.
          </p>
        </motion.div>

        {/* My Skills */}
        <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible"
          style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#A8A39D' }}>
              My Skills
            </p>
            <Link
              href="/skills"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                backgroundColor: '#141210', color: '#F7F5F0',
                fontSize: 12, fontWeight: 600, padding: '6px 14px',
                borderRadius: 100, textDecoration: 'none',
                letterSpacing: '0.02em',
              }}
            >
              + Begin new skill
            </Link>
          </div>

          {mySkills.length === 0 ? (
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: '24px', border: '1px solid #E4E0D8', textAlign: 'center' }}>
              <p style={{ color: '#A8A39D', fontSize: 14 }}>No skills started yet.</p>
              <Link href="/skills" style={{ color: '#C9A84C', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                Choose your first skill →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {mySkills.map(skill => {
                const progress = progressMap[skill.id]
                const hours = progress?.total_hours ?? 0
                const pct = Math.min((hours / 1000) * 100, 100)
                const isActive = skill.id === profile.active_skill_id
                const isSwitching = switchingSkill === skill.id
                return (
                  <div key={skill.id} style={{
                    backgroundColor: '#FFFFFF', borderRadius: 20, padding: '18px 22px',
                    border: `2px solid ${isActive ? '#C9A84C' : '#E4E0D8'}`,
                    transition: 'border-color 0.2s ease',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 18 }}>{skill.icon}</span>
                          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: 16, fontWeight: 600, color: '#141210' }}>
                            {skill.name}
                          </p>
                          {isActive && (
                            <span style={{
                              backgroundColor: '#C9A84C', color: '#FFFFFF',
                              fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
                              textTransform: 'uppercase', padding: '2px 8px', borderRadius: 100,
                            }}>
                              Active
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: 12, color: '#6B6560' }}>
                          {hours.toFixed(1)}h / 1000h · {progress?.total_sessions ?? 0} sessions
                        </p>
                      </div>
                      {!isActive && (
                        <button
                          onClick={() => handleSwitchSkill(skill.id)}
                          disabled={!!switchingSkill}
                          style={{
                            padding: '8px 16px', borderRadius: 100, flexShrink: 0,
                            backgroundColor: isSwitching ? '#E4E0D8' : '#F7F5F0',
                            border: '1px solid #D4CFC6',
                            color: isSwitching ? '#A8A39D' : '#141210',
                            fontSize: 12, fontWeight: 600,
                            cursor: switchingSkill ? 'default' : 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {isSwitching ? 'Switching…' : 'Switch to this'}
                        </button>
                      )}
                    </div>
                    {/* Progress bar */}
                    <div style={{ height: 5, backgroundColor: '#F0EDE8', borderRadius: 100, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: 'linear-gradient(90deg, #C9A84C 0%, #E8C96A 100%)',
                        borderRadius: 100, transition: 'width 0.6s ease',
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>

        {/* Begin New Skill CTA */}
        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible"
          style={{ marginBottom: 28 }}>
          <Link href="/skills" style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: '#141210', borderRadius: 20, padding: '24px 28px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              cursor: 'pointer',
            }}>
              <div>
                <p style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700, color: '#FFFFFF', marginBottom: 6 }}>
                  Begin a new skill journey
                </p>
                <p style={{ fontSize: 13, color: '#A8A39D', lineHeight: 1.5 }}>
                  Explore 100 professional skills — progress is saved independently for each.
                </p>
              </div>
              <span style={{ color: '#C9A84C', fontSize: 28, flexShrink: 0, marginLeft: 20 }}>→</span>
            </div>
          </Link>
        </motion.div>

        {/* Sign Out */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible">
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            style={{
              width: '100%', padding: '14px 0', borderRadius: 14,
              backgroundColor: 'transparent', border: '1px solid #E4E0D8',
              color: signingOut ? '#A8A39D' : '#6B6560',
              fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 500,
              cursor: signingOut ? 'default' : 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </motion.div>

      </div>

      <BottomNav />
    </div>
  )
}
