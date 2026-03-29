/**
 * Run daily via cron (e.g., Vercel Cron or external scheduler).
 * Finds users whose streak is at risk (last session was 20–40 hours ago)
 * and sends a reminder email via Resend.
 *
 * Problem #20 fix: streak protection email.
 *
 * Run: npm run streak-reminders
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const resend = new Resend(process.env.RESEND_API_KEY)

async function main() {
  const now = new Date()
  const twentyHoursAgo = new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString().split('T')[0]
  const fortyHoursAgo = new Date(now.getTime() - 40 * 60 * 60 * 1000).toISOString().split('T')[0]

  // Users whose last session was between 20 and 40 hours ago with streak > 2
  const { data: atRisk } = await supabase
    .from('user_skill_progress')
    .select('user_id, streak_days, skill_id, skills(name)')
    .gte('streak_days', 2)
    .gte('last_session_date', fortyHoursAgo)
    .lte('last_session_date', twentyHoursAgo)

  if (!atRisk?.length) {
    console.log('No at-risk streaks found.')
    return
  }

  for (const row of atRisk) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', row.user_id)
      .single()

    if (!profile?.email) continue

    const skillName = (row.skills as unknown as { name: string } | null)?.name ?? 'your skill'

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? 'training@skillOS.app',
      to: profile.email,
      subject: `Your ${row.streak_days}-day streak ends in a few hours`,
      html: `
        <div style="font-family: 'DM Sans', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #F7F5F0;">
          <div style="text-align: center; margin-bottom: 24px;">
            <span style="font-size: 32px; color: #C9A84C;">◈</span>
            <h1 style="font-family: Georgia, serif; font-size: 24px; color: #141210; margin: 12px 0 4px;">
              Your ${row.streak_days}-day streak is at risk
            </h1>
            <p style="color: #6B6560; font-size: 14px; margin: 0;">
              Complete one ${skillName} session before midnight to keep it alive.
            </p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
            style="display: block; text-align: center; padding: 14px; border-radius: 12px;
            background: linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C);
            color: #141210; font-weight: 700; font-size: 14px; text-decoration: none;">
            Continue training →
          </a>
          <p style="text-align: center; margin-top: 20px; font-size: 11px; color: #A8A39D;">
            Skill OS · <a href="${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe" style="color: #A8A39D;">Unsubscribe</a>
          </p>
        </div>
      `,
    })

    console.log(`Sent streak reminder to ${profile.email} (streak: ${row.streak_days})`)
  }
}

main().catch(err => { console.error(err); process.exit(1) })
