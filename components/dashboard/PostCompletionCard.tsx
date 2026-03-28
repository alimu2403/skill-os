'use client'

import Link from 'next/link'

interface Props {
  skillName: string
  totalHours: number
  hoursToTop10: number
}

export default function PostCompletionCard({ skillName, totalHours, hoursToTop10 }: Props) {
  const hoursRemaining = Math.max(0, hoursToTop10 - totalHours)

  return (
    <div style={{
      backgroundColor: '#FFFFFF', border: '1px solid #E4E0D8',
      borderRadius: 20, padding: '28px 32px', marginBottom: 20,
    }}>
      <p style={{
        fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
        textTransform: 'uppercase', color: '#C9A84C', marginBottom: 8,
        fontFamily: 'DM Sans, sans-serif',
      }}>
        Foundation complete
      </p>
      <h3 style={{
        fontFamily: 'Playfair Display, serif', fontSize: 20, fontWeight: 700,
        color: '#141210', marginBottom: 12, lineHeight: 1.3,
      }}>
        You&apos;ve mastered the {skillName} foundation
      </h3>
      <p style={{
        fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#6B6560',
        lineHeight: 1.7, marginBottom: 24,
      }}>
        The next {hoursRemaining.toFixed(0)} hours to Top 10% are built through real work — not courses.
        Apply each pillar to an actual project you&apos;re working on. Use the output requirements
        from each mission as your practice brief.
      </p>

      <div style={{
        backgroundColor: '#F7F5F0', borderRadius: 14, padding: '16px 20px',
        marginBottom: 20,
      }}>
        <p style={{
          fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A8A39D',
          marginBottom: 10,
        }}>
          Your self-directed practice framework
        </p>
        {[
          'Pick a real project or challenge in your work or life',
          'Apply one skill pillar to it each week — produce a real output',
          'Return to any mission and use its output requirement as your brief',
          'Track your hours — each rep counts toward Top 10%',
        ].map(item => (
          <div key={item} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
            <span style={{ color: '#C9A84C', fontSize: 14, flexShrink: 0, marginTop: 1 }}>◈</span>
            <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#141210', lineHeight: 1.5 }}>
              {item}
            </span>
          </div>
        ))}
      </div>

      <Link
        href="/skills"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 600,
          color: '#6B6560', textDecoration: 'none',
        }}
      >
        Or start a new skill →
      </Link>
    </div>
  )
}
