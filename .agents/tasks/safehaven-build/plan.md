# SAFEHAVEN Full Build — Implementation Plan

> This plan supersedes the earlier partial plan. It is grounded in the actual codebase state as of the exploration pass and covers all eleven phases requested.

## Codebase State Summary

**Already implemented and functional:**
- `src/app/layout.tsx` — root layout with Navbar + Footer (old blue theme)
- `src/components/layout/Navbar.tsx` — full responsive navbar (old blue theme)
- `src/components/layout/Footer.tsx` — full footer (old dark-gray theme)
- `src/components/layout/QuickExit.tsx` — Quick Exit button
- `src/components/ui/` — Button, Card, Badge, Input, Textarea, Alert, LoadingSpinner, EmptyState (all old blue/gray theme)
- `src/app/page.tsx` — full home page (old blue theme)
- `src/app/find-support/page.tsx` — async server component, awaits searchParams ✅
- `src/app/organizations/page.tsx` — same pattern ✅
- `src/app/safety/page.tsx`, `rebuild/page.tsx`, `about/page.tsx`, `how-it-works/page.tsx`, `donate/page.tsx`, `contact/page.tsx` — all exist
- `src/app/report/page.tsx`, `report/direct/page.tsx`, `report/third-party/page.tsx` — full 5-step form
- `src/app/api/reports/route.ts` — rate-limited POST with Zod ✅
- `src/app/report-problem/page.tsx` + `api/problem-reports/route.ts` ✅
- `src/app/volunteer/page.tsx` + `api/volunteer/route.ts` ✅
- `src/app/(auth)/login`, `signup`, `forgot-password`, `reset-password` — all exist as client components
- `src/app/api/auth/login/route.ts`, `signup/route.ts` ✅
- `src/app/auth/callback/route.ts` ✅
- `src/app/logout/route.ts` ✅
- `src/lib/auth/index.ts` — `requireAuth()`, `requireRole()`, `getUserRole()` ✅
- `src/lib/validations/index.ts` — Zod schemas ✅
- `src/types/index.ts` — full type definitions ✅
- `src/app/(dashboard)/layout.tsx` — role-based sidebar ✅
- `src/app/(dashboard)/` — overview, page (redirector), incoming, cases, referrals, reports, request-support, settings, services, audit, users, providers ✅
- `src/app/(dashboard)/admin/page.tsx`, `admin/volunteers/page.tsx`, `admin/problem-reports/page.tsx` ✅
- `src/app/(dashboard)/opportunities/page.tsx` — placeholder ("coming soon") ⚠️
- DB migrations in `supabase/migrations/` for volunteer_applications + problem_reports ✅

**Missing / needs to be built:**
1. Design system: globals.css neon green dark theme + all UI component re-skins
2. `src/components/layout/HeroBackground.tsx` — SVG/CSS hero illustration
3. Home page rebuild with HeroBackground + neon green design
4. All existing pages re-skinned to dark neon green theme
5. `src/lib/i18n/` — EN + Amharic translations, useTranslations hook, getTranslations
6. `src/components/layout/LanguageSwitcher.tsx`
7. Translation keys applied to Navbar, Footer, home hero, report forms, find-support
8. Volunteer dashboard `opportunities/page.tsx` — rebuild from placeholder with real data
9. AI Assistant: `src/lib/ai/`, `src/app/api/ai/chat/route.ts`, `src/app/ai-assistant/page.tsx`, `src/components/ai/ChatInterface.tsx`
10. DB migrations for AI tables (knowledge_documents, knowledge_embeddings, ai_conversations)
11. `src/lib/ai/seed-knowledge.ts` — knowledge documents
12. `npm run build` clean

---

## Phase 1 — Design System (Neon Green Dark Theme)

