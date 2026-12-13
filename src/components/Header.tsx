import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart, UtensilsCrossed, HandHelping } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useTableId, tableQuery } from '../hooks/useTableId'
import { RESTAURANT_NAME } from '../data/menu'

export default function Header() {
  const { itemCount } = useCart()
  const tableId = useTableId()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const isInvalid = location.pathname === '/invalid-table'
  const isQr = location.pathname === '/qr'

  if (isAdmin || isInvalid) return null

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link
          to={tableId ? `/${tableQuery(tableId)}` : '/'}
          className="flex items-center gap-2"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none text-slate-900">
              {RESTAURANT_NAME}
            </p>
            <p className="text-xs text-slate-500">
              {tableId ? `Table ${tableId}` : isQr ? 'Table QR codes' : 'Scan table QR'}
            </p>
          </div>
        </Link>

        {tableId && (
          <div className="flex items-center gap-2">
            <Link
              to={`/service${tableQuery(tableId)}`}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
              title="Request assistance"
            >
              <HandHelping className="h-5 w-5" />
            </Link>
            <Link
              to={`/cart${tableQuery(tableId)}`}
              className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
