'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  missionTitle: string
  outputRequirement: string
  onSubmit: (output: string) => void
  onSkip: () => void
  loading: boolean
  error: string
}

const MIN_CHARS = 80

export default function OutputPhase({
  missionTitle, outputRequirement, onSubmit, onSkip, loading, error
}: Props) {
  const [text, setText] = useState('')
  const canSubmit = text.trim().length >= MIN_CHARS && !loading
  const charsRemaining = Math.max(0, MIN_CHARS - text.trim().length)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      style={{ maxWidth: 760, margin: '0 auto', padding: '32px 24px 80px' }}
    >
      {/* Eyebrow */}
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700,
        letterSpacing: '0.1em', textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8
      }}>
        Output Required
      </p>

      {/* Mission title */}
      <h1 style={{
        fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700,
        color: '#141210', lineHeight: 1.25, marginBottom: 20
      }}>
        {missionTitle}
      </h1>

      {/* Output requirement card */}
      <div style={{
        backgroundColor: '#141210', borderRadius: 16, padding: '20px 24px',
        marginBottom: 28, display: 'flex', alignItems: 'flex-start', gap: 14
      }}>
        <span style={{ color: '#C9A84C', fontSize: 20, lineHeight: 1, marginTop: 2, flexShrink: 0 }}>◈</span>
        <div>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: 10, fontWeight: 700,
            letterSpacing: '0.1em', textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8
          }}>
            Your deliverable
          </p>
          <p style={{
            fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#F7F5F0',
            lineHeight: 1.65, margin: 0
          }}>
            {outputRequirement}
          </p>
        </div>
      </div>

      {/* Text area */}
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: 'block', fontFamily: 'DM Sans, sans-serif', fontSize: 11,
          fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
          color: '#A8A39D', marginBottom: 10
        }}>
          Your submission
        </label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Write your output here. Be specific — a senior practitioner will evaluate this."
          rows={10}
          style={{
            width: '100%', padding: '16px', borderRadius: 14,
            border: '1px solid #E4E0D8', backgroundColor: '#FAFAF8',
            fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#141210',
            lineHeight: 1.7, resize: 'vertical', outline: 'none',
            transition: 'border-color 0.15s ease', boxSizing: 'border-box',
          }}
          onFocus={e => { e.target.style.borderColor = '#C9A84C' }}
          onBlur={e => { e.target.style.borderColor = '#E4E0D8' }}
        />
        {charsRemaining > 0 && (
          <p style={{ fontSize: 11, color: '#A8A39D', marginTop: 6, fontFamily: 'DM Sans, sans-serif' }}>
            {charsRemaining} more characters to unlock evaluation
          </p>
        )}
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FFF5F5', border: '1px solid #FCA5A5',
          borderRadius: 12, padding: '12px 16px', marginBottom: 16
        }}>
          <p style={{ color: '#DC2626', fontSize: 13, fontFamily: 'DM Sans, sans-serif', margin: 0 }}>{error}</p>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={onSkip}
          style={{
            padding: '14px 20px', borderRadius: 14, backgroundColor: 'transparent',
            border: '1px solid #D4CFC6', color: '#6B6560',
            fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500, cursor: 'pointer'
          }}
        >
          Skip — just take the quiz
        </button>
        <button
          onClick={() => onSubmit(text.trim())}
          disabled={!canSubmit}
          style={{
            flex: 1, padding: '16px 0', borderRadius: 14, border: 'none',
            backgroundColor: canSubmit ? '#141210' : '#E4E0D8',
            color: canSubmit ? '#FFFFFF' : '#A8A39D',
            fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700,
            cursor: canSubmit ? 'pointer' : 'default', transition: 'all 0.2s'
          }}
        >
          {loading ? 'Evaluating…' : 'Submit for AI feedback →'}
        </button>
      </div>
    </motion.div>
  )
}
