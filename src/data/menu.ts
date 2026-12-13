import type { MenuItem } from '../types'

/**
 * DineAR Bistro — demonstration menu.
 * modelSrc files are downloaded into public/models/ at build time (see scripts/fetch-models.mjs).
 */
export const RESTAURANT_NAME = 'DineAR Bistro'
export const RESTAURANT_TAGLINE = 'Order in AR · Taste in reality'

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'burger',
    name: 'Classic Bistro Burger',
    description:
      'Char-grilled beef patty, melted cheddar, tomato, crisp lettuce and house sauce on a toasted sesame bun.',
    price: 249,
    category: 'Mains',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=500&fit=crop',
    modelSrc: '/models/burger.glb',
    available: true,
  },
  {
    id: 'pizza',
    name: 'Wood-Fired Margherita',
    description:
      'San Marzano tomato, fresh mozzarella and basil on a blistered wood-fired crust.',
    price: 349,
    category: 'Mains',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d264?w=800&h=500&fit=crop',
    modelSrc: '/models/pizza.glb',
    available: true,
  },
  {
    id: 'fries',
    name: 'Bistro Fries',
    description: 'Double-cooked golden fries finished with sea salt.',
    price: 99,
    category: 'Sides',
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&h=500&fit=crop',
    modelSrc: '/models/fries.glb',
    available: true,
  },
  {
    id: 'curry',
    name: 'Butter Chicken Bowl',
    description:
      'Creamy tomato-butter curry with tender chicken — a house favourite.',
    price: 299,
    category: 'Mains',
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&h=500&fit=crop',
    modelSrc: '/models/curry.glb',
    available: true,
  },
  {
    id: 'rice',
    name: 'Steamed Jasmine Rice',
    description: 'Fragrant steamed rice — the perfect companion to our curry.',
    price: 79,
    category: 'Sides',
    image:
      'https://images.unsplash.com/photo-1516684669134-de6f7c473a2a?w=800&h=500&fit=crop',
    modelSrc: '/models/rice.glb',
    available: true,
  },
  {
    id: 'cake',
    name: 'Layer Chocolate Cake',
    description: 'Rich chocolate layers with a soft crumb — shareable or solo.',
    price: 179,
    category: 'Desserts',
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&h=500&fit=crop',
    modelSrc: '/models/cake.glb',
    available: true,
  },
  {
    id: 'donut',
    name: 'Glazed Donut Plate',
    description: 'Fresh yeast donuts with classic glaze and sprinkles.',
    price: 69,
    category: 'Desserts',
    image:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&h=500&fit=crop',
    modelSrc: '/models/donut.glb',
    available: true,
  },
]

export const CATEGORIES = ['All', 'Mains', 'Sides', 'Desserts'] as const

export const SERVICE_CATEGORIES = [
  'Call Waiter',
  'Water',
  'Tissues',
  'Napkins',
  'Cutlery',
  'General Assistance',
] as const
