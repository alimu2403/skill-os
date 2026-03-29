'use client'

import { Suspense, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { EXPERTISE_DISCLAIMER_SHORT } from '@/lib/disclaimers'

const RANK_FEATURES: Record<string, string[]> = {
  'Apprentice': ['Access to Intermediate missions', 'Weekly performance report', 'Streak protection (1 miss forgiven)'],
  'Operator': ['Access to Advanced missions', 'AI difficulty adaptation', 'Detailed dimension scores'],
  'Professional': ['Boss Battle access', 'Cohort benchmarking', 'Priority AI feedback'],
  'Expert': ['Elite mission library', 'Pattern recognition insights', 'Monthly coaching session'],
  'Elite': ['All missions unlocked', 'Custom mission creation', 'Peer review access'],
  'Top 1%': ['Mentor status', 'Contribute missions', 'Lifetime Pro access'],
}

// ─── Lightweight canvas confetti ─────────────────────────────────────────────
function ConfettiBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const COLORS = ['#C9A84C', '#E8C060', '#F7F5F0', '#141210', '#D4B483', '#F0EDE8']
    const particles: {
      x: number; y: number; vx: number; vy: number
      color: string; size: number; rotation: number; rotV: number; alpha: number
    }[] = []

    // Burst from top-center
    for (let i = 0; i < 90; i++) {
      const angle = (Math.random() * Math.PI * 1.4) - Math.PI * 0.7 // fan upward
      const speed = 4 + Math.random() * 10
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 60,
        y: canvas.height * 0.28,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: 5 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.3,
        alpha: 1,
      })
    }

    let frame: number
    let tick = 0

    function draw() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      tick++
      let alive = false

      for (const p of particles) {
        p.vy += 0.35   // gravity
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotV
        p.alpha = Math.max(0, p.alpha - 0.012)
        if (p.alpha > 0) alive = true

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        ctx.restore()
      }

      if (alive && tick < 240) frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 50,
      }}
    />
  )
}

// ─── Main content ─────────────────────────────────────────────────────────────
function CompleteContent() {
  const router = useRouter()
  const params = useSearchParams()
  const rank = params.get('rank') ?? 'Apprentice'
  const hours = parseFloat(params.get('hours') ?? '0')
  const sessions = parseInt(params.get('sessions') ?? '0')
  const avgScore = parseInt(params.get('avgScore') ?? '0')
  const features = RANK_FEATURES[rank] ?? ['Unlock new missions', 'Track your progress', 'Continue training']

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <ConfettiBurst />

      <div style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>
        {/* Floating star */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: 52, color: '#C9A84C', marginBottom: 24 }}
        >
          ✦
        </motion.div>

        {/* Rank tag */}
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#C9A84C', marginBottom: 12 }}>
          Rank Achieved
        </div>

        {/* Rank name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          style={{ fontFamily: 'Playfair Display, serif', fontSize: 52, fontWeight: 700, color: '#141210', marginBottom: 8, lineHeight: 1.1 }}
        >
          {rank}
        </motion.h1>

        <p style={{ color: '#6B6560', fontSize: 14, marginBottom: 32 }}>
          You&apos;ve crossed a threshold that most people never reach.
        </p>

        {/* 3-col stat grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { label: 'Total Hours', value: hours.toFixed(1) },
            { label: 'Sessions', value: sessions.toString() },
            { label: 'Avg Score', value: avgScore > 0 ? `${avgScore}` : '—' },
          ].map(({ label, value }) => (
            <div key={label} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 16, padding: '16px 12px' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, fontWeight: 600, color: '#C9A84C' }}>{value}</div>
              <div style={{ fontSize: 11, color: '#A8A39D', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Unlocked features */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8', borderRadius: 20, padding: '20px 24px', marginBottom: 24, textAlign: 'left' }}
        >
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#A8A39D', marginBottom: 12 }}>
            Unlocked at {rank}
          </div>
          {features.map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ color: '#C9A84C', fontSize: 14, flexShrink: 0 }}>✦</span>
              <span style={{ fontSize: 13, color: '#141210' }}>{f}</span>
            </div>
          ))}
        </motion.div>

        {/* Disclaimer */}
        <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 10, color: '#A8A39D', lineHeight: 1.5, marginBottom: 16, textAlign: 'center' }}>
          {EXPERTISE_DISCLAIMER_SHORT}
        </p>

        {/* CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              width: '100%', padding: '14px', borderRadius: 12, fontWeight: 600, fontSize: 14,
              background: 'linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C)',
              color: '#141210', border: 'none', cursor: 'pointer',
              boxShadow: '0 2px 16px rgba(201,168,76,0.3)',
            }}
          >
            Continue training →
          </button>
          <button
            onClick={() => router.push('/analytics')}
            style={{
              width: '100%', padding: '12px', borderRadius: 12, fontWeight: 500, fontSize: 13,
              backgroundColor: 'transparent', border: '1px solid #E4E0D8',
              color: '#6B6560', cursor: 'pointer',
            }}
          >
            View my analytics
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SessionCompletePage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', backgroundColor: '#F7F5F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: '#C9A84C', fontSize: 32 }}>✦</span>
      </div>
    }>
      <CompleteContent />
    </Suspense>
  )
}
