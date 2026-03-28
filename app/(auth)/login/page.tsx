'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { fadeUp } from '@/lib/animations'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function handleGoogleSignIn() {
    setGoogleLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setGoogleLoading(false) }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setLoading(false)
    if (error) { setError(error.message) } else { setSent(true) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-8" style={{ backgroundColor: '#F7F5F0' }}>
      <motion.div {...fadeUp} className="w-full max-w-[440px]">

        {/* Logo */}
        <div className="mb-10 text-center">
          <span className="text-2xl" style={{ color: '#C9A84C' }}>◈</span>
          <h1 className="text-3xl font-semibold mt-3" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
            Skill OS
          </h1>
          <p className="mt-2 text-sm" style={{ color: '#6B6560', fontFamily: 'DM Sans, sans-serif' }}>
            Your path to the top 1%
          </p>
        </div>

        {sent ? (
          <div className="rounded-[20px] border p-8 text-center" style={{ backgroundColor: '#FFFFFF', borderColor: '#E4E0D8' }}>
            <div className="text-4xl mb-4">✉️</div>
            <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
              Check your inbox
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: '#6B6560', fontFamily: 'DM Sans, sans-serif' }}>
              We sent a magic link to <strong>{email}</strong>.<br />Click it to sign in instantly.
            </p>
            <button
              onClick={() => setSent(false)}
              className="mt-6 text-xs font-medium"
              style={{ color: '#A8A39D', fontFamily: 'DM Sans, sans-serif', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="rounded-[20px] border p-8" style={{ backgroundColor: '#FFFFFF', borderColor: '#E4E0D8' }}>
            <h2 className="text-xl font-semibold mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}>
              Sign in
            </h2>
            <p className="text-sm mb-6" style={{ color: '#6B6560', fontFamily: 'DM Sans, sans-serif' }}>
              Join thousands building top-1% skills.
            </p>

            {/* Google OAuth */}
            <button
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center gap-3 py-3 rounded-[12px] border font-medium text-sm transition-all mb-4"
              style={{
                borderColor: '#E4E0D8', backgroundColor: '#FFFFFF',
                color: '#141210', fontFamily: 'DM Sans, sans-serif',
                cursor: googleLoading ? 'default' : 'pointer',
                opacity: googleLoading ? 0.7 : 1,
              }}
              onMouseEnter={e => { if (!googleLoading) (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#F7F5F0' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#FFFFFF' }}
            >
              {/* Google SVG */}
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              {googleLoading ? 'Redirecting…' : 'Continue with Google'}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-4">
              <div style={{ flex: 1, height: 1, backgroundColor: '#E4E0D8' }} />
              <span style={{ fontSize: 11, color: '#A8A39D', fontFamily: 'DM Sans, sans-serif', fontWeight: 500 }}>or</span>
              <div style={{ flex: 1, height: 1, backgroundColor: '#E4E0D8' }} />
            </div>

            {/* Magic link form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 uppercase tracking-wide" style={{ color: '#A8A39D', fontFamily: 'DM Sans, sans-serif' }}>
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-3 rounded-[12px] border text-sm outline-none transition-colors"
                  style={{ backgroundColor: '#F0EDE8', borderColor: '#E4E0D8', color: '#141210', fontFamily: 'DM Sans, sans-serif' }}
                  onFocus={e => { e.target.style.borderColor = '#C9A84C' }}
                  onBlur={e => { e.target.style.borderColor = '#E4E0D8' }}
                />
              </div>

              {error && (
                <p className="text-sm" style={{ color: '#9B2335', fontFamily: 'DM Sans, sans-serif' }}>{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading || !email}
                className="w-full py-3.5 rounded-[12px] font-semibold text-sm transition-all disabled:opacity-50"
                style={{
                  background: 'linear-gradient(135deg,#C9A84C,#E8C060,#C9A84C)',
                  color: '#141210', fontFamily: 'DM Sans, sans-serif',
                  boxShadow: '0 2px 16px rgba(201,168,76,0.3)',
                  cursor: loading ? 'default' : 'pointer',
                }}
              >
                {loading ? 'Sending…' : 'Send magic link →'}
              </button>
            </form>
          </div>
        )}

        <p className="text-center mt-6 text-xs" style={{ color: '#A8A39D', fontFamily: 'DM Sans, sans-serif' }}>
          By continuing, you agree to our Terms of Service
        </p>
      </motion.div>
    </div>
  )
}