- [ ] 1. **Update globals.css with the dark neon palette and body styles.**
      Add all CSS custom properties inside `@theme inline {}` and set dark background/text on `body`. Do NOT change the `@import "tailwindcss";` line.
      Files: `src/app/globals.css`
      Add inside `@theme inline {}`:
      ```
      --color-bg-base: #07100C;
      --color-bg-surface: #10291B;
      --color-bg-elevated: #163522;
      --color-accent: #20D879;
      --color-accent-light: #A4FFD0;
      --color-accent-dim: #0d6e3a;
      --color-text-primary: #E8FFF3;
      --color-text-secondary: #7BC99A;
      --color-text-muted: #4a7a5e;
      --color-border: #1e4a30;
      --color-border-accent: #20D879;
      --color-danger: #ff4d4d;
      --color-warning: #f59e0b;
      --color-success: #20D879;
      ```
      Then update `:root` and `body`:
      ```css
      :root {
        --background: #07100C;
        --foreground: #E8FFF3;
      }
      body {
        background: var(--color-bg-base);
        color: var(--color-text-primary);
        font-family: 'Inter', system-ui, sans-serif;
      }
      ```
      Remove the `@media (prefers-color-scheme: dark)` block — the site is always dark.
      Verify: `npm run build` — no CSS errors.

- [ ] 2. **Re-skin UI components to the neon green theme.**
      Rewrite the visual styles in all five component files to use `var(--color-*)` tokens. Keep all prop interfaces and logic identical.
      Files:
      - `src/components/ui/Button.tsx` — primary: `bg-[var(--color-accent)] text-black shadow-[0_0_12px_var(--color-accent)]`; secondary: `border border-[var(--color-accent)] text-[var(--color-accent)] bg-transparent hover:bg-[var(--color-bg-elevated)]`; danger: `bg-[var(--color-danger)] text-white`; ghost: `hover:bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)]`
      - `src/components/ui/Card.tsx` — `bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-xl backdrop-blur-sm`
      - `src/components/ui/Badge.tsx` — success/default/warning/danger/info variants updated to use CSS vars
      - `src/components/ui/Input.tsx` — `bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-[var(--color-text-primary)] focus:ring-[var(--color-accent)]`; label: `text-[var(--color-text-secondary)]`
      - `src/components/ui/Alert.tsx` — keep variant structure, update colors: info uses accent-dim bg, warning uses warning, etc.
      - `src/components/ui/LoadingSpinner.tsx` — `text-[var(--color-accent)]`
      - `src/components/ui/EmptyState.tsx` — `text-[var(--color-text-muted)]`; title `text-[var(--color-text-primary)]`
      Verify: `npm run build` — no TypeScript errors.

- [ ] 3. **Create HeroBackground.tsx — pure SVG/CSS futuristic hero illustration.**
      This is a purely decorative component (no external images). Use inline SVG with:
      - Dark background rect `#07100C`
      - Female silhouette path in `#163522`
      - 15–20 `<circle>` nodes in neon green `#20D879` at various `opacity` values
      - 10–15 `<line>` elements connecting nodes (particle network), `stroke="#20D879"` `strokeOpacity="0.25"`
      - A radial gradient `#20D87940` to `transparent` behind the silhouette
      - `<animate>` or CSS `@keyframes` for a gentle pulse on the glow
      File: `src/components/layout/HeroBackground.tsx`
      Export as `export function HeroBackground()`. It must be a server component (no `'use client'`).
      Verify: `npm run build` — no errors; component can be imported.

- [ ] 4. **Re-skin Navbar and Footer to dark neon theme.**
      Files:
      - `src/components/layout/Navbar.tsx` — `bg-[var(--color-bg-surface)] border-b border-[var(--color-border)]`; logo "SAFEHAVEN" in `text-[var(--color-accent)] font-black tracking-widest`; nav links `text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]`; active link `text-[var(--color-accent)]`; "Report Abuse" CTA `bg-[var(--color-danger)]`; add "AI Assistant" link pointing to `/ai-assistant`; keep existing logic/props intact
      - `src/components/layout/Footer.tsx` — `bg-[var(--color-bg-surface)] border-t border-[var(--color-border)]`; logo in `text-[var(--color-accent)]`; links in `text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]`; add AI Assistant link in Platform column
      Verify: `npm run build` — no errors.

- [ ] 5. **Update root layout metadata and classes.**
      File: `src/app/layout.tsx`
      - Set `lang="en"` on `<html>` (keep existing)
      - Add `className="bg-[#07100C]"` to `<html>` and `className="min-h-full flex flex-col bg-[var(--color-bg-base)] text-[var(--color-text-primary)]"` to `<body>`
      - Update `metadata.description` to reflect the multilingual/AI-enhanced platform
      Verify: `npm run build` — clean.

---

## Phase 2 — Public Pages (Dark Futuristic Theme)

