import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const problemReportSchema = z.object({
  subject: z.string().min(1).max(200),
  description: z.string().min(10).max(2000),
  contact_email: z.string().email().optional().or(z.literal('')),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = problemReportSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: 'Please provide a subject and description (at least 10 characters).' }, { status: 422 })
  }

  const { subject, description, contact_email } = result.data

  const supabase = await createClient()

  // Get authenticated user if logged in (optional)
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase
    .from('problem_reports')
    .insert({
      user_id: user?.id ?? null,
      subject,
      description,
      contact_email: contact_email || null,
      status: 'open',
    })

  if (error) {
    console.error('Error inserting problem report:', error)
    return NextResponse.json({ error: 'Failed to submit report. Please try again.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
