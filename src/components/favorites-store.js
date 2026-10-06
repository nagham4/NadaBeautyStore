import { useSyncExternalStore } from 'react'

const KEY = 'nadi-favorites-v1'
const empty = []
let ids = []
let loaded = false
const listeners = new Set()
const emit = () => listeners.forEach(listener => listener())
export function initFavorites() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
    ids = Array.isArray(saved) ? [...new Set(saved.filter(id => Number.isSafeInteger(id) && id > 0))] : []
  } catch { ids = [] }
  emit()
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch {}
  emit()
}
export function toggleFavorite(id) {
  initFavorites()
  ids = ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]
  save()
}
export function clearFavorites() { ids = []; save() }
export function useFavorites() {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener) }, () => ids, () => empty)
}