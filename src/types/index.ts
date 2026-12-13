export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Cancelled'

export type RequestStatus = 'Pending' | 'Acknowledged' | 'Completed'

export type ServiceCategory =
  | 'Call Waiter'
  | 'Water'
  | 'Tissues'
  | 'Napkins'
  | 'Cutlery'
  | 'General Assistance'

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  modelSrc?: string
  available: boolean
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
}

export interface OrderItem {
  menuItemId: string
  name: string
  unitPrice: number
  quantity: number
}

export interface Order {
  id: string
  restaurantId: string
  customerId: string
  tableId: string
  items: OrderItem[]
  /** Display total from client — NOT authoritative without Cloud Function. */
  clientTotal: number
  status: OrderStatus
  createdAt: number
  updatedAt: number
}

export interface ServiceRequest {
  id: string
  restaurantId: string
  customerId: string
  tableId: string
  category: ServiceCategory
  note?: string
  status: RequestStatus
  createdAt: number
  updatedAt: number
}

export interface StaffUser {
  uid: string
  email: string
  displayName?: string
  role: 'admin' | 'staff'
}
