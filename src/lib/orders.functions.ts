import { createServerFn } from '@tanstack/react-start'
import { createClient } from '@supabase/supabase-js'

function publicClient() {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!
  return createClient(
    process.env['SUPABASE_URL']!,
    key,
    { auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
      global: { fetch: (input, init) => {
        const h = new Headers(init?.headers)
        if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization')
        h.set('apikey', key)
        return fetch(input, { ...init, headers: h })
      } } }
  )
}

export const createOrder = createServerFn({ method: 'POST' })
  .inputValidator((input: Record<string, unknown>) => {
    const str = (v: unknown, max: number) =>
      typeof v === 'string' && v.trim().length ? v.trim().slice(0, max) : null
    const customer_name = str(input['customer_name'], 120)
    const phone = str(input['phone'], 20)
    const address = str(input['address'], 300)
    if (!customer_name || !phone || !address) throw new Error('الرجاء إكمال الاسم ورقم الهاتف والعنوان')
    if (!/^[0-9+ \-]{8,15}$/.test(phone)) throw new Error('رقم الهاتف غير صالح')
    const raw = Array.isArray(input['items']) ? input['items'] : []
    const items = (raw as Record<string, unknown>[]).map((x) => ({
      id: Number(x?.['id']) || 0,
      name: String(x?.['name'] || '').slice(0, 200),
      brand: String(x?.['brand'] || '').slice(0, 100),
      price: Math.max(0, Number(x?.['price']) || 0),
      qty: Math.min(99, Math.max(1, Number(x?.['qty']) || 1)),
      image: String(x?.['image'] || '').slice(0, 600),
    })).filter((x) => x.name)
    if (!items.length) throw new Error('سلتكِ فارغة')
    const clamp = (v: unknown) => Math.max(0, Math.min(999999, Math.round(Number(v) || 0)))
    return {
      customer_name, phone, address,
      notes: str(input['notes'], 500) || '',
      items,
      subtotal: clamp(input['subtotal']),
      discount: clamp(input['discount']),
      total: clamp(input['total']),
    }
  })
  .handler(async ({ data }) => {
    const code = 'ND' + String(Math.floor(10000 + Math.random() * 90000))
    const { error } = await publicClient().from('orders').insert({ code, ...data })
    if (error) { console.error('createOrder failed:', error.message); throw new Error('تعذر حفظ الطلب، حاولي مرة أخرى') }
    return { code }
  })

export const trackOrder = createServerFn({ method: 'GET' })
  .inputValidator((input: Record<string, unknown>) => {
    const code = typeof input['code'] === 'string' ? input['code'].trim().toUpperCase().replace(/\s+/g, '') : ''
    const phone = typeof input['phone'] === 'string' ? input['phone'].trim() : ''
    if (!code || !phone) throw new Error('أدخلي رقم الطلب ورقم الهاتف')
    return { code, phone }
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('code, status, created_at, total, phone, items, customer_name')
      .eq('code', data.code)
      .maybeSingle()
    if (error) { console.error('trackOrder failed:', error.message); throw new Error('حدث خطأ، حاولي لاحقاً') }
    if (!order) return { found: false as const }
    const digits = (s: string) => s.replace(/\D/g, '')
    if (digits(order['phone']).slice(-9) !== digits(data.phone).slice(-9)) return { found: false as const }
    return {
      found: true as const,
      order: {
        code: order['code'] as string,
        status: order['status'] as string,
        created_at: order['created_at'] as string,
        total: order['total'] as number,
        items: (order['items'] as { name: string; qty: number; price: number }[]) || [],
        customer_name: order['customer_name'] as string,
      },
    }
  })
