import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AnalyticsClient from '@/components/charts/AnalyticsClient'

function aggregateByWeek(sessions: Array<{ completed_at: string | null; duration_seconds: number | null }>) {
  const weeks: Record<string, number> = {}
  sessions.forEach(s => {
    if (!s.completed_at) return
    const date = new Date(s.completed_at)
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const key = weekStart.toISOString().split('T')[0]
    weeks[key] = (weeks[key] ?? 0) + (s.duration_seconds ?? 0) / 3600
  })
  return Object.entries(weeks)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([week, hours]) => ({
      week: new Date(week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      hours: Math.round(hours * 10) / 10,
    }))
}

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('active_skill_id').eq('id', user.id).single()
  if (!profile?.active_skill_id) redirect('/skills')

  const eightWeeksAgo = new Date()
  eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 55)

  const { data: sessions } = await supabase
    .from('sessions')
    .select('completed_at, duration_seconds, score')
    .eq('user_id', user.id)
    .eq('skill_id', profile.active_skill_id)
    .not('completed_at', 'is', null)
    .gte('completed_at', eightWeeksAgo.toISOString())
    .order('completed_at', { ascending: true })

  const { data: progress } = await supabase
    .from('user_skill_progress')
    .select('dimension_scores, total_hours, total_sessions')
    .eq('user_id', user.id)
    .eq('skill_id', profile.active_skill_id)
    .single()

  const weeklyData = aggregateByWeek(sessions ?? [])
  const scoreTrend = (sessions ?? [])
    .filter(s => s.score !== null)
    .slice(-20)
    .map((s, i) => ({ session: i + 1, score: s.score! }))

  return (
    <AnalyticsClient
      weeklyData={weeklyData}
      scoreTrend={scoreTrend}
      dimensionScores={(progress?.dimension_scores as Record<string, number>) ?? {}}
      totalHours={progress?.total_hours ?? 0}
      totalSessions={progress?.total_sessions ?? 0}
    />
  )
}
