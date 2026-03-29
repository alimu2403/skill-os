import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Anthropic from '@anthropic-ai/sdk'
import SessionClient from '@/components/session/SessionClient'
import type { LearningSegment } from '@/hooks/useSession'

function segmentCountForMinutes(dailyMinutes: number): number {
  if (dailyMinutes <= 15) return 3
  if (dailyMinutes <= 30) return 4
  if (dailyMinutes <= 60) return 5
  return 6
}

const SEGMENT_PLANS: Record<number, string[]> = {
  3: [
    '1. The Foundation — What this concept is and exactly why it matters in practice',
    '2. How It Works — The step-by-step mechanics and process a professional follows',
    '3. Real Application — A concrete, detailed real-world example with outcomes',
  ],
  4: [
    '1. The Foundation — What this concept is and exactly why it matters in practice',
    '2. How It Works — The step-by-step mechanics and process a professional follows',
    '3. Real Application — A concrete, detailed real-world example with outcomes',
    '4. Expert Insight — The nuance and mental models that separate top performers from beginners',
  ],
  5: [
    '1. The Foundation — What this concept is and exactly why it matters in practice',
    '2. How It Works — The step-by-step mechanics and process a professional follows',
    '3. Real Application — A concrete, detailed real-world example with outcomes',
    '4. Expert Insight — The nuance and mental models that separate top performers from beginners',
    '5. Common Mistakes — What people get wrong, and the correct way to think about it',
  ],
  6: [
    '1. The Foundation — What this concept is and exactly why it matters in practice',
    '2. How It Works — The step-by-step mechanics and process a professional follows',
    '3. Real Application — A concrete, detailed real-world example with outcomes',
    '4. Expert Insight — The nuance and mental models that separate top performers from beginners',
    '5. Common Mistakes — What people get wrong, and the correct way to think about it',
    '6. Advanced Mastery — The highest-level frameworks and thinking used by true experts',
  ],
}

async function generateSegments(mission: {
  title: string
  description: string
  core_concept: string
  output_requirement: string
  skills?: { name: string } | null
}, dailyMinutes: number): Promise<LearningSegment[]> {
  const skillName = (mission.skills as { name: string } | null)?.name ?? 'this skill'
  const count = segmentCountForMinutes(dailyMinutes)
  const plan = SEGMENT_PLANS[count].join('\n')

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 2400,
      messages: [{
        role: 'user',
        content: `You are a senior practitioner and world-class educator teaching ${skillName}.

Create a ${count}-part learning journey so a student truly understands this concept — not just surface level, but deeply enough to apply it professionally.

Mission: "${mission.title}"
Core Concept: ${mission.core_concept}
Context: ${mission.description}

Generate exactly ${count} teaching segments following this plan:
${plan}

Rules:
- Each segment teaches ONE clear idea, building on the last
- Write like a knowledgeable mentor explaining to a sharp junior — substantive, not generic
- paragraphs array must have exactly 3 strings, each 80-150 words
- keyInsight must be a single actionable sentence a student can remember
- No filler phrases like "In conclusion" or "It is important to note"

Return ONLY valid JSON, no markdown:
[{"title":"4-6 word segment title","subtitle":"One sentence describing what the student will learn","paragraphs":["paragraph 1","paragraph 2","paragraph 3"],"keyInsight":"The single most important takeaway"}]`,
      }],
    })
    const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : ''
    const match = raw.match(/\[[\s\S]*\]/)
    if (match) {
      const parsed = JSON.parse(match[0]) as LearningSegment[]
      if (parsed.length >= count) return parsed.slice(0, count)
    }
  } catch {
    // fall through to static segments
  }

  return buildStaticSegments(mission, skillName, count)
}

