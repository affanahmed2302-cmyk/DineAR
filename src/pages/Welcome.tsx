import { Link } from 'react-router-dom'
import { UtensilsCrossed, ArrowRight, Sparkles } from 'lucide-react'
import type { ValidTableId } from '../hooks/useTableId'
import { RESTAURANT_NAME, RESTAURANT_TAGLINE } from '../data/menu'

interface Props {
  tableId: ValidTableId
}

export default function Welcome({ tableId }: Props) {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
        <UtensilsCrossed className="h-8 w-8" />
      </div>
      <p className="text-sm font-medium uppercase tracking-widest text-brand-600">
        Welcome to
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        {RESTAURANT_NAME}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{RESTAURANT_TAGLINE}</p>
      <p className="mt-4 rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-700">
        Table {tableId}
      </p>
      <p className="mt-6 max-w-xs text-sm leading-relaxed text-slate-500">
        Browse the menu, spin dishes in 3D, try AR on supported phones, and place
        your order — no app install required.
      </p>
      <Link
        to={`/menu?table=${tableId}`}
        className="btn-primary mt-8 w-full max-w-xs gap-2 py-3 text-base"
      >
        Explore Menu
        <ArrowRight className="h-5 w-5" />
      </Link>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
        <Sparkles className="h-3.5 w-3.5" />
        Interactive 3D & AR on every dish
      </p>
      <Link
        to={`/service?table=${tableId}`}
        className="mt-3 text-sm font-medium text-slate-500 underline-offset-2 hover:underline"
      >
        Need assistance?
      </Link>
    </div>
  )
}
