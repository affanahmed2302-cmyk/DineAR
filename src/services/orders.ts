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
import { getFunctions, httpsCallable } from 'firebase/functions'
import { app, db, isDemoMode, isFirebaseConfigured } from '../firebase'
import { MENU_ITEMS } from '../data/menu'
import { RESTAURANT_ID } from '../constants/restaurant'
import type { CartItem, Order, OrderStatus } from '../types'

const COLLECTION = 'orders'

/** Demo in-memory store — session only. */
const demoOrders: Order[] = []

function makeId() {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

const useCloudOrders =
  import.meta.env.VITE_USE_CLOUD_ORDERS === 'true' && isFirebaseConfigured

function buildDisplayItems(items: CartItem[]) {
  return items.map((c) => {
    const trusted = MENU_ITEMS.find((m) => m.id === c.menuItem.id)
    const unitPrice = trusted ? trusted.price : c.menuItem.price
    return {
      menuItemId: c.menuItem.id,
      name: trusted?.name ?? c.menuItem.name,
      unitPrice,
      quantity: Math.min(Math.max(1, Math.floor(Number(c.quantity))), 99),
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
  if (items.length === 0) throw new Error('Cart is empty')

  if (useCloudOrders && app && !isDemoMode) {
    const functions = getFunctions(app)
    const callable = httpsCallable<
      {
        tableId: string
        restaurantId: string
        items: { menuItemId: string; quantity: number }[]
      },
      { orderId: string; serverTotal: number }
    >(functions, 'createOrder')
    const result = await callable({
      tableId,
      restaurantId: RESTAURANT_ID,
      items: items.map((c) => ({
        menuItemId: c.menuItem.id,
        quantity: Math.min(Math.max(1, Math.floor(Number(c.quantity))), 99),
      })),
    })
    return result.data.orderId
  }

  const orderItems = buildDisplayItems(items)
  const clientTotal = orderItems.reduce(
    (s, i) => s + i.unitPrice * i.quantity,
    0
  )
  const now = Date.now()
  const payload = {
    restaurantId: RESTAURANT_ID,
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

  const ref = await addDoc(collection(db, COLLECTION), payload)
  return ref.id
}

export function subscribeMyOrders(
  customerId: string,
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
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
  return onSnapshot(
    q,
    (snap) => {
      callback(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      )
    },
    (err) => {
      console.error('subscribeMyOrders', err)
      callback([])
    }
  )
}

export function subscribeAllOrders(
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    callback([...demoOrders])
    const id = setInterval(() => callback([...demoOrders]), 1500)
    return () => clearInterval(id)
  }

  // Staff: all orders for this restaurant, newest first
  const q = query(
    collection(db, COLLECTION),
    where('restaurantId', '==', RESTAURANT_ID),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(
    q,
    (snap) => {
      callback(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      )
    },
    (err) => {
      console.error('subscribeAllOrders', err)
      callback([])
    }
  )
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
      if (customerId && o.customerId !== customerId) return null
      return o
    }
    callback(find())
    const id = setInterval(() => callback(find()), 1500)
    return () => clearInterval(id)
  }

  return onSnapshot(
    doc(db, COLLECTION, orderId),
    (snap) => {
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
    },
    (err) => {
      console.error('subscribeOrderById', err)
      callback(null)
    }
  )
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
