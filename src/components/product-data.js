import { images } from './store-data'

export const resolveImage = src => src && src.startsWith('@') ? images[src.slice(1)] || '' : src
export const normalize = p => ({
  ...p,
  price: Number(p.price),
  old: p.old == null ? null : Number(p.old),
  image: resolveImage(p.image),
  images: [...new Set([p.image, ...(Array.isArray(p.images) ? p.images : [])].map(resolveImage).filter(Boolean))],
})