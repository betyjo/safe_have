import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const profileSchema = z.object({
  name: z.string().max(200).optional(),
  phone: z.string().max(50).optional(),
  skills: z.array(z.string()).min(1, 'Please select at least one skill.'),
  availability: z.string().max(500).optional(),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = profileSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0]?.message ?? 'Invalid data.' },
      { status: 422 }
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 })
  }

  // Update the most recent volunteer application for this user (by email)
  const { error } = await supabase
    .from('volunteer_applications')
    .update({
      name: result.data.name ?? undefined,
      phone: result.data.phone ?? null,
      skills: result.data.skills,
      availability: result.data.availability ?? null,
    })
    .eq('email', user.email!)
    .order('created_at', { ascending: false })
    .limit(1)

  if (error) {
    console.error('Error updating volunteer profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile. Please try again.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
}
