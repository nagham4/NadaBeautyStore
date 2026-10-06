import { createServerFn } from '@tanstack/react-start'
import { createClient } from '@supabase/supabase-js'
import { normalize } from '../components/product-data'

export const getProduct = createServerFn({ method: 'GET' })
  .inputValidator(data => ({ id: Number.isSafeInteger(Number(data?.id)) && Number(data.id) > 0 ? Number(data.id) : null }))
  .handler(async ({ data }) => {
    if (!data.id) return null
    const key = process.env['SUPABASE_PUBLISHABLE_KEY']
    const url = process.env['SUPABASE_URL']
    if (!key || !url) throw new Error('تعذر الاتصال بالمتجر')
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers)
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
        headers.set('apikey', key)
        return fetch(input, { ...init, headers })
      } },
    })
    const { data: product, error } = await client.from('products')
      .select('id,name,brand,category,price,old,image,images,badge,desc,in_stock,active')
      .eq('id', data.id).eq('active', true).maybeSingle()
    if (error) throw new Error('تعذر تحميل المنتج، حاولي مرة أخرى')
    return product ? normalize(product) : null
  })