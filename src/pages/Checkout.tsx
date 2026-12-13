import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useTableId, tableQuery } from '../hooks/useTableId'
import { useAuth } from '../context/AuthContext'
import { createOrder } from '../services/orders'
import { isDemoMode } from '../firebase'

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const tableId = useTableId()
  const { ensureCustomer, user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!tableId) return <Navigate to="/invalid-table" replace />

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>Cart is empty.</p>
        <Link to={`/menu${tableQuery(tableId)}`} className="btn-primary mt-4 inline-flex">
          Menu
        </Link>
      </div>
    )
  }

  const handlePlaceOrder = async () => {
    setSubmitting(true)
    setError('')
    try {
      // Ensure anonymous (or existing) customer session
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

      const orderId = await createOrder(tableId, items, customerId)
      clearCart()
      navigate(`/order/${orderId}${tableQuery(tableId)}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-24 pt-4">
      <h1 className="mb-4 text-xl font-bold">Checkout</h1>

      <div className="card mb-4 p-4">
        <p className="text-sm text-slate-500">Table</p>
        <p className="text-lg font-semibold">{tableId}</p>
      </div>

      <div className="card mb-4 divide-y divide-slate-100">
        {items.map(({ menuItem, quantity }) => (
          <div key={menuItem.id} className="flex justify-between px-4 py-3 text-sm">
            <span>
              {menuItem.name} × {quantity}
            </span>
            <span className="font-medium">₹{menuItem.price * quantity}</span>
          </div>
        ))}
        <div className="flex justify-between px-4 py-3 font-bold">
          <span>Total</span>
          <span className="text-brand-600">₹{total}</span>
        </div>
      </div>

      {isDemoMode && (
        <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <strong>Demo mode:</strong> order is kept in memory for this browser
          session only. It is not stored in Firebase.
        </p>
      )}

      {error && (
        <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        onClick={handlePlaceOrder}
        disabled={submitting}
        className="btn-primary w-full"
      >
        {submitting ? 'Placing order…' : 'Place order'}
      </button>
    </div>
  )
}
