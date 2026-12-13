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
  modelSrc?: string // path or URL to .glb
  available: boolean
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
}

export interface OrderItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  tableId: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  createdAt: number
  updatedAt: number
}

export interface ServiceRequest {
  id: string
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
