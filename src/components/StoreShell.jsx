import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { addToCart, initCart, useCart } from './cart-store'
import { initFavorites, toggleFavorite, useFavorites } from './favorites-store'

export function Icon({children}) { return <span className="material-symbols-outlined" aria-hidden="true">{children}</span> }

const navLinks=[
 ['/', 'الرئيسية', null],
 ['/products', 'العناية بالبشرة', 'skin'],
 ['/products', 'المكياج', 'makeup'],
 ['/products', 'العناية بالشعر', 'hair'],
 ['/products', 'العناية بالجسم', 'body'],
 ['/products', 'العطور', 'perfume'],
 ['/products', 'الأظافر وأدوات التجميل', 'tools'],
 ['/products', 'عروض خاصة %', 'offers'],
]

export function Header() {
 const [searchOpen,setSearchOpen]=useState(false)
 const [q,setQ]=useState('')
 const navigate=useNavigate()
 const logoClicks=useRef({count:0,startedAt:0,timer:null})
 useEffect(()=>()=>{ clearTimeout(logoClicks.current.timer) },[])
 const onLogoClick=e=>{
  if(e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const clicks=logoClicks.current
  const now=Date.now()
  clearTimeout(clicks.timer)
  if(now-clicks.startedAt>900){ clicks.count=0; clicks.startedAt=now }
  clicks.count+=1
  if(clicks.count===3){
   clicks.count=0
   clicks.startedAt=0
   navigate({to:'/auth'})
   return
  }
  clicks.timer=setTimeout(()=>{
   clicks.count=0
   clicks.startedAt=0
   navigate({to:'/'})
  },450)
 }
 const items=useCart()
 const favorites=useFavorites()
 const cartCount=items.reduce((s,x)=>s+x.qty,0)
 useEffect(()=>{ initCart(); initFavorites() },[])
 const doSearch=e=>{ e.preventDefault(); setSearchOpen(false); navigate({to:'/products', search: q.trim()?{q:q.trim()}:{} }) }
 return <>
  <div className="announcement"><div className="wrap announcement-inner"><span><Icon>verified</Icon> توصيل سريع لكافة المناطق • الدفع عند الاستلام متاح • منتجات أصلية ومضمونة 100%</span><span className="desktop-only"><Icon>support_agent</Icon> خدمة العملاء والواتساب</span></div></div>
  <header className="site-header">
   <div className="wrap header-main">
    <Link to="/" className="brand" onClick={onLogoClick}><strong>ندى</strong><span>للعناية والجمال</span><small>NADI BEAUTY ATELIER</small></Link>
    <form className={'search '+(searchOpen?'open':'')} onSubmit={doSearch}><Icon>search</Icon><input aria-label="بحث" value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحثي عن منتج، علامة تجارية، أو تصنيف..."/><button className="icon-button" type="button" onClick={()=>setSearchOpen(false)} aria-label="إغلاق البحث"><Icon>close</Icon></button></form>
     <div className="header-actions"><button className="icon-button mobile-search" onClick={()=>setSearchOpen(true)} aria-label="فتح البحث"><Icon>search</Icon></button><Link to="/favorites" className="soft-button" aria-label={`المفضلة (${favorites.length})`}><Icon>favorite</Icon><span>المفضلة</span><b>{favorites.length}</b></Link><Link to="/cart" className="cart-button" aria-label={`السلة (${cartCount})`}><Icon>shopping_bag</Icon><span>السلة</span><b>{cartCount}</b></Link></div>
   </div>
   <nav className="nav"><div className="wrap nav-scroll">{navLinks.map(([to,label,cat])=><Link key={label} to={to} {...(cat?{search:{category:cat}}:{})} className={cat==='offers'?'sale':undefined}>{label}</Link>)}</div></nav>
  </header>
 </>
}
export function Footer(){return <footer><div className="wrap footer-grid"><div><div className="brand footer-brand"><strong>ندى</strong><span>للعناية والجمال</span><small>NADI BEAUTY ATELIER</small></div><p>وجهتكِ الموثوقة لكل ما تحتاجه أناقتك وجمالك. منتجات أصلية مختارة بعناية.</p><Link to="/about">من نحن وقصتنا</Link></div><div><h4>تسوقي معنا</h4><Link to="/products" search={{category:'skin'}}>العناية بالبشرة</Link><Link to="/products" search={{category:'makeup'}}>المكياج</Link><Link to="/favorites">قائمة المفضلة</Link><Link to="/products" search={{category:'perfume'}}>العطور الفاخرة</Link></div><div><h4>خدمة العميلات</h4><Link to="/shipping">معلومات الشحن والتوصيل</Link><Link to="/track-order">تتبع طلبك</Link><Link to="/faq">الأسئلة الأكثر شيوعاً</Link><Link to="/returns">الاستبدال والاسترجاع</Link></div><div><h4>نحن هنا لمساعدتكِ</h4><p>خدمة واتساب يومياً من 9 صباحاً حتى 9 مساءً</p><Link to="/faq" className="outline-button"><Icon>chat</Icon> تواصلي معنا</Link></div></div><div className="copyright">© 2026 ندى للعناية والجمال — جميع الحقوق محفوظة</div></footer>}
export function Breadcrumb({items}){return <div className="breadcrumbs wrap"><Link to="/">الرئيسية</Link>{items.map((x,i)=><span key={i}><Icon>chevron_left</Icon>{x}</span>)}</div>}
export function ProductCard({product,onAdd}){
 const favorites=useFavorites()
 const saved=favorites.includes(product.id)
 const available=product.in_stock!==false
 return <article className="product-card"><div className="product-image">{product.badge&&<span className="badge">{product.badge}</span>}<button className="heart" aria-label={saved?'إزالة من المفضلة':'إضافة للمفضلة'} aria-pressed={saved} onClick={()=>toggleFavorite(product.id)}><Icon>{saved?'favorite':'favorite_border'}</Icon></button><Link to="/product" search={{id:product.id}}><img src={product.image} alt={product.name} loading="lazy"/></Link></div><div className="product-copy"><small>{product.brand}</small><Link to="/product" search={{id:product.id}}><h3>{product.name}</h3></Link><p>{product.desc}</p><div className="product-bottom"><div><strong>{product.price} ₪</strong>{product.old&&<del>{product.old} ₪</del>}</div><button className="add-button" disabled={!available} aria-label={available?`أضف ${product.name} إلى السلة`:'نفدت الكمية'} onClick={()=>{if(available){addToCart(product);onAdd?.(product)}}}><Icon>{available?'add_shopping_cart':'remove_shopping_cart'}</Icon> {available?'أضف':'نفد'}</button></div></div></article>
}
export function Toast({show,text='تمت إضافة المنتج إلى سلتكِ'}){return <div className={'toast '+(show?'show':'')}><Icon>check_circle</Icon>{text}</div>}
