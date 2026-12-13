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

/** Demo in-memory store — session only, clearly not Firebase. */
const demoOrders: Order[] = []

function makeId() {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Build order items using trusted menu prices (not client-supplied prices).
 * clientTotal is stored for display; production should recompute via Cloud Function.
 */
function buildTrustedItems(items: CartItem[]) {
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
  const orderItems = buildTrustedItems(items)
  if (orderItems.length === 0) throw new Error('Cart is empty')
  const clientTotal = orderItems.reduce(
    (s, i) => s + i.unitPrice * i.quantity,
    0
  )
  const now = Date.now()
  const payload = {
    customerId: customerId || `demo_${sessionStorage.getItem('dinear_demo_uid') || 'guest'}`,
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

  const ref = await addDoc(collection(db, COLLECTION), payload)
  return ref.id
}

export function subscribeMyOrders(
  customerId: string,
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    const filtered = demoOrders.filter((o) => o.customerId === customerId || o.customerId.startsWith('demo_'))
    callback(filtered)
    const id = setInterval(() => {
      callback(demoOrders.filter((o) => o.customerId === customerId || o.customerId.startsWith('demo_')))
    }, 1500)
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
    const find = () => demoOrders.find((o) => o.id === orderId) || null
    callback(find())
    const id = setInterval(() => callback(find()), 1500)
    return () => clearInterval(id)
  }

  // Single-doc listener; rules enforce ownership or staff
  return onSnapshot(doc(db, COLLECTION, orderId), (snap) => {
    if (!snap.exists()) {
      callback(null)
      return
    }
    const data = { id: snap.id, ...(snap.data() as Omit<Order, 'id'>) }
    // Extra client-side guard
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
