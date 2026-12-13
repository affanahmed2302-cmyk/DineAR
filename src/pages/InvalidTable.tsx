import { AlertTriangle } from 'lucide-react'
import { VALID_TABLES } from '../hooks/useTableId'

export default function InvalidTable() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 rounded-full bg-amber-100 p-4">
        <AlertTriangle className="h-10 w-10 text-amber-600" />
      </div>
      <h1 className="text-xl font-bold text-slate-900">Invalid or missing table</h1>
      <p className="mt-2 text-sm text-slate-500">
        Please scan the QR code placed on your table. Supported table codes:
      </p>
      <p className="mt-3 font-mono text-sm font-semibold text-slate-700">
        {VALID_TABLES.join(' · ')}
      </p>
      <p className="mt-6 text-xs text-slate-400">
        Example URL: /?table=T01
      </p>
    </div>
  )
}
