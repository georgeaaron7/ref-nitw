import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { StudentForm, AlumniForm } from './components'

export default async function CompleteProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/')
  }

  // Check if they already have a profile to avoid re-submissions
  const { data: student } = await supabase.from('profiles_students').select('id').eq('user_id', user.id).single()
  if (student) redirect('/dashboard')
  
  const { data: alumni } = await supabase.from('profiles_alumni').select('id').eq('user_id', user.id).single()
  if (alumni) redirect('/profile')

  const isStudentEmail = user.email?.endsWith('@student.nitw.ac.in')
  
  return (
    <main className="min-h-screen bg-neutral-950 p-4 md:p-8 flex items-center justify-center">
      <div className="w-full max-w-lg bg-neutral-900 p-6 md:p-8 rounded-2xl border border-neutral-800 shadow-2xl">
        <h1 className="text-2xl font-bold text-white mb-2">Complete your profile</h1>
        <p className="text-neutral-400 mb-8">
          {isStudentEmail ? 'Welcome, Student!' : 'Welcome, Alumni!'} Let's get you set up.
        </p>
        
        {isStudentEmail ? (
          <StudentForm />
        ) : (
          <AlumniForm defaultEmail={user.email || ''} />
        )}
      </div>
    </main>
  )
}
