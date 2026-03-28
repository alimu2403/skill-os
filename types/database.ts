export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      skills: {
        Row: {
          id: string
          name: string
          category: string
          icon: string
          top_10_outcome: string
          top_1_outcome: string
          hours_to_top_10: number
          hours_to_top_1: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['skills']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['skills']['Insert']>
      }
      pillars: {
        Row: {
          id: string
          skill_id: string
          name: string
          sort_order: number
        }
        Insert: Omit<Database['public']['Tables']['pillars']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['pillars']['Insert']>
      }
      missions: {
        Row: {
          id: string
          skill_id: string
          pillar_id: string | null
          title: string
          type: 'Analysis' | 'Build' | 'Create' | 'Pitch' | 'Audit' | 'Deconstruct'
          difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Boss'
          description: string
          output_requirement: string
          core_concept: string
          xp_reward: number
          estimated_minutes: number
          min_hours_required: number
          is_boss_battle: boolean
          sort_order: number
          fallback_questions: Array<{
            question: string
            options: string[]
            correctIndex: number
            explanation: string
          }> | null
        }
        Insert: Omit<Database['public']['Tables']['missions']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['missions']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          email: string
          onboarding_goal: 'income' | 'startup' | 'career' | 'mastery' | null
          onboarding_daily_minutes: number | null
          onboarding_experience_level: number | null
          onboarding_completed: boolean
          active_skill_id: string | null
          subscription_tier: 'free' | 'pro'
          stripe_customer_id: string | null
          created_at: string
        }
        Insert: Pick<Database['public']['Tables']['profiles']['Row'], 'id' | 'email'>
        Update: Partial<Omit<Database['public']['Tables']['profiles']['Row'], 'id'>>
      }
      user_skill_progress: {
        Row: {
          id: string
          user_id: string
          skill_id: string
          total_hours: number
          total_sessions: number
          streak_days: number
          last_session_date: string | null
          pillar_scores: Record<string, number>
          dimension_scores: {
            accuracy: number
            speed: number
            decision_quality: number
            output_clarity: number
            depth: number
            consistency: number
          }
          avg_score_last5: number
          rank_gate_passed: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['user_skill_progress']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['user_skill_progress']['Insert']>
      }
      sessions: {
        Row: {
          id: string
          user_id: string
          mission_id: string | null
          skill_id: string | null
          started_at: string
          completed_at: string | null
          duration_seconds: number | null
          user_output: string | null
          ai_feedback: string | null
          score: number | null
          xp_earned: number | null
          dimension_scores: Json | null
          feedback_rating: boolean | null
          next_review_at: string | null
          review_interval_days: number | null
          review_quality: number | null
          pillar_id: string | null
        }
        Insert: Omit<Database['public']['Tables']['sessions']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['sessions']['Insert']>
      }
      quiz_questions: {
        Row: {
          id: string
          skill_id: string
          pillar_id: string | null
          mission_id: string | null
          question: string
          options: string[]
          correct_index: number
          explanation: string
          bloom_level: 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create'
          difficulty: 'Foundational' | 'Intermediate' | 'Advanced'
          spaced_rep_interval: number
          sort_order: number
        }
        Insert: Omit<Database['public']['Tables']['quiz_questions']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['quiz_questions']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// Convenience types
export type Skill = Database['public']['Tables']['skills']['Row']
export type Pillar = Database['public']['Tables']['pillars']['Row']
export type Mission = Database['public']['Tables']['missions']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type UserSkillProgress = Database['public']['Tables']['user_skill_progress']['Row']
export type Session = Database['public']['Tables']['sessions']['Row']
export type QuizQuestion = Database['public']['Tables']['quiz_questions']['Row']
