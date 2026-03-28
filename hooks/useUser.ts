'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store/useAppStore'
import type { Profile } from '@/types/database'

export function useUser() {
  const { profile, setProfile } = useAppStore()
  const [loading, setLoading] = useState(!profile)
  const supabase = createClient()

  useEffect(() => {
    if (profile) return

    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(data as Profile)
      setLoading(false)
    }

    loadProfile()
  }, [])

  return { profile, loading }
}
