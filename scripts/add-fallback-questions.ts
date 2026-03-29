/**
 * For each mission in the DB, generates 4 skill-specific fallback questions
 * using Claude Sonnet and writes them to missions.fallback_questions.
 *
 * Problem #10 fix: fallback quiz questions are skill-specific, not generic.
 *
 * Run once: npm run add-fallback-questions
 * Safe to re-run — skips missions that already have fallback_questions set.
 */
import * as dotenv from 'dotenv'
import * as path from 'path'
import { fileURLToPath } from 'url'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

async function generateFallbackQuestions(mission: {
  title: string; core_concept: string; description: string
}, skillName: string) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1200,
    messages: [{
      role: 'user',
      content: `Generate exactly 4 multiple-choice questions for this mission. These are FALLBACK questions used when AI generation fails — they must be specific enough to be useful even without dynamic generation.

Skill: ${skillName}
Mission: ${mission.title}
Core concept: ${mission.core_concept}
Context: ${mission.description}

Requirements:
- Questions test applied understanding of ${skillName} specifically, not generic learning advice
- Include one question about a common practitioner mistake in ${skillName}
- Include one question that requires judgment, not just recall
- Each question has exactly 4 options; exactly one correct answer
- 1-2 sentence explanation per question

Return ONLY valid JSON, no markdown:
[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]`,
    }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : ''
  const match = raw.match(/\[[\s\S]*\]/)
  if (!match) throw new Error('No JSON array found in response')
  return JSON.parse(match[0])
}

async function main() {
  const { data: missions } = await supabase
    .from('missions')
    .select('id, title, core_concept, description, skill_id, skills(name)')
    .is('fallback_questions', null)
    .limit(600)

  if (!missions?.length) { console.log('All missions already have fallback questions.'); return }

  console.log(`Generating fallback questions for ${missions.length} missions...\n`)

  let success = 0, failed = 0
  for (const mission of missions) {
    const skillName = (mission.skills as unknown as { name: string } | null)?.name ?? 'this skill'
    process.stdout.write(`  ${mission.title.slice(0, 60)}... `)
    try {
      const questions = await generateFallbackQuestions(mission, skillName)
      await supabase
        .from('missions')
        .update({ fallback_questions: questions })
        .eq('id', mission.id)
      console.log('✓')
      success++
    } catch (err) {
      console.log(`✗ ${err instanceof Error ? err.message : String(err)}`)
      failed++
    }
    // Rate limit: ~200ms between calls
    await new Promise(r => setTimeout(r, 200))
  }

  console.log(`\nDone. Success: ${success} | Failed: ${failed}`)
}

main().catch(err => { console.error(err); process.exit(1) })
