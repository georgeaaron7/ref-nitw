import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from './ProfileForm'
import { signOut } from '@/app/actions/user'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: alumni } = await supabase.from('profiles_alumni').select('*').eq('user_id', user.id).single()
  if (!alumni) redirect('/complete-profile')

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur sticky top-0 z-20 px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold text-xl tracking-tight">Alumni Settings</h1>
        <div className="flex items-center gap-4 text-sm text-neutral-400">
          <span>{alumni.name}</span>
          <form action={signOut}>
            <button className="text-neutral-500 hover:text-white transition-colors">Sign Out</button>
          </form>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-6 pt-12">
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-6 mb-8 text-indigo-100 flex gap-4 items-start shadow-lg shadow-indigo-500/5">
          <div className="text-2xl mt-1">🎉</div>
          <div>
            <h3 className="font-bold text-lg mb-2 text-white">You are now live in the student directory!</h3>
            <p className="text-sm text-indigo-200 mb-2">
              Your profile is visible to students looking for referrals. Here are a few tips:
            </p>
            <ul className="list-disc pl-5 text-sm space-y-1 text-indigo-200/90">
              <li>To update your <strong>Current Company</strong>, simply edit the field below and save.</li>
              <li>If you need a break or aren't giving referrals right now, scroll down and click <strong>Pause Profile</strong> to temporarily hide yourself from students.</li>
            </ul>
          </div>
        </div>
        
        <ProfileForm alumni={alumni} />
      </div>
    </main>
  )
}
