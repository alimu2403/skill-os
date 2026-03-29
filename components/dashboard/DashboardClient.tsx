'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import type { Profile, Skill, UserSkillProgress, Mission, Pillar } from '@/types/database'
import type { Rank } from '@/lib/gamification'
import BottomNav from '@/components/shared/BottomNav'
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'

interface WeekDay {
  day: string
  hours: number
}

interface DashboardClientProps {
  profile: Profile
  skill: Skill | null
  progress: UserSkillProgress | null
  rank: Rank
  phase: string
  percentile: number
  hoursToNext: number
  rankProgress: number
  weekData: WeekDay[]
  featuredMission: Mission | null
  upcomingMissions: Mission[]
  bossBattle: Mission | null
  pillars: Pillar[]
  dailyMinutes: number
}

// Animated count-up hook
function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (target === 0) return
    const steps = 60
    const increment = target / steps
    let current = 0
    const interval = setInterval(() => {
      current += increment
      if (current >= target) {
        setValue(target)
        clearInterval(interval)
      } else {
        setValue(Math.round(current * 10) / 10)
      }
    }, duration / steps)
    return () => clearInterval(interval)
  }, [target, duration])
  return value
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
}

const MISSION_TYPE_COLORS: Record<string, string> = {
  Analysis:    '#5C7A6B',
  Build:       '#C9A84C',
  Create:      '#8B7355',
  Pitch:       '#6B6560',
  Audit:       '#9B2335',
  Deconstruct: '#A8A39D',
}

