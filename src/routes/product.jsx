import { createFileRoute, Link, useNavigate, useRouter, notFound } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { queryOptions, useQueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query'
import useEmblaCarousel from 'embla-carousel-react'
import { Breadcrumb, Footer, Header, Icon, Toast } from '../components/StoreShell'
import { categories } from '../components/store-data'
import { addToCart } from '../components/cart-store'
import { toggleFavorite, useFavorites } from '../components/favorites-store'
import { getProduct } from '../lib/products.functions'

const productQuery = id => queryOptions({ queryKey: ['product', id], queryFn: () => getProduct({data:{id}}), staleTime: 0 })
export const Route=createFileRoute('/product')({
 validateSearch: search => ({id: Number.isSafeInteger(Number(search.id)) && Number(search.id)>0 ? Number(search.id) : undefined}),
 loaderDeps: ({search}) => ({id:search.id}),
 loader: async ({context,deps}) => {
  const product=await context.queryClient.ensureQueryData(productQuery(deps.id))
  if(!product) throw notFound()
  return product
 },
 pendingMs: 200,
 pendingComponent: () => <div dir="rtl"><Header/><main className="wrap product-loading" role="status">جارٍ تحميل المنتج...</main><Footer/></div>,
 errorComponent: ProductError,
 notFoundComponent: () => <div dir="rtl"><Header/><main className="wrap empty-state"><Icon>search_off</Icon><h1>المنتج غير موجود أو لم يعد معروضاً</h1><Link to="/products" className="primary-button">العودة إلى المنتجات</Link></main><Footer/></div>,
 head: ({loaderData:p}) => ({meta:[
  {title:p?`${p.name} | ندى`:'منتج غير متاح | ندى'},
  {name:'description',content:p?.desc||'تفاصيل منتجات ندى للعناية والجمال.'},
  {property:'og:title',content:p?`${p.name} | ندى`:'منتج غير متاح | ندى'},
  {property:'og:description',content:p?.desc||'تفاصيل منتجات ندى للعناية والجمال.'},
  {property:'og:type',content:'product'},{name:'twitter:card',content:'summary_large_image'},
  ...(p?.image?.startsWith('https://')?[{property:'og:image',content:p.image},{name:'twitter:image',content:p.image}]:[]),
  ...(!p?[{name:'robots',content:'noindex'}]:[]),
 ]}),
 component:Product,
})
function ProductError(){
 const router=useRouter();const boundary=useQueryErrorResetBoundary()
 return <div dir="rtl"><Header/><main className="wrap empty-state"><h1>تعذر تحميل المنتج</h1><button className="primary-button" onClick={()=>{boundary.reset();router.invalidate()}}>إعادة المحاولة</button><Link to="/products" className="text-button">العودة إلى المتجر</Link></main><Footer/></div>
}
function Product(){
 const {id}=Route.useSearch();const {data:product}=useSuspenseQuery(productQuery(id))
 if(!product) return null
 return <ProductDetails key={product.id} product={product}/>
}
function ProductDetails({product:p}){
 const [qty,setQty]=useState(1),[toast,setToast]=useState(false),[selected,setSelected]=useState(0)
 const navigate=useNavigate();const timer=useRef(null);const favorites=useFavorites()
 const [carousel,embla]=useEmblaCarousel({direction:'rtl',loop:false})
 useEffect(()=>()=>clearTimeout(timer.current),[])
 useEffect(()=>{
  if(!embla) return
  const select=()=>setSelected(embla.selectedScrollSnap())
  embla.on('select',select); select()
  return ()=>{embla.off('select',select)}
 },[embla])
 const available=p.in_stock!==false
 const add=()=>{if(!available)return;addToCart(p,qty);setToast(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(false),1800)}
 const photos=p.images?.length?p.images:[p.image]
 const category=categories.find(c=>c.slug===p.category)
 return <div dir="rtl"><Header/><main className="page" key={p.id}><Breadcrumb items={[category?.label||'المنتجات',p.name]}/><section className="wrap detail">
  <div className="gallery">
   <div className="gallery-tags">{p.old>p.price&&<span>وفّري {(p.old-p.price).toFixed(2).replace(/\.00$/,'')} ₪</span>}{p.badge&&<span>{p.badge}</span>}</div>
   <div className="gallery-viewport" ref={carousel}><div className="gallery-track">{photos.map((src,i)=><div className="gallery-slide" key={src}><img src={src} alt={`${p.name}${i?` — صورة ${i+1}`:''}`} fetchPriority={i===0?'high':'auto'}/></div>)}</div></div>
   {photos.length>1&&<div className="gallery-thumbnails" aria-label="صور المنتج">{photos.map((src,i)=><button className={selected===i?'selected':''} aria-label={`عرض الصورة ${i+1}`} aria-pressed={selected===i} key={src} onClick={()=>embla?.scrollTo(i)}><img src={src} alt=""/></button>)}</div>}
  </div>
  <div className="product-info"><p className="brand-name">{p.brand}</p><h1>{p.name}</h1><p className="product-description">{p.desc}</p><div className="detail-price"><small>السعر الحالي شامل الضريبة</small><strong>{p.price} ₪</strong>{p.old>p.price&&<del>{p.old} ₪</del>}</div>
   <div className={'stock '+(!available?'unavailable':'')}><Icon>{available?'check_circle':'remove_shopping_cart'}</Icon><b>{available?'متوفر وجاهز للطلب':'نفدت الكمية حالياً'}</b></div>
   <div className="buy-row"><div className="stepper"><button aria-label="تقليل الكمية" disabled={qty===1||!available} onClick={()=>setQty(q=>Math.max(1,q-1))}><Icon>remove</Icon></button><b aria-live="polite">{qty}</b><button aria-label="زيادة الكمية" disabled={qty===99||!available} onClick={()=>setQty(q=>Math.min(99,q+1))}><Icon>add</Icon></button></div><button className="primary-button grow" disabled={!available} onClick={add}><Icon>shopping_bag</Icon> {available?`أضف إلى السلة (${(p.price*qty).toFixed(2).replace(/\.00$/,'')} ₪)`:'نفدت الكمية'}</button></div>
   <button className="quick-buy" disabled={!available} onClick={()=>{if(available){addToCart(p,qty);navigate({to:'/cart'})}}}><Icon>flash_on</Icon> شراء سريع بدون تسجيل</button>
   <button className="detail-favorite text-button" aria-pressed={favorites.includes(p.id)} onClick={()=>toggleFavorite(p.id)}><Icon>{favorites.includes(p.id)?'favorite':'favorite_border'}</Icon>{favorites.includes(p.id)?'إزالة من المفضلة':'حفظ في المفضلة'}</button>
  </div>
 </section><section className="trust-strip wrap"><div><Icon>local_shipping</Icon><span><b>توصيل لبيتكِ</b>حتى باب المنزل</span></div><div><Icon>payments</Icon><span><b>الدفع عند الاستلام</b>كاش عند الاستلام</span></div><div><Icon>workspace_premium</Icon><span><b>خدمة ما بعد الطلب</b><Link to="/returns">الاستبدال والاسترجاع</Link></span></div></section>
 <section className="wrap product-tabs"><div className="tab-content"><h2>وصف المنتج</h2><p>{p.desc||'تفاصيل إضافية غير متوفرة حالياً.'}</p></div></section></main><Footer/><Toast show={toast}/></div>
}
