import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { db, isDemoMode } from '../firebase'
import { MENU_ITEMS } from '../data/menu'
import type { CartItem, Order, OrderStatus } from '../types'

const COLLECTION = 'orders'

/**
 * Demo in-memory store — current browser session only.
 * NOT Firebase. Admin (subscribeAllOrders) sees all demo records;
 * customers (subscribeMyOrders / subscribeOrderById) see only their own session ID.
 */
const demoOrders: Order[] = []

function makeId() {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/**
 * WARNING: Client-side price lookup is NOT secure and is NOT authoritative.
 * A compromised client can change MENU_ITEMS or send arbitrary quantities.
 * Production MUST validate menuItemId, unitPrice, quantity and totals on a
 * trusted backend (see functions/README.md — createOrder Cloud Function design).
 * clientTotal is stored for UI display only.
 */
function buildDisplayItems(items: CartItem[]) {
  return items.map((c) => {
    const trusted = MENU_ITEMS.find((m) => m.id === c.menuItem.id)
    const unitPrice = trusted ? trusted.price : c.menuItem.price
    return {
      menuItemId: c.menuItem.id,
      name: trusted?.name ?? c.menuItem.name,
      unitPrice,
      quantity: Math.min(Math.max(1, Math.floor(c.quantity)), 99),
    }
  })
}

export async function createOrder(
  tableId: string,
  items: CartItem[],
  customerId: string
): Promise<string> {
  if (!customerId && !isDemoMode) {
    throw new Error('Customer must be authenticated before placing an order')
  }
  const orderItems = buildDisplayItems(items)
  if (orderItems.length === 0) throw new Error('Cart is empty')
  const clientTotal = orderItems.reduce(
    (s, i) => s + i.unitPrice * i.quantity,
    0
  )
  const now = Date.now()
  const payload = {
    customerId,
    tableId,
    items: orderItems,
    clientTotal,
    status: 'Pending' as OrderStatus,
    createdAt: now,
    updatedAt: now,
  }

  if (isDemoMode || !db) {
    const id = makeId()
    demoOrders.unshift({ id, ...payload })
    return id
  }

  // Direct client write is acceptable only for demos / until Cloud Function is deployed.
  // Prefer callable createOrder function in production (see functions/README.md).
  const ref = await addDoc(collection(db, COLLECTION), payload)
  return ref.id
}

export function subscribeMyOrders(
  customerId: string,
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    // Exact session match only — no broad demo_ prefix filter
    const filterOwn = () => demoOrders.filter((o) => o.customerId === customerId)
    callback(filterOwn())
    const id = setInterval(() => callback(filterOwn()), 1500)
    return () => clearInterval(id)
  }

  const q = query(
    collection(db, COLLECTION),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
    )
  })
}

/** Staff / demo admin: all orders. */
export function subscribeAllOrders(
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    callback([...demoOrders])
    const id = setInterval(() => callback([...demoOrders]), 1500)
    return () => clearInterval(id)
  }

  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
    )
  })
}

export function subscribeOrderById(
  orderId: string,
  customerId: string | null,
  callback: (order: Order | null) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    const find = () => {
      const o = demoOrders.find((x) => x.id === orderId) || null
      if (!o) return null
      // Customer may only see their own session's order
      if (customerId && o.customerId !== customerId) return null
      return o
    }
    callback(find())
    const id = setInterval(() => callback(find()), 1500)
    return () => clearInterval(id)
  }

  return onSnapshot(doc(db, COLLECTION, orderId), (snap) => {
    if (!snap.exists()) {
      callback(null)
      return
    }
    const data = { id: snap.id, ...(snap.data() as Omit<Order, 'id'>) }
    if (customerId && data.customerId !== customerId) {
      callback(null)
      return
    }
    callback(data)
  })
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (isDemoMode || !db) {
    const o = demoOrders.find((x) => x.id === orderId)
    if (o) {
      o.status = status
      o.updatedAt = Date.now()
    }
    return
  }
  await updateDoc(doc(db, COLLECTION, orderId), {
    status,
    updatedAt: Date.now(),
  })
}
