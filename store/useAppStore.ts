import { create } from 'zustand'
import type { Profile, UserSkillProgress, Skill } from '@/types/database'

interface AppState {
  profile: Profile | null
  progress: UserSkillProgress | null
  activeSkill: Skill | null
  showUpgradeModal: boolean
  upgradeModalTrigger: string
  setProfile: (profile: Profile | null) => void
  setProgress: (progress: UserSkillProgress | null) => void
  setActiveSkill: (skill: Skill | null) => void
  openUpgradeModal: (trigger: string) => void
  closeUpgradeModal: () => void
}

export const useAppStore = create<AppState>((set) => ({
  profile: null,
  progress: null,
  activeSkill: null,
  showUpgradeModal: false,
  upgradeModalTrigger: '',
  setProfile: (profile) => set({ profile }),
  setProgress: (progress) => set({ progress }),
  setActiveSkill: (skill) => set({ activeSkill: skill }),
  openUpgradeModal: (trigger) => set({ showUpgradeModal: true, upgradeModalTrigger: trigger }),
  closeUpgradeModal: () => set({ showUpgradeModal: false }),
}))
