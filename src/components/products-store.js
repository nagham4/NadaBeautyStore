import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { images, products as fallback } from './store-data'

export const resolveImage = src => src && src.startsWith('@') ? images[src.slice(1)] || '' : src
export const normalize = p => ({ ...p, price: Number(p.price), old: p.old == null ? null : Number(p.old), image: resolveImage(p.image) })

let cache = null
export function useProducts() {
  const [list, setList] = useState(cache || fallback)
  useEffect(() => {
    supabase.from('products').select('*').eq('active', true).order('sort').order('id').then(({ data }) => {
      if (data) { cache = data.map(normalize); setList(cache) }
    })
  }, [])
  return list
}
