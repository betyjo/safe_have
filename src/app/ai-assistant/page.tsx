'use client'

import { useState, useRef, useEffect, type FormEvent } from 'react'

type Language = 'en' | 'am'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const QUICK_PROMPTS: Record<Language, string[]> = {
  en: [
    'How do I report abuse?',
    'What support services are available?',
    'What are my legal rights?',
    'What happens after I submit a report?',
    'How do I keep myself safe online?',
  ],
  am: [
    'ጥቃትን እንዴት ሪፖርት አደርጋለሁ?',
    'ምን ዓይነት ድጋፍ አገልግሎቶች አሉ?',
    'ሕጋዊ መብቶቼ ምንድናቸው?',
    'ሪፖርት ካቀረብኩ በኋላ ምን ይሆናል?',
    'እንዴት ደህንነቴን እጠብቃለሁ?',
  ],
}

const UI: Record<Language, Record<string, string>> = {
  en: {
    title: 'SAFEHAVEN AI',
    subtitle: 'Compassionate guidance, available 24/7',
    disclaimer: 'This AI provides information and guidance only. For emergencies, call your local emergency services immediately.',
    placeholder: 'Ask anything about support, reporting, or your rights…',
    send: 'Send',
    thinking: 'Thinking…',
    langLabel: 'EN',
    langAlt: 'AM',
    welcome: `Hello. I'm the SAFEHAVEN AI Companion.

I can help you with:
• Understanding how to report abuse safely
• Finding verified support services
• Explaining your legal rights
• Guiding you through the SAFEHAVEN platform

I am not a caseworker or therapist, and I cannot access any private case data. For immediate danger, please call emergency services.

How can I help you today?`,
  },
  am: {
    title: 'SAFEHAVEN AI',
    subtitle: 'ሁልጊዜ የሚገኝ ሞቅ ያለ ምሪት',
    disclaimer: 'ይህ AI መረጃ እና ምሪት ብቻ ይሰጣል። ለድንገተኛ ሁኔታ የአካባቢዎን የድንገተኛ አገልግሎት ይደውሉ።',
    placeholder: 'ስለ ድጋፍ፣ ሪፖርት ወይም መብቶችዎ ይጠይቁ…',
    send: 'ላክ',
    thinking: 'በማሰብ ላይ…',
    langLabel: 'AM',
    langAlt: 'EN',
    welcome: `ሰላም። እኔ የ SAFEHAVEN AI ረዳት ነኝ።

የምረዳዎ ጉዳዮች:
• ጥቃትን ደህንነቱ ተጠብቆ እንዴት ሪፖርት ማድረግ እንደሚቻል
• የተረጋገጡ የድጋፍ አገልግሎቶችን ማግኘት
• የሕጋዊ መብቶችዎን ማብራሪያ
• በ SAFEHAVEN መድረክ ውስጥ ማስስ

እኔ ሠራተኛ ወይም ሐኪም አይደለሁም። ለፍጹም አደጋ፣ አፋጣኝ አገልግሎቶችን ይደውሉ።

ዛሬ እንዴት ልረዳዎ እችላለሁ?`,
  },
}

export default function AIAssistantPage() {
  const [lang, setLang] = useState<Language>('en')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const t = UI[lang]

  // Show welcome message on mount / language change
  useEffect(() => {
    setMessages([{ role: 'assistant', content: t.welcome }])
  }, [lang])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setError('')
    const userMsg: Message = { role: 'user', content: text.trim() }
    const history = messages.filter(m => m.content !== t.welcome)
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.trim(),
          language: lang,
          history: [...history, userMsg].slice(-16),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
      }
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    sendMessage(input)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <main className="flex-1 flex flex-col bg-[#07100C]" style={{ height: 'calc(100vh - 64px)' }}>

      {/* Header */}
      <div className="border-b border-[#1e4a30] bg-[#07100C]/95 backdrop-blur-md px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="text-xl font-black tracking-widest text-[#20D879]"
                style={{ textShadow: '0 0 20px rgba(32,216,121,0.4)' }}
              >
                ✦ {t.title}
              </span>
              <span className="w-2 h-2 rounded-full bg-[#20D879] animate-pulse" />
            </div>
            <p className="text-xs text-[#4a7a5e] mt-0.5">{t.subtitle}</p>
          </div>

          {/* Language toggle */}
          <button
            onClick={() => setLang(l => l === 'en' ? 'am' : 'en')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1e4a30] hover:border-[#20D879] text-[#7BC99A] hover:text-[#20D879] text-xs font-semibold transition-all"
          >
            <span>{t.langLabel}</span>
            <span className="text-[#2d5a3d]">/</span>
            <span className="text-[#2d5a3d]">{t.langAlt}</span>
          </button>
        </div>

        {/* Disclaimer */}
        <div className="max-w-3xl mx-auto mt-3">
          <div className="px-3 py-2 rounded-lg bg-[#ff4d4d]/10 border border-[#ff4d4d]/20 text-xs text-[#ff9999]">
            ⚠ {t.disclaimer}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full border border-[#20D879] flex items-center justify-center text-[#20D879] text-xs font-bold flex-shrink-0 mr-3 mt-1"
                  style={{ boxShadow: '0 0 8px rgba(32,216,121,0.2)' }}
                >
                  ✦
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#20D879] text-[#07100C] font-medium rounded-br-sm'
                    : 'bg-[#10291B] border border-[#1e4a30] text-[#E8FFF3] rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full border border-[#20D879] flex items-center justify-center text-[#20D879] text-xs font-bold flex-shrink-0 mr-3 mt-1">
                ✦
              </div>
              <div className="bg-[#10291B] border border-[#1e4a30] rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#20D879] opacity-60"
                    style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
                  />
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="text-center">
              <span className="inline-block px-4 py-2 rounded-lg bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 text-[#ff9999] text-sm">
                {error}
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <div className="max-w-3xl mx-auto flex flex-wrap gap-2">
            {QUICK_PROMPTS[lang].map(prompt => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                disabled={loading}
                className="px-3 py-1.5 rounded-full border border-[#1e4a30] text-[#7BC99A] hover:border-[#20D879] hover:text-[#20D879] text-xs transition-all disabled:opacity-40"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-[#1e4a30] bg-[#07100C] px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.placeholder}
                rows={1}
                disabled={loading}
                className="w-full bg-[#10291B] border border-[#1e4a30] focus:border-[#20D879] rounded-xl px-4 py-3 text-sm text-[#E8FFF3] placeholder-[#2d5a3d] resize-none outline-none transition-colors disabled:opacity-50"
                style={{ minHeight: '48px', maxHeight: '140px' }}
                onInput={e => {
                  const el = e.currentTarget
                  el.style.height = 'auto'
                  el.style.height = `${Math.min(el.scrollHeight, 140)}px`
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex-shrink-0 h-12 w-12 rounded-xl bg-[#20D879] hover:bg-[#A4FFD0] text-[#07100C] font-bold transition-all shadow-[0_0_12px_rgba(32,216,121,0.25)] disabled:opacity-40 disabled:shadow-none flex items-center justify-center"
              aria-label={t.send}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
          <p className="text-center text-[#2d5a3d] text-xs mt-2">
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

    </main>
  )
}
