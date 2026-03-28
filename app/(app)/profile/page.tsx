import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileClient from '@/components/profile/ProfileClient'
import type { Skill, UserSkillProgress } from '@/types/database'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: progressRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_skill_progress').select('*').eq('user_id', user.id),
  ])

  if (!profile) redirect('/login')

  // Fetch all skills the user has progress on
  const skillIds = progressRows?.map(p => p.skill_id) ?? []
  let mySkills: Skill[] = []
  if (skillIds.length > 0) {
    const { data } = await supabase.from('skills').select('*').in('id', skillIds)
    mySkills = data ?? []
  }

  // Also fetch active skill if not in progress rows (edge case)
  if (profile.active_skill_id && !skillIds.includes(profile.active_skill_id)) {
    const { data } = await supabase.from('skills').select('*').eq('id', profile.active_skill_id).single()
    if (data) mySkills = [data, ...mySkills]
  }

  const progressMap: Record<string, UserSkillProgress> = {}
  for (const row of progressRows ?? []) {
    progressMap[row.skill_id] = row
  }

  return (
    <ProfileClient
      email={user.email ?? ''}
      profile={profile}
      mySkills={mySkills}
      progressMap={progressMap}
    />
  )
}
