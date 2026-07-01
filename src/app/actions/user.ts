'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function completeStudentProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const name = formData.get('name') as string
  const program = formData.get('program') as string
  const department = formData.get('department') as string
  const gradYearRaw = formData.get('grad_year') as string
  const gradYear = gradYearRaw ? parseInt(gradYearRaw) : null
  
  if (gradYear && gradYear < new Date().getFullYear()) {
    throw new Error('Graduation year cannot be in the past for students.')
  }

  if (!user.email?.endsWith('@student.nitw.ac.in')) {
    throw new Error('Must use a @student.nitw.ac.in email')
  }

  const { error } = await supabase.from('profiles_students').upsert({
    user_id: user.id,
    name,
    program,
    department,
    grad_year: gradYear,
  }, { onConflict: 'user_id' })

  if (error) {
    console.error(error)
    throw new Error('Failed to create profile')
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function completeAlumniProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const name = formData.get('name') as string
  const company = formData.get('company') as string
  const contactEmail = formData.get('contact_email') as string
  const contactPhone = formData.get('contact_phone') as string
  const linkedinUrl = formData.get('linkedin_url') as string
  const canRefer = formData.get('can_refer') === 'true'
  const gradYearRaw = formData.get('grad_year') as string
  const gradYear = gradYearRaw ? parseInt(gradYearRaw) : null

  if (!contactEmail && !contactPhone) {
    throw new Error('Please provide at least one contact method.')
  }

  const { error } = await supabase.from('profiles_alumni').upsert({
    user_id: user.id,
    name,
    company,
    contact_email: contactEmail || null,
    contact_phone: contactPhone || null,
    linkedin_url: linkedinUrl || null,
    can_refer: canRefer,
    is_active: true,
    grad_year: gradYear,
  }, { onConflict: 'user_id' })

  if (error) {
    console.error(error)
    throw new Error('Failed to create profile')
  }

  revalidatePath('/profile')
  redirect('/profile')
}

export async function updateAlumniProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const company = formData.get('company') as string
  const contactEmail = formData.get('contact_email') as string
  const contactPhone = formData.get('contact_phone') as string
  const linkedinUrl = formData.get('linkedin_url') as string
  const canRefer = formData.get('can_refer') === 'true'
  
  if (!contactEmail && !contactPhone) {
    throw new Error('Please provide at least one contact method.')
  }

  const { error } = await supabase.from('profiles_alumni').update({
    company,
    contact_email: contactEmail || null,
    contact_phone: contactPhone || null,
    linkedin_url: linkedinUrl || null,
    can_refer: canRefer,
  }).eq('user_id', user.id)

  if (error) {
    console.error(error)
    throw new Error('Failed to update profile')
  }

  revalidatePath('/profile')
  revalidatePath('/dashboard')
}

export async function deactivateAlumniProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.from('profiles_alumni').update({
    is_active: false
  }).eq('user_id', user.id)

  if (error) throw new Error('Failed to deactivate profile')
  revalidatePath('/profile')
  revalidatePath('/dashboard')
}

export async function deleteUserAccount() {
  const supabase = await createClient()
  await deactivateAlumniProfile()
  await supabase.auth.signOut()
  redirect('/')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
