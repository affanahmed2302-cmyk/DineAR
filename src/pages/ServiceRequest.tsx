import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { SERVICE_CATEGORIES } from '../data/menu'
import { useTableId, tableQuery } from '../hooks/useTableId'
import { useAuth } from '../context/AuthContext'
import { createServiceRequest } from '../services/requests'
import type { ServiceCategory } from '../types'
import { isDemoMode } from '../firebase'

export default function ServiceRequestPage() {
  const tableId = useTableId()
  const { ensureCustomer, user } = useAuth()
  const [selected, setSelected] = useState<ServiceCategory | null>(null)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!tableId) return <Navigate to="/invalid-table" replace />

  const handleSubmit = async () => {
    if (!selected) return
    setLoading(true)
    setError('')
    try {
      let customerId = user?.uid || ''
      if (!isDemoMode) {
        const u = await ensureCustomer()
        customerId = u?.uid || ''
        if (!customerId) throw new Error('Could not establish customer session')
      } else {
        let demoUid = sessionStorage.getItem('dinear_demo_uid')
        if (!demoUid) {
          demoUid = `demo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
          sessionStorage.setItem('dinear_demo_uid', demoUid)
        }
        customerId = demoUid
      }
      await createServiceRequest(tableId, selected, customerId, note || undefined)
      setSent(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send request')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-lg font-semibold text-green-700">Request sent</p>
        <p className="mt-1 text-sm text-slate-500">
          Staff will see it on the dashboard shortly.
        </p>
        <Link to={`/menu${tableQuery(tableId)}`} className="btn-primary mt-6 inline-flex">
          Back to menu
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-24 pt-4">
      <h1 className="text-xl font-bold">Need something?</h1>
      <p className="mt-1 text-sm text-slate-500">Table {tableId}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelected(cat)}
            className={`rounded-2xl border p-4 text-left text-sm font-medium transition ${
              selected === cat
                ? 'border-brand-500 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <textarea
        placeholder="Optional note…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-400"
        rows={3}
      />

      {isDemoMode && (
        <p className="mt-3 text-xs text-amber-700">
          <strong>Demo mode:</strong> request kept in memory for this session only.
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={!selected || loading}
        className="btn-primary mt-4 w-full"
      >
        {loading ? 'Sending…' : 'Send request'}
      </button>
    </div>
  )
}
