import { useSyncExternalStore } from 'react'

const KEY = 'nadi-cart-v1'
const serverItems = []
let items = []
let loaded = false
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export function initCart() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { items = [] }
  emit()
}
function persist() {
  if (typeof window !== 'undefined') { try { localStorage.setItem(KEY, JSON.stringify(items)) } catch {} }
  emit()
}
export function addToCart(p, qty = 1) {
  initCart()
  if (p.in_stock === false) return
  const exists = items.some((x) => x.id === p.id)
  items = exists
    ? items.map((x) => (x.id === p.id ? { ...x, qty: Math.min(99, x.qty + qty) } : x))
    : [...items, { id: p.id, name: p.name, brand: p.brand, price: p.price, image: p.image, qty }]
  persist()
}
export function updateQty(id, d) {
  items = items.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(99, x.qty + d)) } : x))
  persist()
}
export function removeFromCart(id) { items = items.filter((x) => x.id !== id); persist() }
export function clearCart() { items = []; persist() }
export function useCart() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l) },
    () => items,
    () => serverItems
  )
}
