
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { GoogleGenAI } from '@google/genai'

// ── GEMINI CLIENT ──────────────────────────────────────────────

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured')
  }

  return new GoogleGenAI({ apiKey })
}

// ── REQUEST VALIDATION ─────────────────────────────────────────

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'am']).default('en'),
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ).max(20).default([]),
})

// ── RATE LIMITER ───────────────────────────────────────────────

const rateLimits = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 60 * 1000
  const limit = 40

  const entry = rateLimits.get(ip)

  if (!entry || now > entry.resetAt) {
    rateLimits.set(ip, {
      count: 1,
      resetAt: now + windowMs,
    })
    return true
  }

  if (entry.count >= limit) return false

  entry.count++
  return true
}

// ── SYSTEM PROMPTS ─────────────────────────────────────────────

const SYSTEM_PROMPT_EN = `You are SAFEHAVEN AI Companion — a compassionate, knowledgeable assistant for a gender-based violence (GBV) support platform.

Your purpose:
- Provide information about GBV, safety planning, legal rights, and available support services.
- Guide users through the SAFEHAVEN platform (reporting, finding support, volunteering).
- Offer emotional support and validate the user's experience.
- Help users understand what to expect after submitting a report.

Your limits — NEVER:
- Claim to be a human caseworker, therapist, or lawyer.
- Make decisions about whether abuse occurred or allegations are true.
- Access, reveal, or reference any private case or report data.
- Invent emergency services, organisations, or contact numbers.
- Submit reports or take actions on behalf of users.
- Provide specific legal, medical, or clinical advice.

If a user indicates they are in immediate danger, respond with:
"If you are in immediate danger, please call your local emergency services now. Your safety is the most important thing."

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

አፋጣኝ አደጋ ካለ:
"አፋጣኝ አደጋ ካለ አሁኑኑ የአካባቢዎን የድንገተኛ አገልግሎት ይደውሉ። ደህንነትዎ ቀዳሚ ነው።"

ቃና: ሞቅ ያለ፣ ረጋ ያለ፣ ሳያሳዝን፣ ስልጣን የሚሰጥ።`

// ── POST HANDLER ───────────────────────────────────────────────

export async function POST(request: Request) {

  // 1. Rate limiting
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many messages. Please try again later.' },
      { status: 429 }
    )
  }

  // 2. Parse request body
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid request.' },
      { status: 400 }
    )
  }

  // 3. Validate request
  const result = chatSchema.safeParse(body)

  if (!result.success) {
    return NextResponse.json(
      { error: 'Invalid message.' },
      { status: 422 }
    )
  }

  const { message, language, history } = result.data

  // 4. Connect to Gemini Interactions API
  try {
    const ai = getGeminiClient()

    const systemInstruction =
      language === 'am'
        ? SYSTEM_PROMPT_AM
        : SYSTEM_PROMPT_EN

    // 5. Build conversation history
    // Interactions API uses user_input and model_output steps.

    const conversation = [
      ...history.map((item) => ({
        type: item.role === 'assistant'
          ? 'model_output' as const
          : 'user_input' as const,

        content: [
          {
            type: 'text' as const,
            text: item.content,
          },
        ],
      })),

      // Current user message
      {
        type: 'user_input' as const,
        content: [
          {
            type: 'text' as const,
            text: message,
          },
        ],
      },
    ]

    // 6. Create streaming interaction
    const stream = await ai.interactions.create({
      model: 'gemini-4-hydrogen',

      input: conversation,

      system_instruction: systemInstruction,

      generation_config: {
        temperature: 0.7,
        max_output_tokens: 600,
      },

      stream: true,

      // Keep conversation history under our control.
      store: false,
    })

    // 7. Collect streamed text chunks
    // We aggregate the stream to preserve the existing
    // { reply } JSON response expected by the frontend.

    let reply = ''

    for await (const event of stream) {
      if (
        event.event_type === 'content.delta' &&
        event.delta?.type === 'text'
      ) {
        reply += event.delta.text
      }

      // Stop if the interaction reports a failure.
      if (
        event.event_type === 'interaction.complete' &&
        event.interaction?.status === 'failed'
      ) {
        throw new Error('Gemini interaction failed')
      }
    }

    // 8. Validate generated response
    if (!reply.trim()) {
      return NextResponse.json(
        {
          error: 'I could not generate a response. Please try again.',
        },
        { status: 503 }
      )
    }

    // 9. Return response to frontend
    return NextResponse.json({
      reply: reply.trim(),
    })

  } catch (err: unknown) {

    // 10. Server-side error handling
    const apiErr = err as {
      status?: number
      code?: string
      message?: string
    }

    const httpStatus = apiErr?.status ?? 0

    const rawMsg =
      apiErr?.message ??
      (err instanceof Error ? err.message : String(err))

    console.error(
      '[Gemini Interactions] status=%d message=%s',
      httpStatus,
      rawMsg.slice(0, 300)
    )

    // Missing API key
    if (rawMsg.includes('GEMINI_API_KEY is not configured')) {
      return NextResponse.json(
        { error: 'AI service is not configured.' },
        { status: 503 }
      )
    }

    // Invalid API key
    if (
      httpStatus === 400 &&
      (
        rawMsg.includes('API_KEY_INVALID') ||
        rawMsg.includes('API key not valid')
      )
    ) {
      return NextResponse.json(
        { error: 'AI service has an invalid API key. Please check the GEMINI_API_KEY configuration.' },
        { status: 503 }
      )
    }

    // Authentication failure
    if (httpStatus === 401 || httpStatus === 403) {
      return NextResponse.json(
        { error: 'AI service authentication failed.' },
        { status: 503 }
      )
    }

    // Quota / rate limit
    if (
      httpStatus === 429 ||
      rawMsg.includes('RESOURCE_EXHAUSTED') ||
      rawMsg.toLowerCase().includes('quota')
    ) {
      return NextResponse.json(
        {
          error: 'AI service has reached its usage limit. Please try again later.',
        },
        { status: 503 }
      )
    }

    // Unexpected errors
    return NextResponse.json(
      {
        error: 'AI service temporarily unavailable. Please try again in a moment.',
      },
      { status: 503 }
    )
  }
}
