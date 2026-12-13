import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Minus } from 'lucide-react'
import { useState } from 'react'
import { MENU_ITEMS } from '../data/menu'
import { useTableId } from '../hooks/useTableId'
import { useCart } from '../context/CartContext'
import ModelViewer from '../components/ModelViewer'

export default function ItemDetail() {
  const { id } = useParams()
  const tableId = useTableId()
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)

  const item = MENU_ITEMS.find((m) => m.id === id)

  if (!item) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-slate-500">Item not found.</p>
        <Link to={`/?table=${tableId}`} className="btn-primary mt-4 inline-flex">
          Back to menu
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg pb-24">
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="h-56 w-full object-cover"
        />
        <Link
          to={`/?table=${tableId}`}
          className="absolute left-3 top-3 rounded-full bg-white/90 p-2 shadow"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
      </div>

      <div className="px-4 pt-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold">{item.name}</h1>
            <p className="text-sm text-slate-500">{item.category}</p>
          </div>
          <p className="text-xl font-bold text-brand-600">₹{item.price}</p>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {item.description}
        </p>

        <h2 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
          3D & Augmented Reality
        </h2>
        <ModelViewer
          src={item.modelSrc}
          alt={item.name}
          poster={item.image}
        />
        <p className="mt-2 text-xs text-slate-500">
          Interactive 3D is available in the browser. True AR placement (Scene Viewer / Quick Look)
          appears only on compatible devices when a valid GLB is present.
        </p>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="rounded-lg p-1 hover:bg-slate-100"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center font-semibold">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="rounded-lg p-1 hover:bg-slate-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => addItem(item, qty)}
            className="btn-primary flex-1"
          >
            Add ₹{item.price * qty}
          </button>
        </div>
      </div>
    </div>
  )
}
