'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Suspense } from 'react'

function VerifyContent() {
  const router = useRouter()
  const params = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    async function exchange() {
      const code = params.get('code')

      if (code) {
        // PKCE flow: exchange the code for a session
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          router.push('/login?error=link_expired')
          return
        }
      }

      // Now check session and route accordingly
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed, active_skill_id')
        .eq('id', session.user.id)
        .single()

      if (!profile || !profile.onboarding_completed) {
        router.push('/welcome')
      } else if (!profile.active_skill_id) {
        router.push('/skills')
      } else {
        router.push('/dashboard')
      }
    }

    exchange()
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F5F0' }}>
      <div className="text-center">
        <span className="text-2xl" style={{ color: '#C9A84C' }}>◈</span>
        <p className="mt-3 text-sm" style={{ color: '#6B6560' }}>Signing you in…</p>
      </div>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F7F5F0' }}>
        <div className="text-center">
          <span className="text-2xl" style={{ color: '#C9A84C' }}>◈</span>
          <p className="mt-3 text-sm" style={{ color: '#6B6560' }}>Signing you in…</p>
        </div>
      </div>
    }>
      <VerifyContent />
    </Suspense>
  )
}
