import { NextResponse } from 'next/server'
import { z } from 'zod'
import { GoogleGenAI } from '@google/genai'


function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured')
  return new GoogleGenAI({ apiKey })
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
  const windowMs = 60 * 60 * 1000 // 1 hour
  const limit = 40

  const entry = rateLimits.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + windowMs })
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

type GeminiTurn = { role: 'user' | 'model'; parts: { text: string }[] }

/**
 * Build a Gemini-valid `contents` array:
 *  - drops empty messages (empty text parts cause 400 INVALID_ARGUMENT)
 *  - drops leading assistant turns (e.g. a UI greeting) so the first turn is 'user'
 *  - merges consecutive same-role turns so roles strictly alternate
 *  - always ends with the new user message (3.5 Flash-Lite rejects a final 'model' turn)
 */
function buildContents(
  history: { role: 'user' | 'assistant'; content: string }[],
  message: string
): GeminiTurn[] {
  const contents: GeminiTurn[] = []

  const all = [...history, { role: 'user' as const, content: message }]

  for (const m of all) {
    const text = m.content.trim()
    if (!text) continue

    const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user'

    if (contents.length === 0 && role === 'model') continue

    const last = contents[contents.length - 1]
    if (last && last.role === role) {
      last.parts[0].text += '\n\n' + text
    } else {
      contents.push({ role, parts: [{ text }] })
    }
  }

  return contents
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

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

  // Declared outside the try so the catch block can log its shape
  const contents = buildContents(history, message)

  try {
    const ai = getGeminiClient()

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents,
      config: {
        systemInstruction: language === 'am' ? SYSTEM_PROMPT_AM : SYSTEM_PROMPT_EN,
        maxOutputTokens: 600,
        temperature: 0.7,
        // No thinkingConfig: Gemini 3.x models use `thinkingLevel` (not `thinkingBudget`),
        // and 3.5 Flash-Lite already defaults to MINIMAL thinking, which suits fast chat.
        // To set it explicitly: import { ThinkingLevel } from '@google/genai' and use
        // thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
      },
    })

    const reply = response.text ?? 'I could not generate a response. Please try again.'

    return NextResponse.json({ reply })

  } catch (err: unknown) {
    // Log the actual error details server-side for diagnosis (never exposed to client)
    const apiErr = err as { status?: number; code?: string; message?: string }
    const httpStatus = apiErr?.status ?? 0
    const rawMsg = apiErr?.message ?? (err instanceof Error ? err.message : String(err))

    console.error(
      '[Gemini] status=%d message=%s turns=%j',
      httpStatus,
      rawMsg.slice(0, 500),
      contents.map(c => `${c.role}:${c.parts[0].text.length}`)
    )

    // Key not configured locally
    if (rawMsg.includes('GEMINI_API_KEY is not configured')) {
      return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 })
    }

    // API key invalid — Gemini returns 400 with INVALID_ARGUMENT / API_KEY_INVALID
    if (
      httpStatus === 400 &&
      (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('API key not valid'))
    ) {
      return NextResponse.json(
        { error: 'AI service has an invalid API key. Please check the GEMINI_API_KEY configuration.' },
        { status: 503 }
      )
    }

    // Unauthenticated / forbidden
    if (httpStatus === 401 || httpStatus === 403) {
      return NextResponse.json({ error: 'AI service authentication failed.' }, { status: 503 })
    }

    // Quota / rate limit
    if (
      httpStatus === 429 ||
      rawMsg.includes('RESOURCE_EXHAUSTED') ||
      rawMsg.includes('quota')
    ) {
      return NextResponse.json(
        { error: 'AI service has reached its usage limit. Please try again later.' },
        { status: 503 }
      )
    }

    // Unexpected error — return 503, never 500, to avoid leaking stack traces
    return NextResponse.json(
      { error: 'AI service temporarily unavailable. Please try again in a moment.' },
      { status: 503 }
    )
  }
}