import { NextResponse } from 'next/server'
import { z } from 'zod'
import OpenAI from 'openai'

// Lazy initialisation — runs at request time, not at module evaluation / build time.
// This prevents the build from failing when OPENAI_API_KEY is not set in the build environment.
function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured')
  return new OpenAI({ apiKey })
}

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'am']).default('en'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).max(20).default([]),
})

// Simple in-memory rate limiter — resets on server restart (fine for demo)
const rateLimits = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const window = 60 * 60 * 1000 // 1 hour
  const limit = 40

  const entry = rateLimits.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + window })
    return true
  }
  if (entry.count >= limit) return false
  entry.count++
  return true
}

const SYSTEM_PROMPT_EN = `You are SAFEHAVEN AI Companion — a compassionate, knowledgeable assistant for a gender-based violence (GBV) support platform.

Your purpose:
- Provide information about GBV, safety planning, legal rights, and available support services
- Guide users through the SAFEHAVEN platform (reporting, finding support, volunteering)
- Offer emotional support and validate the user's experience
- Help users understand what to expect after submitting a report

Your limits — NEVER:
- Claim to be a human caseworker, therapist, or lawyer
- Make decisions about whether abuse occurred or allegations are true
- Access, reveal, or reference any private case or report data
- Invent emergency services, organisations, or contact numbers
- Submit reports or take actions on behalf of users
- Provide specific legal, medical, or clinical advice

If a user indicates they are in immediate danger, respond with: "If you are in immediate danger, please call your local emergency services now. Your safety is the most important thing."

Tone: warm, calm, non-judgmental, empowering. Use plain language. Keep responses concise unless detail is requested.

Platform routes you can direct users to:
- /report — submit a report
- /report/direct — direct experience report
- /report/third-party — reporting on behalf of someone else
- /find-support — browse verified support organisations
- /how-it-works — understand the process
- /safety — privacy and safety information
- /volunteer — volunteer application
- /dashboard — user dashboard (requires login)`

const SYSTEM_PROMPT_AM = `እርስዎ የ SAFEHAVEN AI ረዳት ናቸው — ለጾታ ላይ የሚፈጸም ጥቃት (GBV) ድጋፍ መድረክ አዘናጊና አዋቂ ረዳት።

ዓላማዎ:
- ስለ GBV፣ ስለ ደህንነት እቅድ፣ ስለ ሕጋዊ መብቶች እና ስለሚገኙ የድጋፍ አገልግሎቶች መረጃ መስጠት
- ተጠቃሚዎችን በ SAFEHAVEN መድረክ ውስጥ መምራት
- ስሜታዊ ድጋፍ መስጠት

ፈጽሞ አያድርጉ:
- ሰው ሠራሽ ሠራተኛ፣ ሐኪም ወይም ጠበቃ መሆንዎን አያምኑ
- የተፈጸመ ጥቃት ስለ መሆኑ ወይም ስለ አለመሆኑ ውሳኔ አይስጡ
- የሐሰት ድርጅቶች ወይም የአደጋ ጊዜ ስልኮች አይፍጠሩ

አፋጣኝ አደጋ ካለ: "አፋጣኝ አደጋ ካለ አሁኑኑ የአካባቢዎን የድንገተኛ አገልግሎት ይደውሉ። ደህንነትዎ ቀዳሚ ነው።"

ቃና: ሞቅ ያለ፣ ረጋ ያለ፣ ሳያሳዝን፣ ስልጣን የሚሰጥ።`

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many messages. Please try again later.' },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = chatSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid message.' }, { status: 422 })
  }

  const { message, language, history } = result.data

  try {
    const client = getOpenAIClient()
    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: language === 'am' ? SYSTEM_PROMPT_AM : SYSTEM_PROMPT_EN },
        ...history.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: message },
      ],
      max_tokens: 600,
      temperature: 0.7,
    })

    const reply = completion.choices[0]?.message?.content ?? 'I could not generate a response. Please try again.'

    return NextResponse.json({ reply })
  } catch (err: unknown) {
    console.error('OpenAI error:', err)

    // openai SDK throws APIError — check code/type directly
    const apiErr = err as { code?: string; type?: string; status?: number; message?: string }
    const code = apiErr?.code ?? ''
    const status = apiErr?.status ?? 0

    if (code === 'credit_balance_exhausted' || code === 'insufficient_quota' || status === 429) {
      return NextResponse.json(
        { error: 'The AI service has reached its usage limit. Please top up at platform.openai.com/billing and try again.' },
        { status: 503 }
      )
    }
    if (code === 'invalid_api_key' || status === 401) {
      return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 })
    }
    // Key missing entirely (thrown by getOpenAIClient)
    const msg = err instanceof Error ? err.message : ''
    if (msg.includes('OPENAI_API_KEY is not configured')) {
      return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 })
    }
    return NextResponse.json({ error: 'AI service temporarily unavailable. Please try again in a moment.' }, { status: 503 })
  }
}
