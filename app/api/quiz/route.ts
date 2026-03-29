import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { missionId } = await request.json()

  const { data: mission } = await supabase
    .from('missions')
    .select('*, skills(name)')
    .eq('id', missionId)
    .single()

  if (!mission) return NextResponse.json({ error: 'Mission not found' }, { status: 404 })

  const skillName = (mission.skills as { name: string } | null)?.name ?? 'this skill'

  // Prefer seeded questions from DB (flagship skills have 10 per pillar)
  if (mission.pillar_id) {
    const { data: seeded } = await supabase
      .from('quiz_questions')
      .select('question, options, correct_index, explanation')
      .eq('skill_id', mission.skill_id)
      .eq('pillar_id', mission.pillar_id)
      .order('sort_order')

    if (seeded && seeded.length >= 4) {
      // Shuffle and pick 4
      const shuffled = seeded.sort(() => Math.random() - 0.5).slice(0, 4)
      const questions = shuffled.map(q => ({
        question: q.question,
        options: q.options,
        correctIndex: q.correct_index,
        explanation: q.explanation,
      }))
      return NextResponse.json({ questions })
    }
  }

  // Fallback: generate via Claude for non-flagship skills
  let questions = null

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1800,
      messages: [{
        role: 'user',
        content: `Generate exactly 4 multiple choice questions to test understanding of this concept.

Skill: ${skillName}
Mission: ${mission.title}
Core concept: ${mission.core_concept}
Context: ${mission.description}

Requirements:
- Each question tests genuine understanding, not just definitions
- Each question has exactly 4 options
- Exactly one correct answer per question
- Include a 1-2 sentence explanation of why the correct answer is right
- Wrong options should be plausible but clearly incorrect on reflection

Return ONLY a valid JSON array. No markdown, no code fences, no extra text:
[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]`,
      }],
    })

    const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : '[]'
    try {
      questions = JSON.parse(raw)
    } catch {
      const match = raw.match(/\[[\s\S]*\]/)
      try { questions = match ? JSON.parse(match[0]) : null } catch { questions = null }
    }
  } catch {
    // API unavailable — use fallback questions
  }

  if (!questions?.length) {
    // Problem #10: use DB-stored fallback questions if available
    if (mission.fallback_questions?.length) {
      questions = mission.fallback_questions
    } else {
      questions = buildFallbackQuestions(mission.title, mission.core_concept, mission.description, skillName)
    }
  }

  return NextResponse.json({ questions })
}

function buildFallbackQuestions(title: string, coreConcept: string, description: string, skillName: string) {
  return [
    {
      question: `What is the core principle behind "${title}"?`,
      options: [
        coreConcept,
        `Maximising short-term output at the expense of long-term quality`,
        `Delegating all decisions to avoid personal accountability`,
        `Replicating industry averages without differentiation`,
      ],
      correctIndex: 0,
      explanation: `The mission centres on "${coreConcept}" — understanding this principle is the foundation for applying the skill correctly.`,
    },
    {
      question: `In the context of ${skillName}, when is this approach most valuable?`,
      options: [
        `When facing complex, high-stakes situations that require clear thinking`,
        `Only during initial onboarding and never again`,
        `Exclusively in large enterprise environments`,
        `When there is no time pressure or external feedback`,
      ],
      correctIndex: 0,
      explanation: `This approach adds the most value in complex, high-stakes situations where clear thinking and deliberate practice make a measurable difference.`,
    },
    {
      question: `Which of the following best describes what this mission expects you to demonstrate?`,
      options: [
        description.length > 120 ? description.substring(0, 120) + '…' : description,
        `Memorise a list of terminology without applying it`,
        `Observe an expert and take notes without practising yourself`,
        `Complete a template by filling in pre-defined blanks`,
      ],
      correctIndex: 0,
      explanation: `The mission asks you to actively apply the concept — passive observation or rote memorisation does not build the skill.`,
    },
    {
      question: `What distinguishes a top professional in ${skillName} from an average one?`,
      options: [
        `Deliberate, structured practice with feedback over 100–1000 hours`,
        `Having the right credentials without consistent practice`,
        `Working longer hours regardless of practice quality`,
        `Avoiding mistakes entirely by working only on familiar tasks`,
      ],
      correctIndex: 0,
      explanation: `Top performers in any skill reach their level through deliberate, structured practice with feedback — credentials and hours alone don't create mastery.`,
    },
  ]
}