- [ ] 6. **Rebuild home page with HeroBackground and neon green design.**
      File: `src/app/page.tsx`
      - Full-screen hero section: `relative min-h-screen flex items-center justify-center`; `<HeroBackground />` as absolute fill background; overlay `z-10` with "SAFEHAVEN" in `text-[var(--color-accent)] text-6xl font-black tracking-widest`; tagline in `text-[var(--color-text-secondary)]`
      - Three CTA cards (Report Abuse, Find Support, Rebuild Independence) using the re-skinned `<Card>` component with neon border glow on hover
      - AI Assistant CTA card linking to `/ai-assistant`
      - "How it works" section with 3 steps, neon numbered circles
      - Support categories section (Emergency/Healthcare/Legal/etc.) as horizontal chip row
      - Safety & Privacy banner in dark surface with accent border-left
      - Emergency notice section `bg-[var(--color-danger)]/20 border border-[var(--color-danger)]`
      Keep the `QuickExit` button in the safety section.
      Verify: `npm run build` — no errors.

- [ ] 7. **Re-skin all remaining public pages to dark neon theme.**
      Apply the dark palette to these files (replace blue/gray hardcoded colors with CSS var tokens, keep all existing logic/data unchanged):
      - `src/app/find-support/page.tsx` — category chips `bg-[var(--color-bg-elevated)] border-[var(--color-border)]`, active chip `bg-[var(--color-accent)] text-black`; cards use updated `<Card>` component
      - `src/app/organizations/page.tsx` — same pattern as find-support
      - `src/app/safety/page.tsx`
      - `src/app/rebuild/page.tsx`
      - `src/app/about/page.tsx`
      - `src/app/how-it-works/page.tsx`
      - `src/app/donate/page.tsx`
      - `src/app/contact/page.tsx`
      - `src/app/report/page.tsx`
      - `src/app/report/direct/page.tsx` — progress bar in accent color, step cards dark surface
      - `src/app/report/third-party/page.tsx`
      - `src/app/report-problem/page.tsx`
      - `src/app/volunteer/page.tsx` — convert skills from free-text textarea to checkboxes: Counselling, Legal Aid, Transportation, Translation/Amharic, Healthcare, Childcare, IT/Technology, Administration, Fundraising. Skills array is sent as JSON array (matches existing API).
      Verify: `npm run build` — no TypeScript errors.

---

## Phase 3 — Multilingual Support (English + Amharic)

- [ ] 8. **Create translation files for English and Amharic.**
      Files:
      - `src/lib/i18n/translations/en.ts` — full set of UI string keys covering: Navbar links, Footer text, home page (hero title/tagline/CTAs, how it works, safety banner), report forms (steps, labels, placeholders, errors), find-support (page title, category labels, provider card fields), AI assistant (page title, placeholder, quick prompts, disclaimer), auth pages (login/signup labels), volunteer form labels, common (loading, error, success, cancel, submit, back, next, required)
      - `src/lib/i18n/translations/am.ts` — exact same keys in Amharic. Accurate GBV/support-context translations. Example key pairs:
        - `hero.title`: "SAFEHAVEN" (same) | "ሴፍሄቨን"
        - `hero.tagline`: "You are not alone. Help is here." | "ብቻዎ አይደሉም። እርዳታ አለ።"
        - `nav.report`: "Report Abuse" | "ጥቃት ሪፖርት አድርጉ"
        - `nav.findSupport`: "Find Support" | "ድጋፍ ፈልጉ"
        - `nav.volunteer`: "Volunteer" | "በጎ ፈቃደኛ ሁኑ"
        - `report.step1.title`: "What happened?" | "ምን ሆነ?"
        - `ai.disclaimer`: "I am an AI assistant, not a therapist…" | "እኔ የAI ረዳት ነኝ፣ ቴራፒስት አይደሉም…"
        Cover at minimum 80 keys spanning all phases. Use accurate Amharic for each key — do not transliterate or approximate.
      Verify: `npm run build` — TS exports resolve correctly.

