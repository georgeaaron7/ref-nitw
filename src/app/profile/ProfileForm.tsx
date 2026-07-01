'use client'

import { useState } from 'react'
import { updateAlumniProfile, deactivateAlumniProfile, deleteUserAccount } from '@/app/actions/user'

const inputClasses = "w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
const labelClasses = "block text-sm font-medium text-neutral-400 mb-1.5"

export function ProfileForm({ alumni }: { alumni: any }) {
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const handleSubmit = async (formData: FormData) => {
    setLoading(true)
    setSuccessMsg('')
    try {
      await updateAlumniProfile(formData)
      setSuccessMsg('Profile updated successfully!')
    } catch (e: any) {
      alert(e.message || 'Failed to update')
    }
    setLoading(false)
  }

  const handleDeactivate = async () => {
    if (confirm('Are you sure you want to pause/deactivate your profile? Students will not be able to find you.')) {
      setLoading(true)
      await deactivateAlumniProfile()
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (confirm('Are you absolutely sure you want to permanently delete your account? This action cannot be undone.')) {
      setLoading(true)
      await deleteUserAccount()
      setLoading(false)
    }
  }

  if (!alumni.is_active) {
    return (
      <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 p-6 rounded-xl text-center">
        <h2 className="text-xl font-bold mb-2">Profile Deactivated</h2>
        <p className="text-yellow-500/80 mb-6">Your profile is currently hidden from students. It will be permanently deleted after 30 days of inactivity.</p>
        <button onClick={handleDelete} className="px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 text-sm font-medium border border-red-500/20">
          Delete Now
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <form action={handleSubmit} className="bg-neutral-900 border border-neutral-800 p-6 sm:p-8 rounded-2xl space-y-6">
        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-lg text-sm mb-4">
            {successMsg}
          </div>
        )}
        
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white border-b border-neutral-800 pb-2">Professional Info</h2>
          <div>
            <label className={labelClasses}>Current Company</label>
            <input name="company" type="text" required defaultValue={alumni.company} className={inputClasses} />
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-white border-b border-neutral-800 pb-2">Contact Info</h2>
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-3 text-indigo-200">
            <div className="mt-0.5">ℹ️</div>
            <p className="text-sm">
              <strong>Privacy Note:</strong> This information will be shared with students on the platform. Whoever wants to request a referral can view your provided contact details to reach out. Please provide at least one method.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Email Address</label>
              <input name="contact_email" type="email" defaultValue={alumni.contact_email} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Phone Number</label>
              <input name="contact_phone" type="tel" defaultValue={alumni.contact_phone} className={inputClasses} />
            </div>
          </div>
          <div>
            <label className={labelClasses}>LinkedIn URL (Optional)</label>
            <input name="linkedin_url" type="url" defaultValue={alumni.linkedin_url} className={inputClasses} />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-neutral-800 mt-6">
          <div className="flex items-center gap-3">
            <input type="checkbox" id="can_refer" name="can_refer" value="true" defaultChecked={alumni.can_refer} className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-indigo-500 focus:ring-indigo-500" />
            <label htmlFor="can_refer" className="text-sm text-neutral-300">
              I am currently open to giving referrals
            </label>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button disabled={loading} className="px-6 py-2.5 bg-white text-neutral-900 text-sm font-semibold rounded-lg hover:bg-neutral-100 transition-colors disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-2xl">
        <h2 className="text-lg font-semibold text-red-500 mb-2">Danger Zone</h2>
        <p className="text-neutral-400 text-sm mb-6">
          Pausing your profile hides it from students. Deleting your account is permanent.
        </p>
        <div className="flex gap-4">
          <button onClick={handleDeactivate} disabled={loading} className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-lg hover:bg-neutral-800 text-sm font-medium transition-colors">
            Pause Profile
          </button>
          <button onClick={handleDelete} disabled={loading} className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg hover:bg-red-500/20 text-sm font-medium transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}
