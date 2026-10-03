// Mock admin services. Each resource mirrors an ASP.NET Core admin endpoint
// (e.g. GET/POST/PUT/DELETE /api/admin/coupons). To connect the real API,
// replace the body of `request` below with fetch calls + JWT header.
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 250))
const read = (k, seed) => {
  if (typeof window === 'undefined') return seed
  try { const v = JSON.parse(localStorage.getItem('nadi-admin-' + k)); if (v) return v } catch {}
  localStorage.setItem('nadi-admin-' + k, JSON.stringify(seed)); return seed
}
const write = (k, v) => localStorage.setItem('nadi-admin-' + k, JSON.stringify(v))

function createResource(key, endpoint, seed) {
  return {
    endpoint,
    list: () => delay(read(key, seed)),
    create: (item) => { const all = read(key, seed); const row = { ...item, id: Date.now() }; write(key, [...all, row]); return delay(row) },
    update: (id, patch) => { const all = read(key, seed).map((x) => (x.id === id ? { ...x, ...patch } : x)); write(key, all); return delay(all.find((x) => x.id === id)) },
    remove: (id) => { write(key, read(key, seed).filter((x) => x.id !== id)); return delay(true) },
  }
}

export const categoriesApi = createResource('categories', '/api/admin/categories', [
  { id: 1, name: 'العناية بالبشرة', slug: 'skincare', image: '', sort: 1, active: true },
  { id: 2, name: 'المكياج', slug: 'makeup', image: '', sort: 2, active: true },
  { id: 3, name: 'العناية بالشعر', slug: 'hair', image: '', sort: 3, active: true },
  { id: 4, name: 'العناية بالجسم', slug: 'body', image: '', sort: 4, active: true },
  { id: 5, name: 'العطور', slug: 'perfume', image: '', sort: 5, active: true },
  { id: 6, name: 'الأدوات', slug: 'tools', image: '', sort: 6, active: true },
])
export const brandsApi = createResource('brands', '/api/admin/brands', [
  { id: 1, name: 'CeraVe', slug: 'cerave', active: true },
  { id: 2, name: 'The Ordinary', slug: 'the-ordinary', active: true },
  { id: 3, name: 'La Roche-Posay', slug: 'la-roche-posay', active: true },
])
export const couponsApi = createResource('coupons', '/api/admin/coupons', [
  { id: 1, code: 'SAVE15', type: 'fixed', value: 15, min: 100, expires: '2026-12-31', active: true },
  { id: 2, code: 'NADA10', type: 'percent', value: 10, min: 0, expires: '2026-11-30', active: true },
])
export const zonesApi = createResource('zones', '/api/admin/shipping-zones', [
  { id: 1, name: 'الضفة الغربية', fee: 20, active: true },
  { id: 2, name: 'القدس', fee: 30, active: true },
  { id: 3, name: 'الداخل', fee: 70, active: true },
])
export const faqsApi = createResource('faqs', '/api/admin/faqs', [
  { id: 1, question: 'كم تستغرق مدة التوصيل؟', answer: 'من يومين إلى أربعة أيام عمل.', sort: 1, active: true },
  { id: 2, question: 'هل الدفع عند الاستلام؟', answer: 'نعم، الدفع نقداً عند استلام الطلب.', sort: 2, active: true },
])
export const inventoryApi = createResource('inventory', '/api/admin/product-variants', [
  { id: 1, product: 'CeraVe Cleanser', variant: '30ml', sku: 'CRV-CL-30', stock: 3 },
  { id: 2, product: 'CeraVe Cleanser', variant: '236ml', sku: 'CRV-CL-236', stock: 18 },
  { id: 3, product: 'The Ordinary Niacinamide', variant: '30ml', sku: 'TO-NIA-30', stock: 0 },
  { id: 4, product: 'La Roche-Posay Anthelios', variant: '50ml', sku: 'LRP-ANT-50', stock: 9 },
])
export const LOW_STOCK = 5

const defaultSettings = {
  storeName: 'ندى', logo: '', phone: '', whatsapp: '', instagram: '',
  about: '', shippingPolicy: '', returnPolicy: '', defaultShipping: 20, freeShippingThreshold: 200,
}
export const settingsApi = {
  endpoint: '/api/admin/settings',
  get: () => delay({ ...defaultSettings, ...read('settings', defaultSettings) }),
  save: (s) => { write('settings', s); return delay(s) },
}