- [ ] 9. **Create i18n utility — useTranslations hook and getTranslations function.**
      File: `src/lib/i18n/index.ts`
      ```typescript
      export type Lang = 'en' | 'am'

      // Server-side: read language from cookie header string or Accept-Language
      export function getTranslations(lang: Lang) {
        return lang === 'am' ? amTranslations : enTranslations
      }

      // Utility to detect lang from Next.js request headers (server components)
      export function detectLang(cookieHeader: string | null): Lang {
        if (cookieHeader?.includes('lang=am')) return 'am'
        return 'en'
      }
      ```
      Also create `src/lib/i18n/client.ts` with:
      ```typescript
      'use client'
      import { useState, useEffect } from 'react'
      export function useTranslations() {
        const [lang, setLang] = useState<'en' | 'am'>('en')
        useEffect(() => {
          const stored = document.cookie.match(/lang=([^;]+)/)
          if (stored?.[1] === 'am') setLang('am')
        }, [])
        // return translation object + setLang function that also writes cookie
      }
      ```
      Verify: `npm run build` — no errors.

- [ ] 10. **Create LanguageSwitcher component.**
       File: `src/components/layout/LanguageSwitcher.tsx`
       A `'use client'` component rendering an EN | AM toggle button. On click it writes `document.cookie = 'lang=am; path=/'` (or `en`) and calls `window.location.reload()`. Style: two pill buttons, active one in `bg-[var(--color-accent)] text-black`, inactive in `border border-[var(--color-border)] text-[var(--color-text-muted)]`.
       Add `<LanguageSwitcher />` to Navbar.tsx (between nav links and QuickExit).
       Verify: `npm run build` — no errors.

- [ ] 11. **Apply translations to Navbar, Footer, home page, and report forms.**
       Navbar: becomes `'use client'` (it already is). Import `useTranslations` from `@/lib/i18n/client`. Replace hardcoded nav link labels and "Report Abuse" button text with `t('nav.findSupport')` etc.
       Footer: add client wrapper or accept translated strings as props from layout. Use `getTranslations` in layout and pass to Footer as props, or make Footer a client component using `useTranslations`.
       Home page (`src/app/page.tsx`): read lang via `cookies()` from `next/headers`, call `getTranslations(lang)`, pass translated strings into JSX. Keep as server component.
       Report forms (`src/app/report/direct/page.tsx`, `third-party/page.tsx`): already `'use client'`, use `useTranslations`.
       Find support (`src/app/find-support/page.tsx`): server component — read lang from cookies, pass translated strings.
       Verify: `npm run build` — no errors. Switching to Amharic in browser shows Amharic UI strings.

---

## Phase 4 — Reporting System (already implemented; minor updates)

The reporting system is fully built. The only update needed here is theme re-skinning (covered in Phase 2 item 7) and translation application (covered in Phase 3 item 11). No new files needed for Phase 4.

---

## Phase 5 — Problem Reports (already implemented)

Fully built. Theme re-skin covered in Phase 2 item 7.

---

## Phase 6 — Volunteer System (dashboard opportunities page)

- [ ] 12. **Rebuild volunteer dashboard opportunities page from placeholder.**
       File: `src/app/(dashboard)/opportunities/page.tsx`
       Current state: placeholder "coming soon" text.
       Replace with a real async server component that:
       - Calls `requireAuth()` (already does this)
       - Queries `volunteer_opportunities` table: `select('id, title, description, skills_needed, location, date_range, spots_available, created_at').order('created_at', { ascending: false })`
       - Falls back to demo opportunities array if the table returns empty or errors
       - Shows application status for the current user: query `volunteer_applications` where `email = user.email`, display clearance status badge at top
       - Renders opportunity cards: title, description, skills_needed chips, location, date_range, spots_available
       - Apply dark neon theme styling
       Also add migration SQL for the volunteer_opportunities table. File: `supabase/migrations/20250102000001_create_volunteer_opportunities.sql`:
       ```sql
       CREATE TABLE IF NOT EXISTS volunteer_opportunities (
         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
         title TEXT NOT NULL,
         description TEXT NOT NULL,
         skills_needed JSONB NOT NULL DEFAULT '[]',
         location TEXT,
         date_range TEXT,
         spots_available INT DEFAULT 0,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       );
       ALTER TABLE volunteer_opportunities ENABLE ROW LEVEL SECURITY;
       CREATE POLICY "Anyone can view opportunities" ON volunteer_opportunities FOR SELECT USING (true);
       CREATE POLICY "Admins can manage opportunities" ON volunteer_opportunities FOR ALL USING (
         EXISTS (SELECT 1 FROM user_roles WHERE user_roles.user_id = auth.uid() AND user_roles.role = 'admin')
       );
       ```
       Verify: `npm run build` — no TypeScript errors; `/dashboard/opportunities` renders without crash.

