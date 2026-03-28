import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'
import { getRank, calculateStreak, canAdvanceRank } from '@/lib/gamification'
import { applyPillarResult, updateDimensionScores } from '@/lib/pillarScoring'
import { sm2, scoreToQuality } from '@/lib/spacedRepetition'

const FREE_HOURS_CAP = 300

interface WrongAnswer {
  question: string
  userAnswer: string
  correctAnswer: string
}

async function generateCoachingNote(
  wrongAnswers: WrongAnswer[],
  skillName: string,
  score: number
): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) return ''
  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    if (score === 100) {
      const msg = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `The student scored 100% on a ${skillName} knowledge check. Write exactly 2 sentences: (1) Name the next-level challenge they are now ready for. (2) Identify the one blind spot that perfect-quiz performers typically still have. Be specific to ${skillName}. No praise. Start with the challenge.`,
        }],
      })
      return msg.content[0].type === 'text' ? msg.content[0].text.trim() : ''
    }

    if (wrongAnswers.length === 0) return ''

    const items = wrongAnswers.slice(0, 3).map((w, i) =>
      `${i + 1}. Q: "${w.question.slice(0, 120)}" | Chose: "${w.userAnswer.slice(0, 80)}" | Correct: "${w.correctAnswer.slice(0, 80)}"`
    ).join('\n')

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `Expert coach in ${skillName}. Student got these wrong:\n${items}\n\nWrite 3 sentences: (1) Name the precise misconception. (2) Give the mental model that fixes it. (3) State the one action for next session. No praise. No padding. Start with the misconception.`,
      }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text.trim() : ''
  } catch {
    return ''
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { missionId, score, durationSeconds, wrongAnswerDetails, skillName } = await request.json() as {
    missionId: string
    score: number
    durationSeconds: number
    wrongAnswerDetails?: WrongAnswer[]
    skillName?: string
  }

  const [{ data: mission }, { data: profile }] = await Promise.all([
    supabase.from('missions').select('skill_id, xp_reward, pillar_id').eq('id', missionId).single(),
    supabase.from('profiles').select('subscription_tier').eq('id', user.id).single(),
  ])

  if (!mission) return NextResponse.json({ error: 'Mission not found' }, { status: 404 })

  const skillId = mission.skill_id
  const pillarId = (mission as { pillar_id?: string | null }).pillar_id ?? null
  const xpEarned = Math.round(mission.xp_reward * score / 100)

  const { data: prevProgress } = await supabase
    .from('user_skill_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('skill_id', skillId)
    .single()

  const prevRank = getRank(prevProgress?.total_hours ?? 0)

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

  const today = new Date().toISOString().split('T')[0]
  const hoursToAdd = (durationSeconds ?? 0) / 3600
  const newTotalHours = (prevProgress?.total_hours ?? 0) + hoursToAdd
  const newSessionCount = (prevProgress?.total_sessions ?? 0) + 1
  const lastDate = prevProgress?.last_session_date ? new Date(prevProgress.last_session_date) : null
  const newStreak = calculateStreak(lastDate, prevProgress?.streak_days ?? 0)

  // Problem #6: update pillar scores
  const newPillarScores = pillarId
    ? applyPillarResult(
        prevProgress?.pillar_scores ?? {},
        pillarId,
        Math.round((score / 100) * 4),
        4
      )
    : (prevProgress?.pillar_scores ?? {})

  // Problem #6: update dimension scores
  const newDimensionScores = updateDimensionScores(
    prevProgress?.dimension_scores ?? {},
    score,
    durationSeconds ?? 0,
    newSessionCount
  )

  // Problem #7: compute rolling avg for rank gate
  const prevAvg = (prevProgress as { avg_score_last5?: number } | null)?.avg_score_last5 ?? 0
  const newAvg = prevAvg + 0.2 * (score - prevAvg)
  const rankGatePassed = canAdvanceRank(newAvg, newSessionCount)

  await supabase.from('user_skill_progress').upsert({
    user_id: user.id,
    skill_id: skillId,
    total_hours: newTotalHours,
    total_sessions: newSessionCount,
    last_session_date: today,
    streak_days: newStreak,
    pillar_scores: newPillarScores,
    dimension_scores: newDimensionScores,
    avg_score_last5: Math.round(newAvg),
    rank_gate_passed: rankGatePassed,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,skill_id' })

  // Problem #5: schedule next review using SM-2
  const quality = scoreToQuality(score)
  const prevSession = await supabase
    .from('sessions')
    .select('review_interval_days, review_quality')
    .eq('mission_id', missionId)
    .eq('user_id', user.id)
    .not('next_review_at', 'is', null)
    .order('completed_at', { ascending: false })
    .limit(1)
    .single()

  const prevRepState = {
    repetitions: (prevSession.data as { review_quality?: number } | null)?.review_quality ?? 0,
    easeFactor: 2.5,
    intervalDays: (prevSession.data as { review_interval_days?: number } | null)?.review_interval_days ?? 1,
  }

  const { nextState, nextReviewAt } = sm2(quality, prevRepState)

  if (sessionRecord?.id) {
    await supabase
      .from('sessions')
      .update({
        next_review_at: nextReviewAt.toISOString(),
        review_interval_days: nextState.intervalDays,
        review_quality: quality,
      })
      .eq('id', sessionRecord.id)
  }

  // Problem #7: only allow rank-up if performance gate passed
  const newRank = getRank(newTotalHours)
  const rankUp = newRank.name !== prevRank.name && rankGatePassed

  // Problem #17 + #19: coaching note for wrong answers OR perfect score, using Sonnet
  const coachingNote = skillName
    ? await generateCoachingNote(wrongAnswerDetails ?? [], skillName, score)
    : ''

  // Soft paywall: flag upgrade after free cap
  const upgradeRequired = profile?.subscription_tier === 'free' && newTotalHours >= FREE_HOURS_CAP

  return NextResponse.json({
    xpEarned,
    rankUp,
    newRank: rankUp ? newRank.name : undefined,
    sessionId: sessionRecord?.id,
    coachingNote: coachingNote || undefined,
    upgradeRequired,
    newTotalHours,
    newStreak,
    canRetry: score < 60,
  })
}
