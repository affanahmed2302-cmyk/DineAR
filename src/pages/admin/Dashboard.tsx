import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { subscribeAllOrders, updateOrderStatus } from '../../services/orders'
import { subscribeAllRequests, updateRequestStatus } from '../../services/requests'
import type { Order, OrderStatus, ServiceRequest, RequestStatus } from '../../types'
import { isDemoMode, isFirebaseConfigured } from '../../firebase'
import { LogOut } from 'lucide-react'

const ORDER_STATUSES: OrderStatus[] = [
  'Pending', 'Accepted', 'Preparing', 'Ready', 'Served', 'Cancelled',
]
const REQUEST_STATUSES: RequestStatus[] = ['Pending', 'Acknowledged', 'Completed']

export default function AdminDashboard() {
  const { user, logout, loading, isStaff, staffChecked } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [tab, setTab] = useState<'orders' | 'requests'>('orders')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [tableFilter, setTableFilter] = useState('')

  const demoAccess = isDemoMode || !isFirebaseConfigured
  const canAccess = demoAccess || (staffChecked && isStaff)

  useEffect(() => {
    if (!canAccess) return
    const u1 = subscribeAllOrders(setOrders)
    const u2 = subscribeAllRequests(setRequests)
    return () => {
      u1()
      u2()
    }
  }, [canAccess])

  if (loading || (!demoAccess && !staffChecked)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  if (!canAccess) {
    return <Navigate to="/admin/login" replace />
  }

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === 'All' || o.status === statusFilter
    const matchTable = !tableFilter || o.tableId.toLowerCase().includes(tableFilter.toLowerCase())
    return matchStatus && matchTable
  })

  const pendingOrders = orders.filter((o) =>
    ['Pending', 'Accepted', 'Preparing', 'Ready'].includes(o.status)
  ).length
  const pendingRequests = requests.filter((r) => r.status === 'Pending').length

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">DineAR Staff</h1>
            <p className="text-xs text-slate-500">
              {user?.email || 'Demo session'}
              {demoAccess && (
                <span className="ml-1 font-semibold text-amber-600">· DEMO MODE (in-memory)</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/?table=T01" className="btn-secondary text-xs">
              Customer view
            </Link>
            {user && (
              <button onClick={() => logout()} className="btn-secondary text-xs">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card p-4">
            <p className="text-xs text-slate-500">Active orders</p>
            <p className="text-2xl font-bold">{pendingOrders}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-slate-500">Pending requests</p>
            <p className="text-2xl font-bold">{pendingRequests}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-slate-500">Total orders</p>
            <p className="text-2xl font-bold">{orders.length}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-slate-500">Total requests</p>
            <p className="text-2xl font-bold">{requests.length}</p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            onClick={() => setTab('orders')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'orders' ? 'bg-brand-500 text-white' : 'bg-white text-slate-600'
            }`}
          >
            Orders
          </button>
          <button
            onClick={() => setTab('requests')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'requests' ? 'bg-brand-500 text-white' : 'bg-white text-slate-600'
            }`}
          >
            Service requests
          </button>
        </div>

        {tab === 'orders' && (
          <>
            <div className="mb-3 flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
              >
                <option value="All">All statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                placeholder="Filter table…"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
              />
            </div>
            <div className="space-y-3">
              {filteredOrders.length === 0 && (
                <p className="rounded-2xl bg-white p-8 text-center text-slate-500">
                  No orders yet. Place an order from the customer menu.
                </p>
              )}
              {filteredOrders.map((order) => (
                <div key={order.id} className="card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        Table {order.tableId}{' '}
                        <span className="text-xs font-normal text-slate-400">#{order.id.slice(-6)}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm text-slate-600">
                    {order.items.map((it) => (
                      <li key={it.menuItemId}>
                        {it.name} × {it.quantity} — ₹{it.unitPrice * it.quantity}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 font-bold text-brand-600">₹{order.clientTotal}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'requests' && (
          <div className="space-y-3">
            {requests.length === 0 && (
              <p className="rounded-2xl bg-white p-8 text-center text-slate-500">
                No service requests yet.
              </p>
            )}
            {requests.map((req) => (
              <div key={req.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">
                    {req.category} · Table {req.tableId}
                  </p>
                  {req.note && <p className="text-sm text-slate-500">{req.note}</p>}
                  <p className="text-xs text-slate-400">
                    {new Date(req.createdAt).toLocaleString()}
                  </p>
                </div>
                <select
                  value={req.status}
                  onChange={(e) =>
                    updateRequestStatus(req.id, e.target.value as RequestStatus)
                  }
                  className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                >
                  {REQUEST_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
