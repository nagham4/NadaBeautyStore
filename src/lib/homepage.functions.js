import { createServerFn } from '@tanstack/react-start'
import { createClient } from '@supabase/supabase-js'

export const getHomepageImage = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']
  const url = process.env['SUPABASE_URL']
  if (!key || !url) return ''
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers)
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
      headers.set('apikey', key)
      return fetch(input, { ...init, headers })
    } },
  })
  const { data, error } = await client.from('homepage_settings').select('hero_image').eq('id', 'home').maybeSingle()
  if (error) throw new Error('تعذر تحميل الصورة الرئيسية')
  return data?.hero_image || ''
})
