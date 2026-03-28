import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { getRank, calculateStreak } from '@/lib/gamification'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { missionId, skillName, missionTitle: bodyTitle, outputRequirement: bodyReq, userOutput, durationSeconds } = body

  if (!missionId || !skillName || !userOutput) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Rate limit: check today's completed sessions for free tier users
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single()

  if (profile?.subscription_tier === 'free') {
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const { count } = await supabase
      .from('sessions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .not('completed_at', 'is', null)
      .gte('completed_at', todayStart.toISOString())

    if ((count ?? 0) >= 3) {
      return NextResponse.json(
        { error: 'Session limit reached', upgradeRequired: true },
        { status: 429 }
      )
    }
  }

  // Fetch mission data including skill_id, xp_reward, title, output_requirement
  const { data: mission } = await supabase
    .from('missions')
    .select('skill_id, xp_reward, title, output_requirement')
    .eq('id', missionId)
    .single()

  const missionTitle = bodyTitle ?? mission?.title ?? 'Mission'
  const outputRequirement = bodyReq ?? mission?.output_requirement ?? ''

  const skillId = mission?.skill_id

  // Get previous progress before update to detect rank-up
  const { data: prevProgress } = await supabase
    .from('user_skill_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('skill_id', skillId)
    .single()

  const prevRank = getRank(prevProgress?.total_hours ?? 0)

  // Build system prompt
  const systemPrompt = `You are an elite coach for ${skillName}. Deliver precise, direct feedback in exactly 3 labeled sections:

SIGNAL: What's genuinely strong (1-2 sentences, specific — no generic praise)
GAP: The single most critical weakness (be direct, no softening)
NEXT REP: One concrete, actionable improvement completable in the next 30-minute session

End your response with: SCORE: XX/100

Scoring rubric:
- 90–100: Exceptional. Would pass review at a top-tier firm.
- 75–89: Strong. Clear thinking, minor gaps.
- 60–74: Solid foundation. Significant room for depth.
- 45–59: Surface-level. Missing key components.
- Below 45: Needs significant rework. Be direct about why.`

  const userMessage = `Mission: "${missionTitle}"\nRequired output: ${outputRequirement}\n\nSubmission:\n${userOutput}`

  // Call Anthropic
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  const scoreMatch = text.match(/SCORE:\s*(\d+)\/100/)
  const score = scoreMatch ? parseInt(scoreMatch[1]) : 70
  const feedback = text.replace(/SCORE:\s*\d+\/100/, '').trim()

  const signalMatch = text.match(/SIGNAL:\s*([\s\S]*?)(?=GAP:|$)/i)
  const gapMatch = text.match(/GAP:\s*([\s\S]*?)(?=NEXT REP:|$)/i)
  const nextRepMatch = text.match(/NEXT REP:\s*([\s\S]*?)(?=SCORE:|$)/i)

  const xpEarned = Math.round((mission?.xp_reward ?? 50) * score / 100)

  // Insert completed session
  const { data: sessionRecord } = await supabase
    .from('sessions')
    .insert({
      user_id: user.id,
      mission_id: missionId,
      skill_id: skillId,
      duration_seconds: durationSeconds ?? 0,
      score,
      xp_earned: xpEarned,
      completed_at: new Date().toISOString(),
    })
    .select()
    .single()

  const sessionId = sessionRecord?.id

  // Upsert user_skill_progress
  const today = new Date().toISOString().split('T')[0]
  const hoursToAdd = (durationSeconds ?? 0) / 3600
  const newTotalHours = (prevProgress?.total_hours ?? 0) + hoursToAdd
  const newTotalSessions = (prevProgress?.total_sessions ?? 0) + 1

  const lastSessionDate = prevProgress?.last_session_date
    ? new Date(prevProgress.last_session_date)
    : null
  const currentStreak = prevProgress?.streak_days ?? 0
  const newStreak = calculateStreak(lastSessionDate, currentStreak)

  await supabase
    .from('user_skill_progress')
    .upsert({
      user_id: user.id,
      skill_id: skillId,
      total_hours: newTotalHours,
      total_sessions: newTotalSessions,
      last_session_date: today,
      streak_days: newStreak,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,skill_id' })

  // Detect rank-up
  const newRank = getRank(newTotalHours)
  const rankUp = newRank.name !== prevRank.name

  return NextResponse.json({
    score,
    feedback,
    signal: signalMatch?.[1]?.trim() ?? '',
    gap: gapMatch?.[1]?.trim() ?? '',
    nextRep: nextRepMatch?.[1]?.trim() ?? '',
    xpEarned,
    rankUp,
    newRank: rankUp ? newRank.name : undefined,
    sessionId,
  })
}
