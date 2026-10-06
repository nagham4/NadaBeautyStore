import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { products as fallback } from './store-data'
import { normalize } from './product-data'
export { resolveImage, normalize } from './product-data'

let cache = null
export function useProducts() {
  const [list, setList] = useState(fallback.map(normalize))
  useEffect(() => {
    supabase.from('products').select('*').eq('active', true).order('sort').order('id').then(({ data }) => {
      if (data) { cache = data.map(normalize); setList(cache) }
    })
  }, [])
  return list
}