- [ ] 13. **Re-skin volunteer dashboard layout and sidebar to dark neon theme.**
       Files: `src/app/(dashboard)/layout.tsx`
       Update sidebar: `bg-[var(--color-bg-surface)] border-r border-[var(--color-border)]`; active link `text-[var(--color-accent)]`; inactive `text-[var(--color-text-secondary)]`; role badge in accent color. Add Volunteer nav items:
       ```typescript
       volunteer: [
         { href: '/dashboard/overview', label: 'Overview' },
         { href: '/dashboard/opportunities', label: 'Opportunities' },
         { href: '/dashboard/applications', label: 'My Application' },
         { href: '/dashboard/settings', label: 'Settings' },
       ],
       ```
       Create `src/app/(dashboard)/applications/page.tsx` — async server component, `requireAuth()`, queries `volunteer_applications` for the user's own application(s) by user_id, shows clearance status, submitted date, skills.
       Verify: `npm run build` — no errors.

---

## Phase 7–8 — Auth Pages (already implemented; theme update only)

- [ ] 14. **Re-skin auth layout and auth pages to dark neon theme.**
       Files:
       - `src/app/(auth)/layout.tsx` — `bg-[var(--color-bg-base)]`; card `bg-[var(--color-bg-surface)] border border-[var(--color-border)]`; logo in accent color
       - `src/app/(auth)/login/page.tsx` — form inputs use dark theme; button uses accent (primary variant from re-skinned Button component)
       - `src/app/(auth)/signup/page.tsx` — same
       - `src/app/(auth)/forgot-password/page.tsx` — same
       - `src/app/(auth)/reset-password/page.tsx` — same
       Verify: `npm run build` — no errors.

---

## Phase 9 — Dashboards (theme + volunteer additions)

Dashboard pages already exist. Theme re-skin is the main work here.

- [ ] 15. **Re-skin all dashboard pages to dark neon theme.**
       Apply `bg-[var(--color-bg-base)]`, `text-[var(--color-text-primary)]`, card/table borders using CSS vars to these files:
       - `src/app/(dashboard)/overview/page.tsx`
       - `src/app/(dashboard)/incoming/page.tsx`
       - `src/app/(dashboard)/cases/page.tsx`
       - `src/app/(dashboard)/referrals/page.tsx`
       - `src/app/(dashboard)/reports/page.tsx`
       - `src/app/(dashboard)/request-support/page.tsx`
       - `src/app/(dashboard)/settings/page.tsx`
       - `src/app/(dashboard)/services/page.tsx`
       - `src/app/(dashboard)/audit/page.tsx`
       - `src/app/(dashboard)/users/page.tsx`
       - `src/app/(dashboard)/providers/page.tsx`
       - `src/app/(dashboard)/admin/page.tsx`
       - `src/app/(dashboard)/admin/volunteers/page.tsx`
       - `src/app/(dashboard)/admin/problem-reports/page.tsx`
       Verify: `npm run build` — no errors.

---

## Phase 10 — AI Assistant (OpenAI + RAG)

This is the largest new feature. It has zero existing implementation.

**Decision:** Use `openai` npm package (not fetch). The API key lives only in server-side files. Chat uses `gpt-4o`. Embeddings use `text-embedding-3-small` (1536 dimensions). RAG uses Supabase `pgvector`. The chat page is a full-screen `'use client'` component with localStorage session history.

- [ ] 16. **Install openai package.**
       Run: `npm install openai`
       Verify: `npm run build` — package resolves.

