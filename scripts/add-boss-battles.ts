/**
 * Adds two additional Boss Battle missions per skill:
 *   - 300h Boss: validates Top 10% readiness
 *   - 700h Boss: validates Top 1% trajectory
 *
 * Problem #9 fix: skills now have Boss Battles at 100h, 300h, and 700h.
 *
 * Safe to re-run — checks for existing Boss Battles at each threshold before inserting.
 *
 * Run: npm run add-boss-battles
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function main() {
  const { data: skills } = await supabase
    .from('skills')
    .select('id, name, category')
    .order('name')

  if (!skills?.length) { console.error('No skills found'); process.exit(1) }

  let added = 0

  for (const skill of skills) {
    const { data: existing } = await supabase
      .from('missions')
      .select('min_hours_required')
      .eq('skill_id', skill.id)
      .eq('is_boss_battle', true)

    const existingThresholds = new Set(existing?.map(m => m.min_hours_required) ?? [])

    const newBosses = []

    if (!existingThresholds.has(300)) {
      newBosses.push({
        skill_id: skill.id,
        title: `The ${skill.name} Professional Test`,
        type: 'Pitch' as const,
        difficulty: 'Boss' as const,
        description: `You have 300 hours in ${skill.name}. This Boss Battle validates whether that time has produced genuine Top 10% capability. Present a complete, professional-grade piece of work in ${skill.name} that demonstrates mastery across all five pillars — to a hypothetical client, employer, or investor who is evaluating whether to trust you with a real project worth $50,000+. The work must be entirely original.`,
        output_requirement: `A complete, original, professional-quality deliverable in ${skill.name} that could be submitted directly to a real client without modification. Include: a one-page written brief explaining the decisions that demonstrate your level, an honest assessment of the one weakness in your work, and a statement of what you would need to develop further to move from Top 10% to Top 5%.`,
        core_concept: `At 300 hours, you should be able to produce professional-grade work without scaffolding. This Boss Battle tests whether your mental models are strong enough to operate independently under real-world conditions.`,
        pillar_id: null,
        xp_reward: 500,
        estimated_minutes: 120,
        min_hours_required: 300,
        is_boss_battle: true,
        sort_order: 10,
      })
    }

    if (!existingThresholds.has(700)) {
      newBosses.push({
        skill_id: skill.id,
        title: `The ${skill.name} Elite Practitioner Test`,
        type: 'Create' as const,
        difficulty: 'Boss' as const,
        description: `At 700 hours, you are approaching genuine expert territory in ${skill.name}. This Boss Battle requires you to produce novel work that advances the field, challenges accepted practice, or solves a problem that existing frameworks cannot handle. Do not replicate best practice — transcend it.`,
        output_requirement: `An original contribution to the practice of ${skill.name}: a novel framework, a documented case where you improved on established methodology, or a public piece of work that demonstrates elite capability and could be shared with the top practitioners in the field. Include a reflection on how your thinking has changed since your first 100 hours.`,
        core_concept: `Expert-level work is characterised not by perfect execution of known methods but by the ability to identify when known methods are insufficient and to construct better ones.`,
        pillar_id: null,
        xp_reward: 1000,
        estimated_minutes: 180,
        min_hours_required: 700,
        is_boss_battle: true,
        sort_order: 11,
      })
    }

    if (newBosses.length > 0) {
      const { error } = await supabase.from('missions').insert(newBosses)
      if (error) {
        console.error(`Failed for ${skill.name}:`, error.message)
      } else {
        added += newBosses.length
        console.log(`✓ ${skill.name}: added ${newBosses.length} Boss Battle(s)`)
      }
    }
  }

  console.log(`\nDone. Added ${added} Boss Battles across ${skills.length} skills.`)
}

main().catch(err => { console.error(err); process.exit(1) })
