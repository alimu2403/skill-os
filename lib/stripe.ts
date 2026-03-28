import Stripe from 'stripe'

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  return new Stripe(key, { apiVersion: '2026-03-25.dahlia' })
}

export const PLANS = {
  free: { sessionsPerDay: 3, skillsAllowed: 1, tier: 'free' as const },
  pro: {
    sessionsPerDay: Infinity,
    skillsAllowed: Infinity,
    tier: 'pro' as const,
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
  },
}

export async function createCheckoutSession(email: string, userId: string): Promise<string> {
  const stripe = getStripe()
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: PLANS.pro.priceId, quantity: 1 }],
    customer_email: email,
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    metadata: { userId },
  })
  return session.url!
}

export function getStripeClient(): Stripe {
  return getStripe()
}
