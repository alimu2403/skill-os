'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useUser } from '@/hooks/useUser'

const TRIGGER_MESSAGES: Record<string, { title: string; body: string }> = {
  session_limit: {
    title: "You've hit your daily limit",
    body: "Free members get 3 sessions/day. Go Pro for unlimited daily practice.",
  },
  rank_up: {
    title: "You're advancing fast",
    body: "Pro members unlock unlimited sessions and all 8 skills as they climb.",
  },
  boss_battle: {
    title: "Boss Battles are Pro-only",
    body: "Unlock Boss Battles to validate your capability and advance to the next rank.",
  },
  leaderboard: {
    title: "See where you rank",
    body: "Pro members access the cohort leaderboard and benchmark against peers.",
  },
  streak: {
    title: "7-day streak — you're serious",
    body: "Keep the momentum. Go Pro for unlimited sessions and advanced analytics.",
  },
}

export default function UpgradeModal() {
  const { showUpgradeModal, upgradeModalTrigger, closeUpgradeModal } = useAppStore()
  const { profile } = useUser()
  const message = TRIGGER_MESSAGES[upgradeModalTrigger] ?? TRIGGER_MESSAGES.session_limit

  async function handleUpgrade() {
    if (!profile) return
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: profile.email }),
      })
      const { url } = await res.json()
      if (url) window.location.href = url
    } catch {}
  }

  return (
    <AnimatePresence>
      {showUpgradeModal && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeUpgradeModal}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 100 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              zIndex: 101, width: 'calc(100% - 32px)', maxWidth: 440,
              backgroundColor: '#FFFFFF', borderRadius: 24, padding: 32,
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 16 }}>✦</div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: '#141210', marginBottom: 8 }}>
              {message.title}
            </h2>
            <p style={{ color: '#6B6560', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              {message.body}
            </p>

            <div style={{ backgroundColor: '#F7F5F0', borderRadius: 16, padding: '16px 20px', marginBottom: 24 }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 10 }}>
                Pro includes
              </div>
              {['Unlimited daily sessions', 'All 8 high-value skills', 'Boss Battle access', 'Advanced performance analytics'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ color: '#2D6A4F', fontSize: 14 }}>✓</span>
                  <span style={{ fontSize: 13, color: '#141210' }}>{f}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleUpgrade}
              style={{
                width: '100%', padding: '14px', borderRadius: 12, fontWeight: 600, fontSize: 14,
                background: 'linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C)',
                color: '#141210', border: 'none', cursor: 'pointer',
                boxShadow: '0 2px 16px rgba(201,168,76,0.3)', marginBottom: 12,
              }}
            >
              Upgrade to Pro →
            </button>

            <button
              onClick={closeUpgradeModal}
              style={{
                width: '100%', padding: '12px', borderRadius: 12, fontSize: 13,
                backgroundColor: 'transparent', color: '#6B6560',
                border: '1px solid #E4E0D8', cursor: 'pointer',
              }}
            >
              Continue on Free
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
