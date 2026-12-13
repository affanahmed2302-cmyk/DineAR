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
import type { CartItem, Order, OrderStatus } from '../types'

const COLLECTION = 'orders'

/** In-memory store used only when Firebase is not configured (demo mode). */
const demoOrders: Order[] = []

function makeId() {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export async function createOrder(
  tableId: string,
  items: CartItem[]
): Promise<string> {
  const orderItems = items.map((c) => ({
    menuItemId: c.menuItem.id,
    name: c.menuItem.name,
    price: c.menuItem.price,
    quantity: c.quantity,
  }))
  const total = orderItems.reduce((s, i) => s + i.price * i.quantity, 0)
  const now = Date.now()

  if (isDemoMode || !db) {
    const id = makeId()
    demoOrders.unshift({
      id,
      tableId,
      items: orderItems,
      total,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    })
    return id
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    tableId,
    items: orderItems,
    total,
    status: 'Pending' as OrderStatus,
    createdAt: now,
    updatedAt: now,
  })
  return ref.id
}

export function subscribeOrders(
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    callback([...demoOrders])
    // Poll demo store lightly
    const id = setInterval(() => callback([...demoOrders]), 2000)
    return () => clearInterval(id)
  }

  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    const list: Order[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }))
    callback(list)
  })
}

export function subscribeOrdersByTable(
  tableId: string,
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    const filtered = demoOrders.filter((o) => o.tableId === tableId)
    callback(filtered)
    const id = setInterval(() => {
      callback(demoOrders.filter((o) => o.tableId === tableId))
    }, 2000)
    return () => clearInterval(id)
  }

  const q = query(
    collection(db, COLLECTION),
    where('tableId', '==', tableId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => {
    const list: Order[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }))
    callback(list)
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
