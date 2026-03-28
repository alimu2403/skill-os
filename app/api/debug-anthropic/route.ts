import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function GET() {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return NextResponse.json({ error: 'ANTHROPIC_API_KEY not set in .env.local' })

  const keyPreview = key.substring(0, 20) + '...'

  try {
    const anthropic = new Anthropic({ apiKey: key })
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'Hi' }],
    })
    return NextResponse.json({
      status: 'OK',
      key_preview: keyPreview,
      model: 'claude-sonnet-4-6',
      response_id: response.id,
    })
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string; error?: unknown }
    return NextResponse.json({
      status: 'ERROR',
      key_preview: keyPreview,
      http_status: e.status,
      message: e.message,
      detail: e.error,
    })
  }
}
