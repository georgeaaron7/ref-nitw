import { createClient, createAdminClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { dismissReport, deactivateReportedProfile, deleteUserAdmin } from '@/app/actions/admin'
import { signOut } from '@/app/actions/user'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    redirect('/')
  }

  // Fetch pending reports using the admin client to bypass RLS
  const adminSupabase = await createAdminClient()
  const { data: reports } = await adminSupabase
    .from('reports')
    .select(`
      id, reason, note, created_at,
      profiles_students (name),
      profiles_alumni (id, name, company, is_active)
    `)
    .eq('reviewed', false)
    .order('created_at', { ascending: false })

  // Fetch stats using admin client
  const { count: studentCount } = await adminSupabase.from('profiles_students').select('*', { count: 'exact', head: true })
  const { count: alumniCount } = await adminSupabase.from('profiles_alumni').select('*', { count: 'exact', head: true })

  // Fetch full lists
  const { data: students } = await adminSupabase.from('profiles_students').select('*').order('created_at', { ascending: false })
  const { data: alumni } = await adminSupabase.from('profiles_alumni').select('*').order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <form action={signOut}>
            <button className="text-neutral-500 hover:text-white transition-colors text-sm">Sign Out</button>
          </form>
        </header>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl">
            <h3 className="text-neutral-400 text-sm mb-1">Total Students</h3>
            <p className="text-3xl font-bold">{studentCount || 0}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl">
            <h3 className="text-neutral-400 text-sm mb-1">Total Alumni</h3>
            <p className="text-3xl font-bold">{alumniCount || 0}</p>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">Pending Reports</h2>
          {(!reports || reports.length === 0) ? (
            <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-xl text-center text-neutral-500">
              No pending reports.
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report: any) => (
                <div key={report.id} className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl flex flex-col md:flex-row gap-6 justify-between items-start">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2.5 py-1 bg-red-500/10 text-red-500 rounded text-xs font-medium border border-red-500/20">
                        {report.reason}
                      </span>
                      <span className="text-neutral-500 text-xs">{new Date(report.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="font-medium text-lg mb-1">{report.profiles_alumni?.name} <span className="text-neutral-500 text-sm font-normal">at {report.profiles_alumni?.company}</span></p>
                    <p className="text-sm text-neutral-400 mb-3">Reported by: {report.profiles_students?.name}</p>
                    {report.note && (
                      <div className="bg-neutral-950 p-3 rounded-lg text-sm text-neutral-300 border border-neutral-800">
                        "{report.note}"
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 w-full md:w-auto">
                    <form action={async () => {
                      'use server'
                      await deactivateReportedProfile(report.profiles_alumni.id, report.id)
                    }}>
                      <button className="w-full px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-lg text-sm transition-colors">
                        Deactivate Profile
                      </button>
                    </form>
                    <form action={async () => {
                      'use server'
                      await dismissReport(report.id)
                    }}>
                      <button className="w-full px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-sm transition-colors">
                        Dismiss Report
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-8 border-t border-neutral-800">
          <h2 className="text-xl font-bold mb-4">Registered Alumni</h2>
          {(!alumni || alumni.length === 0) ? (
            <p className="text-neutral-500">No alumni registered yet.</p>
          ) : (
            <div className="grid gap-3">
              {alumni.map((a: any) => (
                <div key={a.id} className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-sm text-neutral-400">{a.company} • {a.contact_email || a.contact_phone}</p>
                  </div>
                  <form action={async () => {
                    'use server'
                    await deleteUserAdmin(a.user_id)
                  }}>
                    <button className="text-red-500 hover:text-red-400 text-sm px-3 py-1.5 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors">
                      Delete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-8 border-t border-neutral-800">
          <h2 className="text-xl font-bold mb-4">Registered Students</h2>
          {(!students || students.length === 0) ? (
            <p className="text-neutral-500">No students registered yet.</p>
          ) : (
            <div className="grid gap-3">
              {students.map((s: any) => (
                <div key={s.id} className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-sm text-neutral-400">{s.program} in {s.department} • Class of {s.grad_year}</p>
                  </div>
                  <form action={async () => {
                    'use server'
                    await deleteUserAdmin(s.user_id)
                  }}>
                    <button className="text-red-500 hover:text-red-400 text-sm px-3 py-1.5 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors">
                      Delete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
