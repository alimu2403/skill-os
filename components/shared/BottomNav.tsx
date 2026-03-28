'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function BottomNav({ featuredMissionId }: { featuredMissionId?: string | null }) {
  const pathname = usePathname()

  function isActive(key: string) {
    if (key === 'train') return pathname.startsWith('/session')
    return pathname === `/${key}`
  }

  const items = [
    { key: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    )},
    { key: 'train', href: featuredMissionId ? `/session/${featuredMissionId}` : '/dashboard', label: 'Train', icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <polygon points="5,3 17,10 5,17" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
      </svg>
    )},
    { key: 'analytics', href: '/analytics', label: 'Stats', icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 14l4-5 4 3 4-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )},
    { key: 'profile', href: '/profile', label: 'Profile', icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 17c0-3.314 3.134-6 7-6s7 2.686 7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    )},
  ]

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
      backgroundColor: 'rgba(247,245,240,0.92)',
      borderTop: '1px solid #E4E0D8', zIndex: 50,
    }}>
      <div style={{
        maxWidth: 960, margin: '0 auto',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {items.map(item => {
          const active = isActive(item.key)
          return (
            <Link key={item.key} href={item.href} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: 4, padding: '10px 28px', textDecoration: 'none',
              borderBottom: active ? '2px solid #C9A84C' : '2px solid transparent',
              transition: 'border-color 0.15s ease',
              color: active ? '#C9A84C' : '#6B6560',
            }}>
              {item.icon}
              <span style={{
                fontSize: 10, fontWeight: active ? 600 : 400,
                fontFamily: 'DM Sans, sans-serif',
                letterSpacing: '0.04em',
              }}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