- [ ] 17. **Create AI DB migrations.**
       File: `supabase/migrations/20250103000001_create_ai_tables.sql`
       ```sql
       -- Enable pgvector extension
       CREATE EXTENSION IF NOT EXISTS vector;

       CREATE TABLE IF NOT EXISTS knowledge_documents (
         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
         title TEXT NOT NULL,
         content TEXT NOT NULL,
         language TEXT NOT NULL DEFAULT 'en',
         category TEXT,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       );

       CREATE TABLE IF NOT EXISTS knowledge_embeddings (
         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
         document_id UUID REFERENCES knowledge_documents(id) ON DELETE CASCADE,
         embedding vector(1536) NOT NULL,
         chunk_text TEXT NOT NULL,
         language TEXT NOT NULL DEFAULT 'en',
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       );

       CREATE INDEX ON knowledge_embeddings USING ivfflat (embedding vector_cosine_ops);

       CREATE TABLE IF NOT EXISTS ai_conversations (
         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
         session_id TEXT NOT NULL,
         user_message TEXT NOT NULL,
         assistant_reply TEXT NOT NULL,
         language TEXT NOT NULL DEFAULT 'en',
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       );

       -- RLS: knowledge is public read
       ALTER TABLE knowledge_documents ENABLE ROW LEVEL SECURITY;
       ALTER TABLE knowledge_embeddings ENABLE ROW LEVEL SECURITY;
       ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

       CREATE POLICY "Public can read knowledge documents" ON knowledge_documents FOR SELECT USING (true);
       CREATE POLICY "Public can read knowledge embeddings" ON knowledge_embeddings FOR SELECT USING (true);
       CREATE POLICY "Anyone can insert conversations" ON ai_conversations FOR INSERT WITH CHECK (true);
       CREATE POLICY "Session owner can read conversations" ON ai_conversations FOR SELECT USING (true);
       ```
       Also create the Supabase RPC function for vector search:
       ```sql
       CREATE OR REPLACE FUNCTION match_documents(
         query_embedding vector(1536),
         match_language TEXT DEFAULT 'en',
         match_count INT DEFAULT 5
       )
       RETURNS TABLE (
         id UUID,
         document_id UUID,
         chunk_text TEXT,
         language TEXT,
         similarity FLOAT
       )
       LANGUAGE SQL STABLE
       AS $$
         SELECT id, document_id, chunk_text, language,
           1 - (embedding <=> query_embedding) AS similarity
         FROM knowledge_embeddings
         WHERE language = match_language
         ORDER BY embedding <=> query_embedding
         LIMIT match_count;
       $$;
       ```
       Verify: Apply via Supabase SQL editor; confirm tables exist.

- [ ] 18. **Create AI safety prompt.**
       File: `src/lib/ai/safety-prompt.ts`
       Export `SYSTEM_PROMPT_EN` and `SYSTEM_PROMPT_AM` strings. The prompt must:
       - Identify the AI as "SAFEHAVEN AI Assistant"
       - Explain it is a compassionate guide, not a therapist, counsellor, or caseworker
       - State it must NEVER provide medical diagnoses, legal advice, or specific instructions for self-harm prevention
       - State it must ALWAYS route emergency situations to "call emergency services immediately"
       - State it must NEVER confirm or deny the identity or location of service providers beyond what is in its knowledge base
       - State it must respond in the same language the user writes in (EN or AM)
       - Ground all responses in the retrieved context provided in the user message prefix
       Verify: File exports two non-empty string constants; `npm run build` clean.

- [ ] 19. **Create embeddings utility (server-only).**
       File: `src/lib/ai/embeddings.ts`
       ```typescript
       import OpenAI from 'openai'
       const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
       export async function generateEmbedding(text: string): Promise<number[]> {
         const response = await openai.embeddings.create({
           model: 'text-embedding-3-small',
           input: text,
         })
         return response.data[0].embedding
       }
       ```
       No `'use client'` directive. `OPENAI_API_KEY` must NOT appear in any client-side file.
       Verify: `npm run build` — no errors (import of `openai` resolves server-side only).

- [ ] 20. **Create retrieval utility.**
       File: `src/lib/ai/retrieval.ts`
       ```typescript
       import { createClient } from '@/lib/supabase/server'
       import { generateEmbedding } from './embeddings'
       export async function retrieveRelevantChunks(
         query: string, language: 'en' | 'am' = 'en', limit = 5
       ): Promise<{ chunk_text: string; similarity: number }[]> {
         const embedding = await generateEmbedding(query)
         const supabase = await createClient()
         const { data, error } = await supabase.rpc('match_documents', {
           query_embedding: embedding,
           match_language: language,
           match_count: limit,
         })
         if (error || !data) return []
         return data
       }
       ```
       Verify: `npm run build` — no TypeScript errors.

