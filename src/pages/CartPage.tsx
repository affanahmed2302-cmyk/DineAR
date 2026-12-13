import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useTableId } from '../hooks/useTableId'

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart()
  const tableId = useTableId()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-lg font-medium text-slate-700">Your cart is empty</p>
        <Link to={`/?table=${tableId}`} className="btn-primary mt-4 inline-flex">
          Browse menu
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-4">
      <h1 className="mb-4 text-xl font-bold">Your order</h1>
      <div className="space-y-3">
        {items.map(({ menuItem, quantity }) => (
          <div key={menuItem.id} className="card flex gap-3 p-3">
            <img
              src={menuItem.image}
              alt=""
              className="h-16 w-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <p className="font-medium">{menuItem.name}</p>
              <p className="text-sm text-brand-600">₹{menuItem.price}</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                  className="rounded-lg border p-1"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                  className="rounded-lg border p-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeItem(menuItem.id)}
                  className="ml-auto text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 card p-4">
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-brand-600">₹{total}</span>
        </div>
        <Link
          to={`/checkout?table=${tableId}`}
          className="btn-primary mt-4 w-full"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  )
}
