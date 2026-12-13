import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTableId } from '../hooks/useTableId'
import { subscribeOrdersByTable } from '../services/orders'
import type { Order } from '../types'

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Served'] as const

export default function OrderStatus() {
  const { orderId } = useParams()
  const tableId = useTableId()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const unsub = subscribeOrdersByTable(tableId, (list) => {
      const found = list.find((o) => o.id === orderId) || null
      setOrder(found)
    })
    return unsub
  }, [orderId, tableId])

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-slate-500">Loading order…</p>
        <Link to={`/?table=${tableId}`} className="btn-secondary mt-4 inline-flex">
          Back to menu
        </Link>
      </div>
    )
  }

  const stepIndex = STATUS_STEPS.indexOf(
    order.status as (typeof STATUS_STEPS)[number]
  )

  return (
    <div className="mx-auto max-w-lg px-4 pb-24 pt-4">
      <h1 className="text-xl font-bold">Order confirmed</h1>
      <p className="mt-1 text-sm text-slate-500">
        #{order.id.slice(-8)} · Table {order.tableId}
      </p>

      <div className="card mt-6 p-4">
        <p className="mb-4 text-sm font-medium text-slate-500">Status</p>
        <div className="flex flex-col gap-3">
          {STATUS_STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  i <= stepIndex
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={
                  i <= stepIndex ? 'font-semibold text-slate-900' : 'text-slate-400'
                }
              >
                {s}
              </span>
            </div>
          ))}
          {order.status === 'Cancelled' && (
            <p className="font-semibold text-red-600">Cancelled</p>
          )}
        </div>
      </div>

      <div className="card mt-4 divide-y divide-slate-100">
        {order.items.map((it) => (
          <div key={it.menuItemId} className="flex justify-between px-4 py-3 text-sm">
            <span>
              {it.name} × {it.quantity}
            </span>
            <span>₹{it.price * it.quantity}</span>
          </div>
        ))}
        <div className="flex justify-between px-4 py-3 font-bold">
          <span>Total</span>
          <span>₹{order.total}</span>
        </div>
      </div>

      <Link to={`/?table=${tableId}`} className="btn-secondary mt-6 w-full">
        Order more
      </Link>
    </div>
  )
}
