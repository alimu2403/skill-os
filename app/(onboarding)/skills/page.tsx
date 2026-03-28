'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Skill } from '@/types/database'

const CATEGORIES = ['All', 'Technology', 'Business', 'Finance', 'Marketing', 'Leadership', 'Creative'] as const
type Category = typeof CATEGORIES[number]

export default function SkillsPage() {
  const router = useRouter()
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category>('All')
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null)
  const [saving, setSaving] = useState(false)
  const [isOnboarded, setIsOnboarded] = useState(false)
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null)
  const [experienceLevel, setExperienceLevel] = useState<number>(0)

  useEffect(() => {
    async function loadSkills() {
      const supabase = createClient()

      // Check if user is already onboarded
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed, active_skill_id, onboarding_experience_level')
          .eq('id', user.id)
          .single()
        if (profile?.onboarding_completed) setIsOnboarded(true)
        if (profile?.active_skill_id) setActiveSkillId(profile.active_skill_id)
        if (profile?.onboarding_experience_level != null) setExperienceLevel(profile.onboarding_experience_level)
      }

      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('name')

      if (error) {
        setLoadError(error.message)
      } else if (data) {
        setSkills(data)
      }
      setLoading(false)
    }
    loadSkills()
  }, [])

  const filteredSkills = activeCategory === 'All'
    ? skills
    : skills.filter(s => s.category === activeCategory)

  async function handleBeginPath() {
    if (!selectedSkill) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      await supabase
        .from('profiles')
        .update({
          active_skill_id: selectedSkill.id,
          onboarding_completed: true,
        })
        .eq('id', user.id)

      // For new skill selections: go straight to first mission (immediate value)
      // For returning users switching skills: go to dashboard
      if (!isOnboarded) {
        let targetMission: { id: string } | null = null

        if (experienceLevel >= 2) {
          // Working knowledge or above: start at first Intermediate mission
          const { data: intermediateMission } = await supabase
            .from('missions')
            .select('id')
            .eq('skill_id', selectedSkill.id)
            .eq('difficulty', 'Intermediate')
            .order('sort_order', { ascending: true })
            .limit(1)
            .single()
          targetMission = intermediateMission
        }

        if (!targetMission) {
          // Beginner or Some Exposure: start at first Foundational mission
          const { data: firstMission } = await supabase
            .from('missions')
            .select('id')
            .eq('skill_id', selectedSkill.id)
            .eq('min_hours_required', 0)
            .order('sort_order', { ascending: true })
            .limit(1)
            .single()
          targetMission = firstMission
        }

        setSaving(false)
        if (targetMission) {
          router.push(`/session/${targetMission.id}`)
          return
        }
      }
    }

    setSaving(false)
    router.push('/dashboard')
  }

  return (
    <div
      className="min-h-screen pb-32"
      style={{ backgroundColor: '#F7F5F0' }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 px-6 pt-8 pb-6"
        style={{
          backgroundColor: 'rgba(247,245,240,0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(228,224,216,0.6)',
        }}
      >
        <div className="max-w-[900px] mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="text-lg" style={{ color: '#C9A84C' }}>◈</span>
              <span
                className="text-base font-semibold"
                style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}
              >
                Skill OS
              </span>
            </div>
            <a
              href="/dashboard"
              style={{
                fontFamily: 'DM Sans, sans-serif', fontSize: 13, fontWeight: 500,
                color: '#6B6560', textDecoration: 'none',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              ← Dashboard
            </a>
          </div>

          <h1
            className="text-3xl font-semibold mb-1"
            style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}
          >
            {isOnboarded ? 'Begin a new skill journey' : 'Choose your skill'}
          </h1>
          <p className="text-sm mb-6" style={{ color: '#6B6560' }}>
            {isOnboarded
              ? 'Your progress is saved independently for each skill.'
              : 'Pick one to master. You can always add more later.'}
          </p>

          {/* Category filter pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-4 py-1.5 rounded-full text-xs font-medium transition-all"
                style={
                  activeCategory === cat
                    ? { backgroundColor: '#C9A84C', color: '#141210', fontWeight: 600 }
                    : { backgroundColor: '#F0EDE8', color: '#6B6560' }
                }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills grid */}
      <div className="px-6">
        <div className="max-w-[900px] mx-auto">
          {loading ? (
            <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[16px] border h-[180px] animate-pulse"
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#E4E0D8' }}
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="text-center py-16">
              <p className="text-sm font-semibold mb-1" style={{ color: '#9B2335' }}>
                Failed to load skills
              </p>
              <p className="text-xs" style={{ color: '#A8A39D' }}>{loadError}</p>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm" style={{ color: '#A8A39D' }}>
                No skills in this category yet.
              </p>
            </div>
          ) : (
            <motion.div
              className="grid gap-4"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {filteredSkills.map((skill, index) => {
                const isSelected = selectedSkill?.id === skill.id
                const isCurrent = skill.id === activeSkillId && !isSelected

                return (
                  <motion.button
                    key={skill.id}
                    onClick={() => setSelectedSkill(isSelected ? null : skill)}
                    className="rounded-[16px] border p-5 text-left flex flex-col transition-all"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'rgba(240,228,188,0.2)',
                            borderColor: '#C9A84C',
                            boxShadow: '0 0 0 2px rgba(201,168,76,0.2)',
                          }
                        : isCurrent
                          ? {
                              backgroundColor: '#FAFAF8',
                              borderColor: '#141210',
                            }
                          : {
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E4E0D8',
                            }
                    }
                    onMouseEnter={e => {
                      if (!isSelected) {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = '#D0CAC0'
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isSelected) {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = '#E4E0D8'
                      }
                    }}
                  >
                    {/* Top row: icon + category badge */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                        style={{ backgroundColor: 'rgba(201,168,76,0.15)' }}
                      >
                        {skill.icon}
                      </div>
                      <div className="flex items-center gap-2">
                        {isCurrent && (
                          <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full"
                            style={{ backgroundColor: '#141210', color: '#FFFFFF' }}>
                            Active
                          </span>
                        )}
                      <span
                        className="text-[10px] font-semibold uppercase tracking-widest px-2 py-1 rounded-full"
                        style={{
                          backgroundColor: '#F0EDE8',
                          color: '#6B6560',
                        }}
                      >
                        {skill.category}
                      </span>
                      </div>
                    </div>

                    {/* Middle: name + outcome */}
                    <div className="flex-1 mb-4">
                      <h3
                        className="text-base font-semibold mb-1 leading-snug"
                        style={{ fontFamily: 'Playfair Display, serif', color: '#141210' }}
                      >
                        {skill.name}
                      </h3>
                      <p className="text-xs leading-relaxed" style={{ color: '#6B6560' }}>
                        {skill.top_10_outcome}
                      </p>
                    </div>

                    {/* Bottom: hours stats */}
                    <div
                      className="flex items-center gap-3 pt-3 text-xs"
                      style={{ borderTop: '1px solid #E4E0D8' }}
                    >
                      <span style={{ color: '#C9A84C' }} className="font-medium">
                        {skill.hours_to_top_10}h to Top 10%
                      </span>
                      <span style={{ color: '#D0CAC0' }}>|</span>
                      <span style={{ color: '#A8A39D' }}>
                        {skill.hours_to_top_1}h to Top 1%
                      </span>
                    </div>
                  </motion.button>
                )
              })}
            </motion.div>
          )}
        </div>
      </div>

      {/* Sticky bottom bar */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-20"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div
              className="px-6 py-4 border-t"
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E4E0D8',
                boxShadow: '0 -4px 32px rgba(20,18,16,0.08)',
              }}
            >
              <div className="max-w-[900px] mx-auto flex items-center justify-between gap-4">
                {/* Selected skill preview */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0"
                    style={{ backgroundColor: 'rgba(201,168,76,0.15)' }}
                  >
                    {selectedSkill.icon}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: '#141210' }}
                    >
                      {selectedSkill.name}
                    </p>
                    <p className="text-xs" style={{ color: '#A8A39D' }}>
                      {selectedSkill.hours_to_top_10}h to Top 10%
                    </p>
                  </div>
                </div>

                {/* CTA */}
                <button
                  onClick={handleBeginPath}
                  disabled={saving}
                  className="flex-shrink-0 px-7 py-3 rounded-[12px] font-semibold text-sm transition-all disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(135deg, #C9A84C, #E8C060, #C9A84C)',
                    color: '#141210',
                    boxShadow: '0 2px 16px rgba(201,168,76,0.35)',
                  }}
                >
                  {saving
                    ? 'Starting…'
                    : selectedSkill?.id === activeSkillId
                      ? 'Continue this skill →'
                      : isOnboarded
                        ? 'Begin this skill →'
                        : 'Begin path →'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
