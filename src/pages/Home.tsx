import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { MENU_ITEMS, CATEGORIES } from '../data/menu'
import { useTableId, tableQuery } from '../hooks/useTableId'
import { useCart } from '../context/CartContext'
import Welcome from './Welcome'

export default function Home() {
  const tableId = useTableId()
  const { addItem } = useCart()
  const [category, setCategory] = useState<string>('All')
  const [query, setQuery] = useState('')
  const [entered, setEntered] = useState(false)

  // Require valid table — never silent default
  if (!tableId) {
    return <Navigate to="/invalid-table" replace />
  }

  // Show welcome until user chooses Explore Menu (or lands on /menu)
  const isMenuPath = window.location.pathname === '/menu'
  if (!entered && !isMenuPath) {
    return <Welcome tableId={tableId} />
  }

  const filtered = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchCat = category === 'All' || item.category === category
      const matchQ =
        !query ||
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase())
      return matchCat && matchQ && item.available
    })
  }, [category, query])

  return (
    <div className="mx-auto max-w-lg px-4 pb-24 pt-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Menu</h1>
        <p className="text-sm text-slate-500">Table {tableId} · Browse · 3D/AR · Order</p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Search dishes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === c
                ? 'bg-brand-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="card overflow-hidden">
            <Link to={`/item/${item.id}${tableQuery(tableId)}`}>
              <img
                src={item.image}
                alt={item.name}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
            </Link>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/item/${item.id}${tableQuery(tableId)}`}
                    className="font-semibold text-slate-900 hover:text-brand-600"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">
                    {item.description}
                  </p>
                </div>
                <p className="shrink-0 font-bold text-brand-600">₹{item.price}</p>
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  to={`/item/${item.id}${tableQuery(tableId)}`}
                  className="btn-secondary flex-1 text-center text-xs"
                >
                  View 3D / AR
                </Link>
                <button
                  onClick={() => addItem(item)}
                  className="btn-primary flex-1 text-xs"
                >
                  Add to cart
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-slate-500">No dishes found.</p>
        )}
      </div>
    </div>
  )
}
