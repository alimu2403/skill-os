import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getRank, getPhase, getPercentile, hoursToNextRank, getProgressInRank } from '@/lib/gamification'
import DashboardClient from '@/components/dashboard/DashboardClient'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile?.active_skill_id) redirect('/skills')

  const { data: skill } = await supabase.from('skills').select('*').eq('id', profile.active_skill_id).single()

  let progress = await supabase
    .from('user_skill_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('skill_id', profile.active_skill_id)
    .single()

  // If no progress record exists, create one
  if (!progress.data) {
    await supabase.from('user_skill_progress').insert({
      user_id: user.id,
      skill_id: profile.active_skill_id,
      total_hours: 0,
      total_sessions: 0,
      streak_days: 0,
      last_session_date: null,
      pillar_scores: {},
      dimension_scores: {
        accuracy: 0,
        speed: 0,
        decision_quality: 0,
        output_clarity: 0,
        depth: 0,
        consistency: 0,
      },
    })
    progress = await supabase
      .from('user_skill_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('skill_id', profile.active_skill_id)
      .single()
  }

  const prog = progress.data

  // This week's sessions (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  const { data: weekSessions } = await supabase
    .from('sessions')
    .select('completed_at, duration_seconds, score')
    .eq('user_id', user.id)
    .eq('skill_id', profile.active_skill_id)
    .gte('completed_at', sevenDaysAgo.toISOString())
    .not('completed_at', 'is', null)

  // Next missions
  const { data: missions } = await supabase
    .from('missions')
    .select('*')
    .eq('skill_id', profile.active_skill_id)
    .order('sort_order', { ascending: true })
    .limit(5)

  // Pillars with scores
  const { data: pillars } = await supabase
    .from('pillars')
    .select('*')
    .eq('skill_id', profile.active_skill_id)
    .order('sort_order')

  const hours = prog?.total_hours ?? 0
  const rank = getRank(hours)
  const phase = getPhase(hours)
  const percentile = getPercentile(hours)
  const hoursToNext = hoursToNextRank(hours)
  const rankProgress = getProgressInRank(hours)

  // Build week chart data (Mon-Sun)
  const today = new Date()
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() - (6 - i))
    const dayLabel = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d.getDay() === 0 ? 6 : d.getDay() - 1]
    const dateStr = d.toISOString().split('T')[0]
    const daySessions = weekSessions?.filter(s => s.completed_at?.startsWith(dateStr)) ?? []
    const dayHours = daySessions.reduce((sum, s) => sum + (s.duration_seconds ?? 0) / 3600, 0)
    return { day: dayLabel, hours: Math.round(dayHours * 10) / 10 }
  })

  const [featuredMission, ...queueMissions] = missions ?? []
  const bossBattle = queueMissions.find(m => m.is_boss_battle) ?? null
  const upcomingMissions = queueMissions.filter(m => !m.is_boss_battle).slice(0, 2)

  return (
    <DashboardClient
      profile={profile}
      skill={skill}
      progress={prog}
      rank={rank}
      phase={phase}
      percentile={percentile}
      hoursToNext={hoursToNext}
      rankProgress={rankProgress}
      weekData={weekData}
      featuredMission={featuredMission ?? null}
      upcomingMissions={upcomingMissions}
      bossBattle={bossBattle}
      pillars={pillars ?? []}
      dailyMinutes={profile.onboarding_daily_minutes ?? 30}
    />
  )
}
