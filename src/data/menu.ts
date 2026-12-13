import type { MenuItem } from '../types'

/**
 * Seed menu for DineAR.
 * modelSrc points to public/models/*.glb — if the file is missing,
 * the ModelViewer component shows a clear placeholder instead of claiming AR works.
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'burger',
    name: 'Classic Beef Burger',
    description: 'Juicy beef patty, cheddar, lettuce, tomato and house sauce on a toasted bun.',
    price: 249,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop',
    modelSrc: '/models/burger.glb',
    available: true,
  },
  {
    id: 'pizza',
    name: 'Margherita Pizza',
    description: 'Wood-fired base, San Marzano tomato, fresh mozzarella and basil.',
    price: 349,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d264?w=600&h=400&fit=crop',
    modelSrc: '/models/pizza.glb',
    available: true,
  },
  {
    id: 'fries',
    name: 'Crispy Fries',
    description: 'Golden double-cooked fries with sea salt.',
    price: 99,
    category: 'Sides',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop',
    modelSrc: '/models/fries.glb',
    available: true,
  },
  {
    id: 'curry',
    name: 'Butter Chicken Curry',
    description: 'Creamy tomato-based curry with tender chicken, served with rice option.',
    price: 299,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&h=400&fit=crop',
    modelSrc: '/models/curry.glb',
    available: true,
  },
  {
    id: 'rice',
    name: 'Steamed Basmati Rice',
    description: 'Fragrant long-grain basmati rice.',
    price: 79,
    category: 'Sides',
    image: 'https://images.unsplash.com/photo-1516684669134-de6f7c473a2a?w=600&h=400&fit=crop',
    modelSrc: '/models/rice.glb',
    available: true,
  },
  {
    id: 'cake',
    name: 'Chocolate Lava Cake',
    description: 'Warm molten chocolate centre with vanilla ice cream.',
    price: 179,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=400&fit=crop',
    modelSrc: '/models/cake.glb',
    available: true,
  },
  {
    id: 'donut',
    name: 'Glazed Donut',
    description: 'Soft yeast donut with classic sugar glaze.',
    price: 69,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&h=400&fit=crop',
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
