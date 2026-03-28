import type { Metadata } from 'next'
import './globals.css'
import UpgradeModal from '@/components/shared/UpgradeModal'

export const metadata: Metadata = {
  title: 'Skill OS — Become Top 1%',
  description: 'A deliberate practice engine for high-value professional skills.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <UpgradeModal />
      </body>
    </html>
  )
}
