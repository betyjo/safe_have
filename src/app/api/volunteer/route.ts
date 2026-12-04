import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const volunteerSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().optional(),
  skills: z.string().min(1).max(2000),
  availability: z.string().max(500).optional(),
  background_check_consent: z.boolean(),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = volunteerSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 422 })
  }

  const { name, email, phone, skills, availability, background_check_consent } = result.data

  // Parse skills as array (split by comma or newline)
  const skillsArray = skills
    .split(/[,\n]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)

  const supabase = await createClient()

  // Get authenticated user if logged in (optional)
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase
    .from('volunteer_applications')
    .insert({
      user_id: user?.id ?? null,
      name,
      email,
      phone: phone || null,
      skills: skillsArray,
      availability: availability || null,
      background_check_consent,
      clearance_status: 'pending',
    })

  if (error) {
    console.error('Error inserting volunteer application:', error)
    return NextResponse.json({ error: 'Failed to submit application. Please try again.' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
