'use client'

import { createClient } from '@/utils/supabase/client'
import { GraduationCap, Briefcase } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Home() {
  const [loading, setLoading] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('error') === 'InvalidStudentEmail') {
      setErrorMsg('Invalid login. Please log in via your college email ID (@student.nitw.ac.in) for student access.')
    }
  }, [])

  const handleLogin = async (type: 'student' | 'alumni') => {
    setLoading(type)
    // We pass custom metadata so the DB trigger can distinguish students from alumni
    // However, OAuth provider might not always pass this on first sign-up. 
    // We will still enforce domain checks on the app side during onboarding just in case.
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?role=${type}`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })
    
    if (error) {
      console.error(error)
      setLoading(null)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-neutral-950 text-neutral-50 selection:bg-indigo-500/30">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-neutral-950 to-neutral-950 z-0 pointer-events-none" />
      
      <div className="z-10 w-full max-w-md space-y-8">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-xl shadow-indigo-500/10 mb-8">
            <GraduationCap className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            NITW Alumni<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              Referral Connect
            </span>
          </h1>
          <p className="text-neutral-400 text-lg leading-relaxed pt-2">
            Bridging the gap between students and alumni in the tech industry.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm text-center">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-4 pt-8">
          <button
            onClick={() => handleLogin('student')}
            disabled={loading !== null}
            className="group relative flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-neutral-900 shadow-sm transition-all hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"
          >
            {loading === 'student' ? (
              <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-neutral-900" />
            ) : (
              <>
                <GraduationCap className="w-5 h-5 text-neutral-700 group-hover:text-neutral-900 transition-colors" />
                <span>Sign in with Student Email</span>
              </>
            )}
          </button>
          
          <button
            onClick={() => handleLogin('alumni')}
            disabled={loading !== null}
            className="group relative flex w-full items-center justify-center gap-3 rounded-xl bg-neutral-900 px-4 py-3.5 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-neutral-800 transition-all hover:bg-neutral-800 hover:ring-neutral-700 disabled:opacity-50"
          >
            {loading === 'alumni' ? (
              <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white" />
            ) : (
              <>
                <Briefcase className="w-5 h-5 text-neutral-400 group-hover:text-white transition-colors" />
                <span>I'm an Alumni</span>
              </>
            )}
          </button>
        </div>

        <p className="text-center text-xs text-neutral-500 pt-8">
          Students must use their @student.nitw.ac.in email.
        </p>
      </div>
    </main>
  )
}
