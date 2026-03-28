import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const now = new Date().toISOString()

  const { data: dueSessions } = await supabase
    .from('sessions')
    .select('mission_id, missions(id, title, type, difficulty, skill_id)')
    .eq('user_id', user.id)
    .lte('next_review_at', now)
    .not('next_review_at', 'is', null)
    .order('next_review_at', { ascending: true })
    .limit(5)

  const missions = dueSessions
    ?.map(s => s.missions)
    .filter(Boolean) ?? []

  return NextResponse.json({ missions })
}
