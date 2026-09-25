import { Link } from '@tanstack/react-router'
import { useState } from 'react'

export function Icon({children}) { return <span className="material-symbols-outlined" aria-hidden="true">{children}</span> }

export function Header({cartCount=2}) {
 const [searchOpen,setSearchOpen]=useState(false)
 return <>
  <div className="announcement"><div className="wrap announcement-inner"><span><Icon>verified</Icon> توصيل سريع لكافة المناطق • الدفع عند الاستلام متاح • منتجات أصلية ومضمونة 100%</span><span className="desktop-only"><Icon>support_agent</Icon> خدمة العملاء والواتساب</span></div></div>
  <header className="site-header">
   <div className="wrap header-main">
    <Link to="/" className="brand"><strong>ندى</strong><span>للعناية والجمال</span><small>NADI BEAUTY ATELIER</small></Link>
    <div className={'search '+(searchOpen?'open':'')}><Icon>search</Icon><input aria-label="بحث" placeholder="ابحثي عن منتج، علامة تجارية، أو تصنيف..."/><button className="icon-button" onClick={()=>setSearchOpen(false)} aria-label="إغلاق البحث"><Icon>close</Icon></button></div>
    <div className="header-actions"><button className="icon-button mobile-search" onClick={()=>setSearchOpen(true)} aria-label="فتح البحث"><Icon>search</Icon></button><Link to="/favorites" className="soft-button"><Icon>favorite</Icon><span>المفضلة</span><b>3</b></Link><Link to="/cart" className="cart-button"><Icon>shopping_bag</Icon><span>السلة</span><b>{cartCount}</b></Link></div>
   </div>
   <nav className="nav"><div className="wrap nav-scroll"><Link to="/">الرئيسية</Link><Link to="/products">العناية بالبشرة</Link><a href="#makeup">المكياج</a><a href="#hair">العناية بالشعر</a><a href="#body">العناية بالجسم</a><a href="#perfume">العطور</a><a href="#tools">الأظافر وأدوات التجميل</a><a className="sale" href="#offers">عروض خاصة %</a></div></nav>
  </header>
 </>
}
export function Footer(){return <footer><div className="wrap footer-grid"><div><div className="brand footer-brand"><strong>ندى</strong><span>للعناية والجمال</span><small>NADI BEAUTY ATELIER</small></div><p>وجهتكِ الموثوقة لكل ما تحتاجه أناقتك وجمالك. منتجات أصلية مختارة بعناية.</p><Link to="/about">من نحن وقصتنا</Link></div><div><h4>تسوقي معنا</h4><Link to="/products">العناية بالبشرة</Link><Link to="/favorites">قائمة المفضلة</Link><a href="#perfume">العطور الفاخرة</a></div><div><h4>خدمة العميلات</h4><Link to="/shipping">معلومات الشحن والتوصيل</Link><Link to="/track-order">تتبع طلبك</Link><Link to="/faq">الأسئلة الأكثر شيوعاً</Link><Link to="/returns">الاستبدال والاسترجاع</Link></div><div><h4>نحن هنا لمساعدتكِ</h4><p>خدمة واتساب يومياً من 9 صباحاً حتى 9 مساءً</p><Link to="/faq" className="outline-button"><Icon>chat</Icon> تواصلي معنا</Link></div></div><div className="copyright">© 2026 ندى للعناية والجمال — جميع الحقوق محفوظة</div></footer>}
export function Breadcrumb({items}){return <div className="breadcrumbs wrap"><Link to="/">الرئيسية</Link>{items.map((x,i)=><span key={i}><Icon>chevron_left</Icon>{x}</span>)}</div>}
export function ProductCard({product,onAdd}){return <article className="product-card"><div className="product-image"><span className="badge">{product.badge}</span><button className="heart" aria-label="إضافة للمفضلة"><Icon>favorite_border</Icon></button><Link to="/product"><img src={product.image} alt={product.name}/></Link></div><div className="product-copy"><div className="rating">★★★★★ <span>(128)</span></div><small>{product.brand}</small><Link to="/product"><h3>{product.name}</h3></Link><p>{product.desc}</p><div className="product-bottom"><div><strong>{product.price} ₪</strong>{product.old&&<del>{product.old} ₪</del>}</div><button className="add-button" onClick={onAdd}><Icon>add_shopping_cart</Icon> أضف</button></div></div></article>}
export function Toast({show,text='تمت إضافة المنتج إلى سلتكِ'}){return <div className={'toast '+(show?'show':'')}><Icon>check_circle</Icon>{text}</div>}
