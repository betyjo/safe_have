import { NextResponse } from 'next/server'
import { z } from 'zod'
import { GoogleGenAI } from '@google/genai'

// Lazy initialisation — runs at request time, never at module evaluation / build time.
// Prevents build failure when GEMINI_API_KEY is absent in the CI/build environment.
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
    const ai = getGeminiClient()

    // Build conversation history in Gemini's Content format.
    // Gemini uses 'model' for assistant turns (not 'assistant').
    const contents = history.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))

    // Add the new user message
    contents.push({ role: 'user', parts: [{ text: message }] })

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents,
      config: {
        systemInstruction: language === 'am' ? SYSTEM_PROMPT_AM : SYSTEM_PROMPT_EN,
        maxOutputTokens: 600,
        temperature: 0.7,
      },
    })

    const reply = response.text ?? 'I could not generate a response. Please try again.'

    return NextResponse.json({ reply })

  } catch (err: unknown) {
    console.error('Gemini error:', JSON.stringify(err, Object.getOwnPropertyNames(err as object)))

    const apiErr = err as { status?: number; code?: string; message?: string }
    const httpStatus = apiErr?.status ?? 0
    const code = apiErr?.code ?? ''
    const msg = err instanceof Error ? err.message : String(err)

    if (msg.includes('GEMINI_API_KEY is not configured')) {
      return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 })
    }
    if (httpStatus === 400 || msg.includes('API_KEY_INVALID') || code === 'API_KEY_INVALID') {
      return NextResponse.json({ error: 'AI service has an invalid API key. Please check configuration.' }, { status: 503 })
    }
    if (httpStatus === 401 || msg.toLowerCase().includes('api key')) {
      return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 })
    }
    if (httpStatus === 429 || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED') || code === 'RESOURCE_EXHAUSTED') {
      return NextResponse.json(
        { error: 'AI service has reached its usage limit. Please try again later.' },
        { status: 503 }
      )
    }
    return NextResponse.json(
      { error: 'AI service temporarily unavailable. Please try again in a moment.' },
      { status: 503 }
    )
  }
}
