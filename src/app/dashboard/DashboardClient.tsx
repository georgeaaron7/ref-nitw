'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { revealContact, reportAlumni } from '@/app/actions/directory'
import { Briefcase, Building, Mail, Phone, ExternalLink, Flag } from 'lucide-react'

export function DashboardClient({ initialAlumni, revealedIds }: { initialAlumni: any[], revealedIds: string[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reportModalOpen, setReportModalOpen] = useState<string | null>(null)

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/dashboard?${params.toString()}`)
  }

  const handleReveal = async (id: string) => {
    setLoadingId(id)
    setError(null)
    const res = await revealContact(id)
    if (res.error) {
      setError(res.error)
    }
    setLoadingId(null)
  }

  const handleReportSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const reason = (form.elements.namedItem('reason') as HTMLSelectElement).value
    const note = (form.elements.namedItem('note') as HTMLInputElement).value
    
    await reportAlumni(id, reason, note)
    setReportModalOpen(null)
    alert('Report submitted successfully. Thank you.')
  }

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex flex-col md:flex-row gap-4">
        <input 
          type="text" 
          placeholder="Filter by company..." 
          defaultValue={searchParams.get('company') || ''}
          onChange={(e) => handleFilter('company', e.target.value)}
          className="bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 w-full md:w-64"
        />

        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            id="referring" 
            checked={searchParams.get('referring') !== 'false'}
            onChange={(e) => handleFilter('referring', e.target.checked ? 'true' : 'false')}
            className="rounded border-neutral-800 bg-neutral-950 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-neutral-900"
          />
          <label htmlFor="referring" className="text-sm text-neutral-300 cursor-pointer">
            Only show referring
          </label>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {initialAlumni.length === 0 ? (
          <div className="col-span-full py-12 text-center text-neutral-500">
            No alumni found matching your criteria.
          </div>
        ) : null}

        {initialAlumni.map(alumni => {
          const isRevealed = revealedIds.includes(alumni.id)

          return (
            <div key={alumni.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col relative group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{alumni.name}</h3>
                  <p className="text-neutral-400 text-sm flex items-center gap-1.5 mt-1">
                    <Building className="w-3.5 h-3.5" /> {alumni.company}
                  </p>
                </div>
                {alumni.can_refer ? (
                  <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20">
                    Referring
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-400 text-xs font-medium">
                    Not referring
                  </span>
                )}
              </div>

              <div className="space-y-2 mb-6">

                {alumni.grad_year && (
                  <p className="text-sm text-neutral-300 flex items-center gap-2">
                    <span className="w-4 h-4 flex items-center justify-center text-neutral-500 text-xs">🎓</span>
                    Class of {alumni.grad_year}
                  </p>
                )}
              </div>

              <div className="mt-auto pt-4 border-t border-neutral-800">
                {isRevealed ? (
                  <div className="space-y-3">
                    {alumni.contact_email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-indigo-400" />
                        <span className="text-white">{alumni.contact_email}</span>
                      </div>
                    )}
                    {alumni.contact_phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-indigo-400" />
                        <span className="text-white">{alumni.contact_phone}</span>
                      </div>
                    )}
                    {alumni.linkedin_url && (
                      <a href={alumni.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 w-max">
                        <ExternalLink className="w-4 h-4" /> LinkedIn Profile
                      </a>
                    )}
                  </div>
                ) : (
                  <button 
                    onClick={() => handleReveal(alumni.id)}
                    disabled={loadingId === alumni.id}
                    className="w-full bg-neutral-800 hover:bg-neutral-700 text-sm font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {loadingId === alumni.id ? (
                      <div className="w-4 h-4 border-2 border-neutral-400 border-t-white rounded-full animate-spin" />
                    ) : 'View Contact'}
                  </button>
                )}
              </div>

              <button 
                onClick={() => setReportModalOpen(alumni.id)}
                className="absolute bottom-6 right-6 p-1.5 text-neutral-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-neutral-800"
                title="Report Profile"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4 text-white">Report Profile</h3>
            <form onSubmit={(e) => handleReportSubmit(e, reportModalOpen)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">Reason</label>
                <select name="reason" required className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-white">
                  <option value="Wrong info">Wrong information</option>
                  <option value="Spam">Spam</option>
                  <option value="Unresponsive">Unresponsive / Not referring</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">Note (Optional)</label>
                <input name="note" type="text" className="w-full rounded-lg bg-neutral-950 border border-neutral-800 px-3 py-2 text-white" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setReportModalOpen(null)} className="px-4 py-2 text-sm text-neutral-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 font-medium border border-red-500/20">Submit Report</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
