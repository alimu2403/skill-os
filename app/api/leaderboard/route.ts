import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const skillId = request.nextUrl.searchParams.get('skillId')
  if (!skillId) return NextResponse.json({ error: 'skillId required' }, { status: 400 })

  // Get all progress for this skill, anonymised
  const { data: allProgress } = await supabase
    .from('user_skill_progress')
    .select('user_id, total_hours, streak_days')
    .eq('skill_id', skillId)
    .order('total_hours', { ascending: false })
    .limit(100)

  if (!allProgress) return NextResponse.json({ entries: [] })

  const myIndex = allProgress.findIndex(p => p.user_id === user.id)
  const myRank = myIndex === -1 ? null : myIndex + 1
  const total = allProgress.length

  // Return anonymised entries with rank positions
  const entries = allProgress.map((p, i) => ({
    rank: i + 1,
    totalHours: Math.round(p.total_hours),
    streakDays: p.streak_days,
    isYou: p.user_id === user.id,
  }))

  return NextResponse.json({ entries, myRank, total })
}
