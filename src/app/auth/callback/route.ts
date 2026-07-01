import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Check if admin
        if (user.email === process.env.ADMIN_EMAIL) {
          return NextResponse.redirect(`${origin}/admin`)
        }

        const role = searchParams.get('role')
        if (role === 'student' && !user.email?.endsWith('@student.nitw.ac.in')) {
          await supabase.auth.signOut()
          return NextResponse.redirect(`${origin}/?error=InvalidStudentEmail`)
        }

        // check profiles_students
        const { data: student } = await supabase.from('profiles_students').select('id').eq('user_id', user.id).single()
        if (student) return NextResponse.redirect(`${origin}${next}`)
        
        // check profiles_alumni
        const { data: alumni } = await supabase.from('profiles_alumni').select('id').eq('user_id', user.id).single()
        if (alumni) {
            // For alumni, their default dashboard is /profile
            return NextResponse.redirect(`${origin}/profile`)
        }
        
        // if neither, redirect to /complete-profile
        return NextResponse.redirect(`${origin}/complete-profile`)
      }
    }
  }

  // fallback to landing page if something went wrong
  return NextResponse.redirect(`${origin}/?error=AuthFailed`)
}