- [ ] 21. **Create chat generation utility.**
       File: `src/lib/ai/chat.ts`
       ```typescript
       import OpenAI from 'openai'
       import { SYSTEM_PROMPT_EN, SYSTEM_PROMPT_AM } from './safety-prompt'
       const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
       export async function generateChatResponse(
         userMessage: string,
         context: string,
         language: 'en' | 'am',
         history: { role: 'user' | 'assistant'; content: string }[]
       ): Promise<string> {
         const systemPrompt = language === 'am' ? SYSTEM_PROMPT_AM : SYSTEM_PROMPT_EN
         const contextMessage = context
           ? `\n\nRelevant knowledge:\n${context}`
           : ''
         const messages = [
           { role: 'system' as const, content: systemPrompt + contextMessage },
           ...history.slice(-10), // last 10 turns to stay within context window
           { role: 'user' as const, content: userMessage },
         ]
         const response = await openai.chat.completions.create({
           model: 'gpt-4o',
           messages,
           max_tokens: 600,
           temperature: 0.4,
         })
         return response.choices[0]?.message?.content ?? 'I was unable to generate a response. Please try again.'
       }
       ```
       Verify: `npm run build` — no errors.

- [ ] 22. **Create knowledge seeding script.**
       File: `src/lib/ai/seed-knowledge.ts`
       Exports `KNOWLEDGE_DOCUMENTS` array of 10+ objects: `{ title, content, language, category }`. Cover:
       1. (EN) What is gender-based violence? — definitions, forms, statistics
       2. (EN) How to report on SAFEHAVEN — step-by-step guide
       3. (EN) What happens after you report — caseworker process, anonymity
       4. (EN) Finding support services — categories available, how to filter
       5. (EN) Your legal rights — general legal protections for survivors (non-jurisdictional)
       6. (EN) Safety planning — leaving safely, digital safety, evidence preservation
       7. (EN) Healthcare services — trauma-informed care, what to expect
       8. (EN) Rebuilding independence — financial aid, housing, employment, training
       9. (EN) Volunteering with SAFEHAVEN — how to apply, roles available, background check
       10. (EN) Platform privacy & anonymity — what SAFEHAVEN stores, Quick Exit, incognito
       11. (AM) ስለ ጾታ-ተኮር ጥቃት ምንድን ነው — Amharic version of #1
       12. (AM) ሪፖርት እንዴት ማድረግ ይቻላል — Amharic version of #2
       13. (AM) ድጋፍ ፈልጉ — Amharic version of #4
       Also export `async function seedKnowledge()` that inserts documents into Supabase and generates embeddings for each. This is a one-time admin script, not called at runtime.
       Verify: `npm run build` — file exports resolve; no TypeScript errors.

- [ ] 23. **Create AI chat API route.**
       File: `src/app/api/ai/chat/route.ts`
       ```typescript
       import { NextResponse } from 'next/server'
       import { z } from 'zod'
       import { retrieveRelevantChunks } from '@/lib/ai/retrieval'
       import { generateChatResponse } from '@/lib/ai/chat'
       import { createClient } from '@/lib/supabase/server'
       ```
       Request schema:
       ```typescript
       const chatSchema = z.object({
         message: z.string().min(1).max(2000),
         sessionId: z.string().optional(),
         language: z.enum(['en', 'am']).default('en'),
         history: z.array(z.object({
           role: z.enum(['user', 'assistant']),
           content: z.string(),
         })).max(20).default([]),
       })
       ```
       Rate limit: 20 requests per hour per IP. Use in-memory Map: `{ count, resetAt }` with 1-hour window.
       Flow: validate → rate check → retrieveRelevantChunks(message, language) → join chunks into context string → generateChatResponse → optionally store in ai_conversations → return `{ reply, sources: [] }`.
       Never expose OPENAI_API_KEY; this file is server-only (Route Handler).
       Verify: `npm run build` — no TypeScript errors; route is accessible.

