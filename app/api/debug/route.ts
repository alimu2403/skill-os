import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const [skills, missions, pillars] = await Promise.all([
    admin.from('skills').select('*', { count: 'exact', head: true }),
    admin.from('missions').select('*', { count: 'exact', head: true }),
    admin.from('pillars').select('*', { count: 'exact', head: true }),
  ])

  const { data: sampleMissions } = await admin
    .from('missions')
    .select('title, type, min_hours_required, skill_id')
    .limit(3)

  return NextResponse.json({
    skills_count: skills.count,
    missions_count: missions.count,
    pillars_count: pillars.count,
    sample_missions: sampleMissions,
    missions_error: missions.error?.message ?? null,
  })
}
