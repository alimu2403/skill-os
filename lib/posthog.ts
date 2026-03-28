import { PostHog } from 'posthog-node'

let _posthog: PostHog | null = null
export function getPosthogServer(): PostHog | null {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return null
  if (!_posthog) {
    _posthog = new PostHog(key, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      flushAt: 1,
    })
  }
  return _posthog
}

export const POSTHOG_EVENTS = {
  ONBOARDING_STEP_COMPLETED: 'onboarding_step_completed',
  SKILL_SELECTED: 'skill_selected',
  SESSION_STARTED: 'session_started',
  SESSION_COMPLETED: 'session_completed',
  SESSION_ABANDONED: 'session_abandoned',
  RANK_ACHIEVED: 'rank_achieved',
  FEEDBACK_RATED: 'feedback_rated',
  UPGRADE_PROMPT_SHOWN: 'upgrade_prompt_shown',
  UPGRADE_COMPLETED: 'upgrade_completed',
} as const
