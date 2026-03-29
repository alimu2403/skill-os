'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area,
} from 'recharts'
import BottomNav from '@/components/shared/BottomNav'

const DIMENSIONS = [
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'speed', label: 'Speed' },
  { key: 'decision_quality', label: 'Decision Quality' },
  { key: 'output_clarity', label: 'Output Clarity' },
  { key: 'depth', label: 'Depth' },
  { key: 'consistency', label: 'Consistency' },
]

interface Props {
  weeklyData: { week: string; hours: number }[]
  scoreTrend: { session: number; score: number }[]
  dimensionScores: Record<string, number>
  totalHours: number
  totalSessions: number
  skillId?: string
}

function LeaderboardPanel({ skillId }: { skillId: string }) {
  const [data, setData] = useState<{
    entries: Array<{ rank: number; totalHours: number; streakDays: number; isYou: boolean }>
    myRank: number | null
    total: number
  } | null>(null)

  useEffect(() => {
    fetch(`/api/leaderboard?skillId=${skillId}`)
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
  }, [skillId])

  if (!data || data.entries.length < 2) return null

  const displayEntries = data.entries.slice(0, 5)

  return (
    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Cohort</div>
      <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>
        Where you stand · {data.total} learners
      </div>
      {displayEntries.map(e => (
        <div key={e.rank} style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
          borderBottom: '1px solid #F0EDE8',
          backgroundColor: e.isYou ? 'rgba(201,168,76,0.06)' : 'transparent',
          borderRadius: e.isYou ? 8 : 0, paddingLeft: e.isYou ? 8 : 0,
        }}>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, fontWeight: 700, color: e.rank <= 3 ? '#C9A84C' : '#A8A39D', minWidth: 24 }}>
            #{e.rank}
          </span>
          <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#141210', flex: 1, fontWeight: e.isYou ? 600 : 400 }}>
            {e.isYou ? 'You' : `Learner ${e.rank}`}
          </span>
          <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 12, color: '#6B6560' }}>
            {e.totalHours}h
          </span>
        </div>
      ))}
      {data.myRank && data.myRank > 5 && (
        <div style={{ paddingTop: 12, fontSize: 12, color: '#A8A39D', fontFamily: 'DM Sans, sans-serif' }}>
          Your position: #{data.myRank} of {data.total}
        </div>
      )}
    </div>
  )
}

function DimensionRing({ score }: { score: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  const offset = c - (score / 100) * c
  const color = score >= 70 ? '#2D6A4F' : score >= 40 ? '#C9A84C' : '#9B2335'
  return (
    <svg width="64" height="64" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r={r} fill="none" stroke="#E4E0D8" strokeWidth="6" />
      <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={c} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 32 32)"
        style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x="32" y="32" textAnchor="middle" dy="0.35em"
        style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 600, fill: '#141210' }}>
        {score}
      </text>
    </svg>
  )
}

export default function AnalyticsClient({ weeklyData, scoreTrend, dimensionScores, totalHours, totalSessions, skillId }: Props) {
  const router = useRouter()

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', paddingBottom: 80 }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 24px 0' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 10, background: 'none', border: 'none', cursor: 'pointer',
              color: '#6B6560', fontSize: 20, marginLeft: -10, flexShrink: 0,
            }}
            aria-label="Back to dashboard"
          >
            ←
          </button>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 26, fontWeight: 600, color: '#141210', margin: 0 }}>
            Performance Analytics
          </h1>
        </div>

        {/* Summary stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total Hours', value: totalHours.toFixed(1) },
            { label: 'Total Sessions', value: totalSessions.toString() },
          ].map(({ label, value }) => (
            <div key={label} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '20px 24px' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, fontWeight: 600, color: '#141210' }}>{value}</div>
              <div style={{ fontSize: 11, color: '#A8A39D', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Hours/Week chart */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Hours Practiced</div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>Weekly Practice</div>
          {weeklyData.length === 0 ? (
            <p style={{ color: '#A8A39D', fontSize: 14, textAlign: 'center', padding: '32px 0' }}>Complete sessions to see your weekly data.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} barCategoryGap="40%">
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E0D8" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: '#A8A39D', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#A8A39D', fontSize: 11 }} axisLine={false} tickLine={false} unit="h" />
                <Tooltip contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E4E0D8', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="hours" fill="#C9A84C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Score trend chart */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Score History</div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>Score Trend</div>
          {scoreTrend.length <= 1 ? (
            <p style={{ color: '#A8A39D', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>
              Complete 2+ sessions to see your score trend.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={scoreTrend}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E0D8" vertical={false} />
                <XAxis dataKey="session" tick={{ fill: '#A8A39D', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#A8A39D', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E4E0D8', borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="score" stroke="#C9A84C" strokeWidth={2}
                  fill="url(#scoreGrad)" dot={{ fill: '#C9A84C', strokeWidth: 0, r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* 6 Dimension rings */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '24px', marginBottom: 20 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 4 }}>Breakdown</div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#141210', marginBottom: 20 }}>Skill Dimensions</div>
          {Object.values(dimensionScores).every(v => v === 0) ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: 28, color: '#E4E0D8', marginBottom: 12 }}>◇</div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#141210', marginBottom: 4 }}>
                Dimension analysis unlocks after 5 sessions
              </p>
              <p style={{ fontSize: 13, color: '#A8A39D' }}>
                Complete more missions to see your accuracy, depth, and consistency scores.
              </p>
            </div>
          ) : (
            <>
              <style>{`@media (max-width: 640px) { .sk-rings-grid { grid-template-columns: repeat(2,1fr) !important; } }`}</style>
              <div className="sk-rings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
                {DIMENSIONS.map(dim => {
                  const score = dimensionScores[dim.key] ?? 0
                  const status = score >= 70 ? 'Strong' : score >= 40 ? 'Developing' : 'Focus area'
                  const statusColor = score >= 70 ? '#2D6A4F' : score >= 40 ? '#C9A84C' : '#9B2335'
                  return (
                    <div key={dim.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                      <DimensionRing score={score} />
                      <div style={{ fontSize: 12, fontWeight: 500, color: '#141210', textAlign: 'center' }}>{dim.label}</div>
                      <div style={{ fontSize: 11, color: statusColor }}>{status}</div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {skillId && <LeaderboardPanel skillId={skillId} />}

      </div>

      <BottomNav />
    </div>
  )
}