- [ ] 24. **Create ChatInterface component.**
       File: `src/components/ai/ChatInterface.tsx`
       `'use client'` component. Props: `{ initialLang: 'en' | 'am' }`.
       State: `messages` array, `input` string, `loading` boolean, `lang` ('en'|'am').
       Features:
       - Chat bubble list: user messages right-aligned `bg-[var(--color-accent)] text-black`; assistant messages left-aligned `bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] border border-[var(--color-border)]`
       - Input bar at bottom: dark `bg-[var(--color-bg-surface)] border border-[var(--color-border)]` textarea + Send button
       - Typing indicator: three animated neon green dots while `loading`
       - Safety disclaimer banner at top: "I am an AI assistant…" in `border-[var(--color-warning)]` amber panel
       - Quick prompt buttons (6): "What support is available?", "How do I report?", "Am I safe?", "What happens after I report?", "Legal rights?", "How can I help?"  — in Amharic when lang=am
       - Language toggle EN | AM calls `setLang` and re-renders
       - `localStorage` key `safehaven_chat_history` persists messages across reloads (read on mount, write on new message)
       - On submit: POST to `/api/ai/chat` with `{ message, sessionId, language: lang, history }`
       Verify: Component compiles; `npm run build` clean.

- [ ] 25. **Create AI Assistant page.**
       File: `src/app/ai-assistant/page.tsx`
       ```typescript
       import { ChatInterface } from '@/components/ai/ChatInterface'
       import { cookies } from 'next/headers'

       export const metadata = { title: 'AI Assistant | SAFEHAVEN' }

       export default async function AIAssistantPage() {
         const cookieStore = await cookies()
         const lang = cookieStore.get('lang')?.value === 'am' ? 'am' : 'en'
         return (
           <main className="flex-1 flex flex-col h-full bg-[var(--color-bg-base)]">
             <ChatInterface initialLang={lang} />
           </main>
         )
       }
       ```
       The page is a thin server wrapper; all interactive work is in `ChatInterface`.
       Verify: `npm run build` — no errors; `/ai-assistant` route compiles.

---

## Phase 11 — Verification & Build

- [ ] 26. **Run full build and fix all TypeScript errors.**
       Run `npm run build` from the project root. Address any errors found:
       - If a component uses `var(--color-*)` tokens that Tailwind v4 doesn't auto-resolve in class strings, switch to CSS `style={{ background: 'var(--color-bg-base)' }}` or add the token to `@theme inline {}` with the `--color-` prefix (Tailwind v4 auto-registers `@theme` variables as utilities)
       - Check that no Route Handler imports OpenAI in a way that leaks to client
       - Confirm all `searchParams` and `params` in Server Components are `Promise<...>` and are `await`ed
       - Confirm Server Actions are in `'use server'` files or inline in Server Components (not in client components)
       - Confirm `LayoutProps<'/'>` is used without an import (globally available)
       Run `npm run build` until it exits with code 0 and no TypeScript errors.
       Verify: `npm run build` exits cleanly.

---

## Security Checklist (verify before final commit)

- [ ] No DB queries in client components (all use `fetch('/api/...')` or are server components)
- [ ] Every dashboard route calls `requireAuth()` + appropriate `requireRole()`
- [ ] `OPENAI_API_KEY` referenced only in `src/lib/ai/embeddings.ts` and `src/lib/ai/chat.ts` and `src/app/api/ai/chat/route.ts`
- [ ] Zod validation on all API routes (`/api/reports`, `/api/problem-reports`, `/api/volunteer`, `/api/ai/chat`, `/api/contact`)
- [ ] Report IDs never in response bodies (reports route returns `{ success: true, reference }` where reference is a random short code, not the UUID — already correct)
- [ ] Rate limiting on `/api/reports` (5/10min) and `/api/ai/chat` (20/hour) — already on reports; add to AI route
- [ ] No service role key in any client context — `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is the only Supabase key used
- [ ] `src/proxy.ts` NOT modified

---

## Dependency Order

```
1  → 2 → 3 → 4 → 5   (Design system must come first — components used everywhere)
6                      (Home page rebuild, depends on HeroBackground from 3)
7                      (Other public pages, depends on UI components from 2)
8 → 9 → 10 → 11       (i18n pipeline, 11 depends on 8+9+10)
12 → 13                (Volunteer dashboard, independent of i18n)
14                     (Auth re-skin, independent)
15                     (Dashboard re-skin, independent)
16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24 → 25  (AI pipeline, sequential)
26                     (Build verification, last)
```

Items 12–15 are independent of items 8–11 and can be done in either order.
Items 16–25 depend only on item 16 (openai install) completing first.