export default function DashboardClient({
  profile,
  skill,
  progress,
  rank,
  phase,
  percentile,
  hoursToNext,
  rankProgress,
  weekData,
  featuredMission,
  upcomingMissions,
  bossBattle,
  pillars,
  dailyMinutes,
}: DashboardClientProps) {
  const hours = progress?.total_hours ?? 0
  const streak = progress?.streak_days ?? 0
  const animatedHours = useCountUp(hours)

  const maxBarHours = Math.max(...weekData.map(d => d.hours), 0.1)
  const avgHours = weekData.reduce((s, d) => s + d.hours, 0) / 7

  const pillarScores = progress?.pillar_scores ?? {}

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', paddingBottom: '80px', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @media (max-width: 640px) {
          .sk-stats-grid { grid-template-columns: 1fr !important; }
          .sk-two-col { grid-template-columns: 1fr !important; }
          .sk-mission-row { flex-direction: column !important; align-items: flex-start !important; }
          .sk-mission-btn { width: 100% !important; text-align: center !important; justify-content: center !important; }
          .sk-queue-item { font-size: 12px !important; }
          .sk-pad { padding: 16px 16px 0 !important; }
          .sk-hero-title { font-size: 18px !important; }
          .sk-hero-pad { padding: 20px 20px !important; }
        }
      `}</style>

      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px 24px 0' }}>

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '28px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#C9A84C', fontSize: '20px', lineHeight: 1 }}>◈</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: '18px',
              color: '#141210',
              letterSpacing: '-0.02em',
            }}>
              Skill OS
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {skill && (
              <Link
                href="/skills"
                style={{
                  backgroundColor: '#141210',
                  color: '#F7F5F0',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: '5px 12px',
                  borderRadius: '100px',
                  letterSpacing: '0.02em',
                  textDecoration: 'none',
                }}
              >
                {skill.name} ↓
              </Link>
            )}
            {streak > 0 && (
              <span style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: '#FFF8E6',
                border: '1px solid #F5DFA0',
                borderRadius: '100px',
                padding: '5px 12px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#141210',
              }}>
                {streak}<span style={{ fontSize: '14px' }}>🔥</span>
              </span>
            )}
          </div>
        </motion.header>

        {/* HeroStats Row */}
        <div className="sk-stats-grid" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '16px',
          marginBottom: '20px',
        }}>
          {/* Col 1 — Total Hours */}
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4E0D8',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <p style={{ fontSize: '12px', color: '#6B6560', fontWeight: 500, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Total Hours
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '12px' }}>
              <span style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '40px',
                fontWeight: 700,
                color: '#141210',
                lineHeight: 1,
              }}>
                {animatedHours % 1 === 0 ? animatedHours.toFixed(0) : animatedHours.toFixed(1)}
              </span>
              <span style={{ color: '#6B6560', fontSize: '16px', fontWeight: 400 }}>/1000</span>
            </div>
            {/* Gold gradient progress bar */}
            <div style={{
              height: '6px',
              backgroundColor: '#E4E0D8',
              borderRadius: '100px',
              overflow: 'hidden',
              marginBottom: '8px',
            }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((hours / 1000) * 100, 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #C9A84C 0%, #E8C96A 100%)',
                  borderRadius: '100px',
                }}
              />
            </div>
            <p style={{ fontSize: '12px', color: '#C9A84C', fontWeight: 600 }}>{phase}</p>
          </motion.div>

          {/* Col 2 — Current Rank */}
          <motion.div
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4E0D8',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <p style={{ fontSize: '12px', color: '#6B6560', fontWeight: 500, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Current Rank
            </p>
            <p style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '28px',
              fontWeight: 700,
              color: '#141210',
              lineHeight: 1.1,
              marginBottom: '6px',
            }}>
              {rank.name}
            </p>
            <p style={{ fontSize: '14px', color: '#C9A84C', fontWeight: 600, marginBottom: '12px' }}>
              Top {percentile}%
            </p>
            <span style={{
              display: 'inline-block',
              backgroundColor: '#F7F5F0',
              border: '1px solid #E4E0D8',
              borderRadius: '100px',
              padding: '4px 10px',
              fontSize: '11px',
              color: '#6B6560',
              fontWeight: 500,
            }}>
              Next rank in {hoursToNext.toFixed(1)}h
            </span>
            <p style={{ fontSize: '10px', color: '#A8A39D', lineHeight: 1.4, marginTop: '8px' }}>
              {EXPERTISE_DISCLAIMER_SHORT}
            </p>
          </motion.div>

          {/* Col 3 — This Week */}
          <motion.div
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4E0D8',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <p style={{ fontSize: '12px', color: '#6B6560', fontWeight: 500, marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              This Week
            </p>
            {/* 7 micro-bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '48px', marginBottom: '10px' }}>
              {weekData.map((d, i) => {
                const barH = d.hours > 0 ? Math.max(4, Math.round((d.hours / maxBarHours) * 40)) : 4
                const isToday = i === 6
                return (
                  <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '4px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barH}px` }}
                      transition={{ duration: 0.5, delay: 0.4 + i * 0.05, ease: 'easeOut' }}
                      style={{
                        width: '100%',
                        background: d.hours > 0
                          ? 'linear-gradient(180deg, #E8C96A 0%, #C9A84C 100%)'
                          : '#E4E0D8',
                        borderRadius: '3px 3px 2px 2px',
                        minHeight: '4px',
                        boxShadow: isToday && d.hours > 0 ? '0 0 6px rgba(201,168,76,0.4)' : 'none',
                      }}
                    />
                    <span style={{ fontSize: '9px', color: isToday ? '#C9A84C' : '#6B6560', fontWeight: isToday ? 600 : 400 }}>
                      {d.day}
                    </span>
                  </div>
                )
              })}
            </div>
            <p style={{ fontSize: '12px', color: '#6B6560', fontWeight: 500 }}>
              Avg <span style={{ color: '#141210', fontWeight: 600 }}>{avgHours.toFixed(1)}h</span>/day
            </p>
          </motion.div>
        </div>

        {/* Featured Mission Card */}
        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          style={{
            backgroundColor: '#141210',
            borderRadius: '20px',
            padding: '28px 32px',
            marginBottom: '20px',
          }}
        >
          {featuredMission ? (
            <>
              <div style={{ marginBottom: '14px' }}>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#A8A39D',
                }}>
                  {featuredMission.type}
                </span>
              </div>
              <h2 style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '22px',
                fontWeight: 700,
                color: '#FFFFFF',
                marginBottom: '8px',
                lineHeight: 1.3,
              }}>
                {featuredMission.title}
              </h2>
              <p style={{
                fontSize: '14px',
                color: '#A8A39D',
                lineHeight: 1.6,
                marginBottom: '20px',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}>
                {featuredMission.description}
              </p>
              <div className="sk-mission-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{
                    backgroundColor: MISSION_TYPE_COLORS[featuredMission.type] ?? '#6B6560',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 9px',
                    borderRadius: '100px',
                  }}>
                    {featuredMission.type}
                  </span>
                  <span style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: '#E4E0D8',
                    fontSize: '11px',
                    fontWeight: 500,
                    padding: '3px 9px',
                    borderRadius: '100px',
                  }}>
                    {featuredMission.estimated_minutes} min
                  </span>
                  <span style={{
                    backgroundColor: 'rgba(201,168,76,0.2)',
                    color: '#C9A84C',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 9px',
                    borderRadius: '100px',
                  }}>
                    +{featuredMission.xp_reward} XP
                  </span>
                </div>
                <Link
                  href={`/session/${featuredMission.id}`}
                  style={{
                    backgroundColor: '#C9A84C',
                    color: '#141210',
                    fontWeight: 700,
                    fontSize: '14px',
                    padding: '10px 20px',
                    borderRadius: '100px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'background-color 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Start mission →
                </Link>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ color: '#A8A39D', fontSize: '15px' }}>No missions available yet.</p>
              <p style={{ color: '#6B6560', fontSize: '13px', marginTop: '6px' }}>Keep training to unlock your first mission.</p>
            </div>
          )}
        </motion.div>

        {/* 2-col Row: Pillars + Mission Queue */}
        <div className="sk-two-col" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px',
          marginBottom: '20px',
        }}>
          {/* Left — Skill Pillars */}
          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4E0D8',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <h3 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '17px',
              fontWeight: 700,
              color: '#141210',
              marginBottom: '18px',
            }}>
              Skill Pillars
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {pillars.length > 0 ? pillars.map((pillar, i) => {
                const score = pillarScores[pillar.id] ?? 0
                return (
                  <div key={pillar.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                      <span style={{ fontSize: '13px', color: '#141210', fontWeight: 500 }}>{pillar.name}</span>
                      <span style={{ fontSize: '11px', color: '#6B6560', fontWeight: 400 }}>{score}%</span>
                    </div>
                    <div style={{
                      height: '5px',
                      backgroundColor: '#E4E0D8',
                      borderRadius: '100px',
                      overflow: 'hidden',
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.7, delay: 0.5 + i * 0.08, ease: 'easeOut' }}
                        style={{
                          height: '100%',
                          background: 'linear-gradient(90deg, #C9A84C 0%, #E8C96A 100%)',
                          borderRadius: '100px',
                        }}
                      />
                    </div>
                  </div>
                )
              }) : (
                <p style={{ fontSize: '13px', color: '#6B6560' }}>No pillars defined for this skill.</p>
              )}
            </div>
          </motion.div>

          {/* Right — Mission Queue */}
          <motion.div
            custom={5}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E4E0D8',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <h3 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '17px',
              fontWeight: 700,
              color: '#141210',
              marginBottom: '18px',
            }}>
              Up Next
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {upcomingMissions.length > 0 ? upcomingMissions.map(mission => (
                <MissionQueueItem key={mission.id} mission={mission} />
              )) : (
                <p style={{ fontSize: '13px', color: '#6B6560' }}>No upcoming missions queued.</p>
              )}
            </div>

            {/* Boss Battle Card */}
            {bossBattle && (
              <div style={{
                backgroundColor: 'rgba(201,168,76,0.06)',
                border: '1px solid rgba(201,168,76,0.35)',
                borderRadius: '16px',
                padding: '16px',
                marginTop: '14px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px', color: '#C9A84C' }}>⚡</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#C9A84C', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Boss Battle
                  </span>
                </div>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#141210', marginBottom: '4px', lineHeight: 1.3 }}>
                  {bossBattle.title}
                </p>
                <p style={{ fontSize: '12px', color: '#6B6560' }}>
                  Unlocks in <span style={{ color: '#C9A84C', fontWeight: 600 }}>
                    {Math.max(0, bossBattle.min_hours_required - (progress?.total_hours ?? 0)).toFixed(1)}h
                  </span> more
                </p>
              </div>
            )}
          </motion.div>
        </div>

      </div>

      {/* Bottom Nav */}
      <BottomNav featuredMissionId={featuredMission?.id ?? null} />
    </div>
  )
}

// Mission Queue Item sub-component
function MissionQueueItem({ mission }: { mission: Mission }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: hovered ? '#F7F5F0' : 'transparent',
        border: '1px solid',
        borderColor: hovered ? '#D4CFC6' : '#E4E0D8',
        borderRadius: '12px',
        padding: '12px 14px',
        cursor: 'default',
        transition: 'all 0.15s ease',
        boxShadow: hovered ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      <p style={{ fontSize: '13px', fontWeight: 600, color: '#141210', marginBottom: '6px', lineHeight: 1.3 }}>
        {mission.title}
      </p>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{
          backgroundColor: MISSION_TYPE_COLORS[mission.type] ?? '#6B6560',
          color: '#FFFFFF',
          fontSize: '10px',
          fontWeight: 600,
          padding: '2px 7px',
          borderRadius: '100px',
        }}>
          {mission.type}
        </span>
        <span style={{
          backgroundColor: '#F7F5F0',
          color: '#6B6560',
          fontSize: '10px',
          fontWeight: 500,
          padding: '2px 7px',
          borderRadius: '100px',
          border: '1px solid #E4E0D8',
        }}>
          {mission.difficulty}
        </span>
      </div>
    </div>
  )
}

