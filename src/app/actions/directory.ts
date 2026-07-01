'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function revealContact(alumniId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: student } = await supabase
    .from('profiles_students')
    .select('id')
    .eq('user_id', user.id)
    .single()
    
  if (!student) return { error: 'Student profile not found' }

  // Check if already revealed by this student
  const { data: existing } = await supabase
    .from('contact_reveals')
    .select('id')
    .eq('student_id', student.id)
    .eq('alumni_id', alumniId)
    .single()

  if (existing) {
    return { success: true } // Already revealed, no need to charge quota
  }

  // Check rate limit (5 reveals today)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { count } = await supabase
    .from('contact_reveals')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', student.id)
    .gte('revealed_at', today.toISOString())
  
  if (count && count >= 5) {
    return { error: "You've reached your daily limit of 5 contact reveals. Come back tomorrow." }
  }

  // Insert reveal
  const { error: insertError } = await supabase
    .from('contact_reveals')
    .insert({
      student_id: student.id,
      alumni_id: alumniId
    })

  if (insertError) return { error: 'Failed to reveal contact' }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function reportAlumni(alumniId: string, reason: string, note?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: student } = await supabase
    .from('profiles_students')
    .select('id')
    .eq('user_id', user.id)
    .single()
    
  if (!student) return { error: 'Student profile not found' }

  const { error } = await supabase
    .from('reports')
    .insert({
      alumni_id: alumniId,
      student_id: student.id,
      reason,
      note
    })

  if (error) return { error: 'Failed to submit report' }
  return { success: true }
}
