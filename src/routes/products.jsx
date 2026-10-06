import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Breadcrumb, Footer, Header, Icon, ProductCard, Toast } from '../components/StoreShell'
import { categories } from '../components/store-data'
import { useProducts } from '../components/products-store'

export const Route=createFileRoute('/products')({
 validateSearch:(search)=>({
  category: typeof search.category==='string'? search.category : undefined,
  q: typeof search.q==='string'? search.q : undefined
 }),
 head:()=>({meta:[{title:'المتجر | ندى للعناية والجمال'},{name:'description',content:'تسوقي منتجات العناية بالبشرة والمكياج والشعر والعطور وأدوات التجميل الأصلية.'},{property:'og:title',content:'المتجر | ندى'},{property:'og:description',content:'منتجات أصلية لكل احتياجات جمالكِ مع توصيل سريع ودفع عند الاستلام.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Products
})

const countFor=(products,cat)=>cat==='offers'?products.filter(p=>p.old).length:cat?products.filter(p=>p.category===cat).length:products.length
const makeChips=products=>[{slug:undefined,label:`الكل (${products.length})`},...categories.map(c=>({slug:c.slug,label:`${c.label} (${countFor(products,c.slug)})`}))]
const makeBrands=products=>[...new Set(products.map(p=>p.brand))]

function Products(){
 const products=useProducts();const chips=makeChips(products);const brands=makeBrands(products)
 const {category:cat,q:initialQ}=Route.useSearch()
 const navigate=useNavigate()
 const [search,setSearch]=useState(initialQ||'')
 useEffect(()=>{setSearch(initialQ||'')},[initialQ])
 const [minPrice,setMinPrice]=useState(''),[maxPrice,setMaxPrice]=useState(''),[selectedBrands,setSelectedBrands]=useState([]);const [sort,setSort]=useState('popular');const [filter,setFilter]=useState(false);const [toast,setToast]=useState(false)
 const setCat=slug=>navigate({to:'/products',search:{category:slug,q:initialQ}})
 const meta=categories.find(c=>c.slug===cat)
 const add=()=>{setToast(true);setTimeout(()=>setToast(false),1800)}
 const shown=useMemo(()=>{
  let list=cat==='offers'?products.filter(p=>p.old):cat?products.filter(p=>p.category===cat):products
  if(search)list=list.filter(p=>p.name.includes(search)||p.brand.toLowerCase().includes(search.toLowerCase()))
  if(minPrice!=='')list=list.filter(p=>p.price>=Number(minPrice))
   if(maxPrice!=='')list=list.filter(p=>p.price<=Number(maxPrice))
   if(selectedBrands.length)list=list.filter(p=>selectedBrands.includes(p.brand))
   return [...list].sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0)
 },[search,sort,cat,products,minPrice,maxPrice,selectedBrands])
 return <div dir="rtl"><Header/><main className="page"><Breadcrumb items={meta?[meta.label]:['جميع المنتجات']}/><section className="catalog-intro"><div className="wrap"><span>مخزون أصلي مضمون • شحن خلال 24 ساعة</span><h1>{meta?meta.heading:'كل منتجات المتجر'}</h1><p>{meta?meta.intro:'تسوقي كل منتجات ندى الأصلية: عناية بالبشرة، مكياج، شعر، جسم، عطور وأدوات تجميل — بخصومات وتوصيل سريع.'}</p><div className="stats"><b>{products.length} <small>مستحضراً متوفراً</small></b><b>100% <small>أصالة وجودة</small></b><b>4.9★ <small>تقييم المشترين</small></b></div></div></section><section className="wrap catalog-controls"><div className="chips">{chips.map(c=><button key={c.label} className={(c.slug||undefined)===(cat||undefined)?'active':undefined} onClick={()=>setCat(c.slug)}>{c.label}</button>)}</div><div className="catalog-bar"><button className="filter-toggle" onClick={()=>setFilter(!filter)}><Icon>tune</Icon> تصفية النتائج</button><div className="catalog-search"><Icon>search</Icon><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحثي في النتائج"/></div><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="ترتيب المنتجات"><option value="popular">الأكثر مبيعاً ورواجاً</option><option value="low">السعر: من الأقل للأعلى</option><option value="high">السعر: من الأعلى للأقل</option></select></div><div className="catalog-layout"><aside className={filter?'open':''}><div className="aside-head"><h3>تصفية دقيقة</h3><button onClick={()=>setFilter(false)} className="icon-button"><Icon>close</Icon></button></div><fieldset><legend>نطاق السعر (شيكل ₪)</legend><div className="price-inputs"><input type="number" min="0" aria-label="أقل سعر" placeholder="من" value={minPrice} onChange={e=>setMinPrice(e.target.value)}/><span>—</span><input type="number" min="0" aria-label="أعلى سعر" placeholder="إلى" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}/></div></fieldset><fieldset><legend>العلامة التجارية</legend>{brands.map(x=><label key={x}><input type="checkbox" checked={selectedBrands.includes(x)} onChange={()=>setSelectedBrands(b=>b.includes(x)?b.filter(v=>v!==x):[...b,x])}/> {x}</label>)}</fieldset><button className="primary-button wide" onClick={()=>setFilter(false)}><Icon>check</Icon> تطبيق التصفية</button><button className="text-button" onClick={()=>{setMinPrice('');setMaxPrice('');setSelectedBrands([])}}>مسح التصفية</button></aside><div className="catalog-results"><p className="result-count">يتم عرض <strong>{shown.length}</strong> من أصل {countFor(products,cat)} منتج متوفر</p><div className="product-grid catalog-grid">{shown.map(p=><ProductCard key={p.id} product={p} onAdd={add}/>)}</div>{!shown.length&&<div className="empty">لا توجد منتجات تطابق بحثكِ</div>}</div></div></section></main><Footer/><Toast show={toast}/></div>
}
