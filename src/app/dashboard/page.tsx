import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from './DashboardClient'
import { signOut } from '@/app/actions/user'

export default async function DashboardPage(props: { searchParams: Promise<{ company?: string, role?: string, referring?: string }> }) {
  const searchParams = await props.searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/')

  const { data: student } = await supabase.from('profiles_students').select('*').eq('user_id', user.id).single()
  if (!student) redirect('/complete-profile')

  let query = supabase.from('profiles_alumni').select('*').eq('is_active', true)
  
  if (searchParams.company) {
    query = query.ilike('company', `%${searchParams.company}%`)
  }

  if (searchParams.referring !== 'false') {
    query = query.eq('can_refer', true)
  }

  const { data: alumni } = await query.order('created_at', { ascending: false })

  const { data: reveals } = await supabase.from('contact_reveals').select('alumni_id').eq('student_id', student.id)
  const revealedAlumniIds = new Set(reveals?.map(r => r.alumni_id) || [])

  // Sanitize data so contact info is not in page source unless revealed
  const sanitizedAlumni = alumni?.map(a => {
    if (revealedAlumniIds.has(a.id)) {
      return a
    }
    return {
      ...a,
      contact_email: null,
      contact_phone: null,
      linkedin_url: null,
    }
  }) || []

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur sticky top-0 z-20 px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold text-xl tracking-tight">NITW Alumni Connect</h1>
        <div className="flex items-center gap-4 text-sm text-neutral-400">
          <span>{student.name}</span>
          <form action={signOut}>
            <button className="text-neutral-500 hover:text-white transition-colors">Sign Out</button>
          </form>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <DashboardClient 
          initialAlumni={sanitizedAlumni} 
          revealedIds={Array.from(revealedAlumniIds)}
        />
      </div>
    </main>
  )
}