function buildStaticSegments(mission: { title: string; description: string; core_concept: string; output_requirement: string }, skillName: string, count: number): LearningSegment[] {
  const base: LearningSegment[] = [
    {
      title: 'The Foundation',
      subtitle: `What ${mission.title} is and why it matters in ${skillName}`,
      paragraphs: [
        `${mission.core_concept} This is the central principle behind ${mission.title}. In ${skillName}, this idea separates practitioners who produce reliable results from those who rely on intuition and luck. Understanding it precisely — not just approximately — is the prerequisite for everything else in this mission.`,
        `${mission.description} When practitioners encounter this situation, the ones who succeed are those who can identify what they are actually dealing with before they act. The ability to name the concept precisely — in ${skillName} terms — is half the battle.`,
        `The reason this matters is not abstract — it directly affects outcomes in ${skillName}. Without this foundation, you will misread situations and apply the wrong tools. With it, you gain a reliable mental framework you can deploy under pressure.`,
      ],
      keyInsight: `${mission.core_concept.split('.')[0]} — remember this as your anchor when ${skillName} situations become ambiguous.`,
    },
    {
      title: 'How It Works',
      subtitle: `The step-by-step mechanics a ${skillName} professional follows`,
      paragraphs: [
        `When applying ${mission.title} in practice, the first thing an expert does is establish context specific to ${skillName}. They ask: what information do I have, what am I trying to decide, and what is the cost of being wrong in this domain? This framing prevents rushing to an answer before the question is understood.`,
        `The next step is systematic analysis grounded in ${skillName} principles. Rather than guessing, professionals work through a structured process — gathering evidence, testing assumptions against the constraints of the situation, and checking their reasoning against known patterns. This is what separates reliable ${skillName} performance from luck.`,
        `Finally, they communicate findings in terms of impact. The output is not a set of observations — it is a decision recommendation. ${mission.output_requirement} This is the standard of output expected at the professional level in ${skillName}.`,
      ],
      keyInsight: `In ${skillName}, structure your thinking before you start: context first, analysis second, recommendation third.`,
    },
    {
      title: 'Real Application',
      subtitle: `A concrete ${skillName} example with professional-level detail`,
      paragraphs: [
        `Consider a practitioner applying ${mission.title} in a real ${skillName} context. The first question is not "what is the answer?" — it is "what does ${mission.core_concept.split('.')[0].toLowerCase()} require me to understand about this situation before I act?" Most beginners skip this question entirely.`,
        `A professional works through ${mission.title} systematically. They apply the core concept directly to the specifics in front of them: ${mission.core_concept} This means the output is grounded in the actual situation, not a generic template.`,
        `The deliverable: ${mission.output_requirement} Not a rough draft, but a complete piece of work that could survive scrutiny from a senior ${skillName} practitioner. That is the standard this mission targets.`,
      ],
      keyInsight: `Ground every ${skillName} analysis in the actual situation — never substitute a generic template for real thinking.`,
    },
    {
      title: 'Expert Insight',
      subtitle: 'The mental models that separate top performers',
      paragraphs: [
        `The biggest difference between a beginner and an expert is not knowledge — it is pattern recognition. Experts have seen enough situations that they can quickly spot which category a problem belongs to, and know which tools to reach for without starting from scratch every time.`,
        `In ${skillName}, this pattern recognition develops through deliberate practice — not just doing the work, but reflecting on what worked and why. The professionals who grow fastest are those who after every analysis ask: what did I miss, what assumption was wrong, and what would I do differently?`,
        `The second expert insight is comfort with ambiguity. Beginners want certainty before they act. Experts know the decision will always be made on incomplete information — the skill is knowing how much information is enough to proceed without reckless overconfidence.`,
      ],
      keyInsight: `Develop your pattern library consciously — after each piece of work, identify one thing you would do differently next time.`,
    },
    {
      title: 'Common Mistakes',
      subtitle: 'What people get wrong and how to avoid it',
      paragraphs: [
        `The most common mistake is confusing activity with analysis. Students new to ${skillName} often produce a lot of output — charts, tables, calculations — without stepping back to ask what the output actually means. Volume is not insight.`,
        `The second mistake is anchoring on the first number or interpretation that appears. Cognitive biases are powerful, and in professional settings, the first answer you arrive at should be treated as a hypothesis to be tested, not a conclusion to be defended.`,
        `The third — and most damaging — mistake is failing to communicate clearly. You can do the most sophisticated analysis in the world and have zero impact if you cannot explain your conclusions to someone who has not done the analysis themselves. Clarity is a professional skill.`,
      ],
      keyInsight: `Ask yourself after any analysis: "Can I explain this conclusion in two sentences to someone who was not in the room?"`,
    },
    {
      title: 'Advanced Mastery',
      subtitle: 'The highest-level frameworks used by true experts',
      paragraphs: [
        `At the mastery level, practitioners stop thinking in terms of individual analyses and start thinking in terms of systems. They see how this concept connects to adjacent ones — how a decision here creates constraints there, and how the whole picture evolves over time.`,
        `They also develop their own frameworks. Rather than applying someone else's methodology, they have internalized the principles deeply enough to construct the right approach for each novel situation. This is the hallmark of genuine expertise: adaptability grounded in first principles.`,
        `Finally, masters are distinguished by their ability to operate under uncertainty with confidence. They have calibrated intuition — they know when to trust their judgment and when to slow down and dig deeper. This calibration only comes from volume of practice combined with honest reflection.`,
      ],
      keyInsight: `Mastery is not knowing more — it is knowing which principles apply and why, in any situation you encounter.`,
    },
  ]
  return base.slice(0, count)
}

export default async function SessionPage({ params }: { params: Promise<{ missionId: string }> }) {
  const { missionId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: mission }, { data: profile }, { data: progress }] = await Promise.all([
    supabase.from('missions').select('*, skills(name)').eq('id', missionId).single(),
    supabase.from('profiles').select('onboarding_daily_minutes').eq('id', user.id).single(),
    supabase.from('user_skill_progress').select('streak_days').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(1).single(),
  ])

  if (!mission) notFound()

  const dailyMinutes = profile?.onboarding_daily_minutes ?? 30
  const streak = progress?.streak_days ?? 0

  // Check lesson cache (column may not exist yet — fail gracefully)
  let segments: LearningSegment[] | null = null
  try {
    const raw = (mission as Record<string, unknown>).cached_lesson
    if (Array.isArray(raw) && raw.length > 0) {
      segments = raw as LearningSegment[]
    }
  } catch { /* column doesn't exist yet */ }

  if (!segments) {
    segments = await generateSegments(mission, dailyMinutes)
    // Cache for next visit (best-effort)
    try {
      await supabase.from('missions').update({ cached_lesson: segments } as Record<string, unknown>).eq('id', missionId)
    } catch { /* column may not exist — add via SQL: ALTER TABLE missions ADD COLUMN cached_lesson jsonb */ }
  }

  return <SessionClient mission={mission} segments={segments} streak={streak} />
}
