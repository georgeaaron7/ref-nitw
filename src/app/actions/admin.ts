'use server'

import { createClient, createAdminClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

async function checkAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    throw new Error('Not authorized')
  }
  return supabase
}

export async function dismissReport(reportId: string) {
  await checkAdmin()
  const adminSupabase = await createAdminClient()
  const { error } = await adminSupabase.from('reports').update({ reviewed: true }).eq('id', reportId)
  if (error) throw new Error('Failed to dismiss report')
  revalidatePath('/admin')
}

export async function deactivateReportedProfile(alumniId: string, reportId: string) {
  await checkAdmin()
  
  const adminSupabase = await createAdminClient()
  
  const { error: updateError } = await adminSupabase.from('profiles_alumni').update({ is_active: false }).eq('id', alumniId)
  
  if (updateError) {
      console.error(updateError)
      throw new Error('Failed to deactivate. Make sure you have RLS policies permitting admin updates, or use the Supabase Dashboard directly.')
  }
  
  await adminSupabase.from('reports').update({ reviewed: true }).eq('id', reportId)
  
  revalidatePath('/admin')
  revalidatePath('/dashboard')
}

export async function deleteUserAdmin(userId: string) {
  await checkAdmin()
  const adminSupabase = await createAdminClient()
  
  const { error } = await adminSupabase.auth.admin.deleteUser(userId)
  if (error) {
    console.error(error)
    throw new Error('Failed to delete user account')
  }
  
  revalidatePath('/admin')
}
