import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { missionId, skillId, durationSeconds, phase } = await request.json()

  // Insert partial session
  const { data: session } = await supabase.from('sessions').insert({
    user_id: user.id,
    mission_id: missionId || null,
    skill_id: skillId || null,
    duration_seconds: durationSeconds || 0,
    completed_at: null,
  }).select().single()

  // Still credit hours toward progress (minimum 5 minutes)
  if (durationSeconds >= 300) {
    const hoursToAdd = durationSeconds / 3600
    await supabase.rpc('increment_hours', {
      p_user_id: user.id,
      p_skill_id: skillId,
      p_hours: hoursToAdd
    }).maybeSingle()
    // Fallback: direct upsert if RPC not available
    const { data: existing } = await supabase
      .from('user_skill_progress')
      .select('total_hours, total_sessions')
      .eq('user_id', user.id)
      .eq('skill_id', skillId)
      .single()

    if (existing) {
      await supabase.from('user_skill_progress').update({
        total_hours: existing.total_hours + hoursToAdd,
        total_sessions: existing.total_sessions + 1,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id).eq('skill_id', skillId)
    }
  }

  return NextResponse.json({ sessionId: session?.id })
}
