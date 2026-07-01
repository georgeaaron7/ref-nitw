'use client'

import { useState } from 'react'
import { completeStudentProfile, completeAlumniProfile } from '@/app/actions/user'
import { Loader2 } from 'lucide-react'

const inputClasses = "w-full rounded-xl bg-neutral-950 border border-neutral-800 px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
const labelClasses = "block text-sm font-medium text-neutral-300 mb-1"

export function StudentForm() {
  const [loading, setLoading] = useState(false)

  return (
    <form onSubmit={async (e) => {
      e.preventDefault()
      setLoading(true)
      const formData = new FormData(e.currentTarget)
      try {
        await completeStudentProfile(formData)
      } catch (err: any) {
        if (err.message === 'NEXT_REDIRECT') throw err
        setLoading(false)
        alert(err.message || 'Failed to save')
      }
    }} className="space-y-4">
      <div>
        <label className={labelClasses}>Full Name</label>
        <input name="name" type="text" required className={inputClasses} placeholder="Somil Maldhani" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>Program</label>
          <select name="program" required className={inputClasses}>
            <option value="">Select program</option>
            <option value="B.Tech">B.Tech</option>
            <option value="M.Tech">M.Tech</option>
            <option value="PhD">PhD</option>
            <option value="MCA">MCA</option>
            <option value="MBA">MBA</option>
            <option value="MSc">MSc</option>
          </select>
        </div>
        <div>
          <label className={labelClasses}>Department</label>
          <select name="department" required className={inputClasses}>
            <option value="">Select department</option>
            <option value="CSE">Computer Science</option>
            <option value="ECE">Electronics & Comm.</option>
            <option value="EEE">Electrical & Electronics</option>
            <option value="MECH">Mechanical</option>
            <option value="CIVIL">Civil</option>
            <option value="CHEM">Chemical</option>
            <option value="MET">Metallurgy</option>
            <option value="BIOTECH">Biotechnology</option>
            <option value="MATH">Mathematics</option>
            <option value="PHYSICS">Physics</option>
            <option value="CHEMISTRY">Chemistry</option>
            <option value="SOM">School of Management</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelClasses}>Graduation Year</label>
          <input name="grad_year" type="number" required min="2024" max="2030" className={inputClasses} placeholder="2026" />
        </div>
      </div>
      <button disabled={loading} className="w-full bg-white text-neutral-900 font-semibold py-3 rounded-xl mt-4 hover:bg-neutral-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed">
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {loading ? 'Saving...' : 'Go to Dashboard'}
      </button>
    </form>
  )
}

export function AlumniForm({ defaultEmail }: { defaultEmail: string }) {
  const [loading, setLoading] = useState(false)
  return (
    <form onSubmit={async (e) => {
      e.preventDefault()
      setLoading(true)
      const formData = new FormData(e.currentTarget)
      try {
        await completeAlumniProfile(formData)
      } catch (err: any) {
        if (err.message === 'NEXT_REDIRECT') throw err
        setLoading(false)
        alert(err.message || 'Failed to save')
      }
    }} className="space-y-4">
      <div>
        <label className={labelClasses}>Full Name</label>
        <input name="name" type="text" required className={inputClasses} placeholder="Somil Maldhani" />
      </div>
      <div>
        <label className={labelClasses}>Current Company</label>
        <input name="company" type="text" required className={inputClasses} placeholder="Marcohard" />
      </div>
      <div>
        <label className={labelClasses}>NITW Grad Year</label>
        <input name="grad_year" type="number" className={inputClasses} placeholder="2020 (Optional)" />
      </div>

      <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 mb-4 flex gap-3 text-indigo-200">
        <div className="mt-0.5">ℹ️</div>
        <p className="text-sm">
          <strong>Privacy Note:</strong> This information will be shared with students on the platform. Whoever wants to request a referral can view your provided contact details to reach out. Please provide at least one method.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>Email Address</label>
          <input
            name="contact_email"
            type="email"
            defaultValue={defaultEmail}
            className={inputClasses}
            placeholder="jane@example.com"
          />
        </div>
        <div>
          <label className={labelClasses}>Phone Number</label>
          <input
            name="contact_phone"
            type="tel"
            className={inputClasses}
            placeholder="+91 9876543210"
          />
        </div>
      </div>

      <div>
        <label className={labelClasses}>LinkedIn URL (Optional)</label>
        <input name="linkedin_url" type="url" className={inputClasses} placeholder="https://linkedin.com/in/janedoe" />
      </div>

      <div className="flex items-center gap-3 pt-2 pb-4">
        <input type="hidden" name="can_refer" value="true" />
        {/* Toggle handled simply as a hidden true for now, can be changed later. 
            PRD defaults it to true in the form. */}
        <div className="w-5 h-5 rounded flex items-center justify-center bg-indigo-500 text-white">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span className="text-sm text-neutral-300">I am currently open to giving referrals</span>
      </div>

      <button disabled={loading} className="w-full bg-white text-neutral-900 font-semibold py-3 rounded-xl hover:bg-neutral-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed">
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {loading ? 'Saving...' : 'Create Profile'}
      </button>
    </form>
  )
}
