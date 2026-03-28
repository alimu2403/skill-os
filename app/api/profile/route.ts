import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json() as Record<string, unknown>

  // Whitelist only safe fields
  const allowed: Record<string, unknown> = {}
  if (typeof body.onboarding_daily_minutes === 'number') {
    const valid = [15, 30, 60, 120]
    if (!valid.includes(body.onboarding_daily_minutes)) {
      return NextResponse.json({ error: 'Invalid daily minutes' }, { status: 400 })
    }
    allowed.onboarding_daily_minutes = body.onboarding_daily_minutes
  }
  if (typeof body.active_skill_id === 'string') {
    allowed.active_skill_id = body.active_skill_id
  }

  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
  }

  const { error } = await supabase.from('profiles').update(allowed).eq('id', user.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
