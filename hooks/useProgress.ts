'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store/useAppStore'
import { getRank, getPhase, getPercentile, hoursToNextRank } from '@/lib/gamification'
import type { UserSkillProgress } from '@/types/database'

export function useProgress(skillId?: string) {
  const { progress, setProgress } = useAppStore()
  const [loading, setLoading] = useState(!progress)
  const supabase = createClient()

  useEffect(() => {
    if (!skillId) return

    async function loadProgress() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('user_skill_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('skill_id', skillId)
        .single()

      if (data) {
        setProgress(data as UserSkillProgress)
      } else {
        // Create initial progress record
        const { data: newProgress } = await supabase
          .from('user_skill_progress')
          .insert({ user_id: user.id, skill_id: skillId })
          .select()
          .single()
        setProgress(newProgress as UserSkillProgress)
      }
      setLoading(false)
    }

    loadProgress()
  }, [skillId])

  const hours = progress?.total_hours ?? 0
  return {
    progress,
    loading,
    rank: getRank(hours),
    phase: getPhase(hours),
    percentile: getPercentile(hours),
    hoursToNext: hoursToNextRank(hours),
  }
}
