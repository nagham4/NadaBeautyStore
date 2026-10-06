import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Footer, Header, Icon, ProductCard, Toast } from '../components/StoreShell'
import { images } from '../components/store-data'
import { useProducts } from '../components/products-store'
import { useSuspenseQuery, queryOptions } from '@tanstack/react-query'
import { getHomepageImage } from '../lib/homepage.functions'

const homepageImageQuery = queryOptions({ queryKey: ['homepage-image'], queryFn: () => getHomepageImage(), staleTime: 0 })

export const Route = createFileRoute('/')({
 loader: ({ context }) => context.queryClient.ensureQueryData(homepageImageQuery),
 errorComponent: () => <div dir="rtl"><Header/><main className="wrap empty-state"><h1>تعذر تحميل الصفحة</h1><a className="primary-button" href="/">إعادة المحاولة</a></main><Footer/></div>,
 notFoundComponent: () => <div dir="rtl"><Header/><main className="wrap empty-state">الصفحة غير موجودة</main><Footer/></div>,
 head:({loaderData})=>({meta:[{title:'ندى للعناية والجمال | منتجات أصلية مختارة بعناية'},{name:'description',content:'تسوقي أفضل منتجات العناية بالبشرة والمكياج والشعر والعطور الأصلية من متجر ندى.'},{property:'og:title',content:'ندى للعناية والجمال'},{property:'og:description',content:'مختارات عناية وجمال أصلية مع توصيل سريع ودفع عند الاستلام.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},{property:'og:image',content:loaderData||images.hero},{name:'twitter:image',content:loaderData||images.hero}]}), component:Home
})
function Home(){
 const { data: heroImage } = useSuspenseQuery(homepageImageQuery)
 const products=useProducts()
 const [toast,setToast]=useState(false); const add=()=>{setToast(true);setTimeout(()=>setToast(false),2200)}
 const cats=[['skin','العناية بالبشرة','23 منتج متاح',images.categorySkin],['makeup','المكياج والتجميل','منتجات ثبات عالي',images.categoryMakeup],['hair','العناية بالشعر','شعر أقوى وأكثر لمعاناً',images.categoryHair],['perfume','العطور الفاخرة','عبق فاخر يدوم',images.categoryPerfume]]
 return <div dir="rtl"><Header/><main>
  <section className="hero"><img src={heroImage || images.hero} alt="مجموعة منتجات العناية الفاخرة"/><div className="hero-shade"></div><div className="wrap hero-content"><span className="eyebrow">مختاراتنا الجديدة لموسم الإشراقة</span><h1>اكتشفي إشراقتكِ اليومية<br/>مع مختارات العناية الفاخرة</h1><p>منتجات أصلية منتقاة بعناية، تركيبات فعّالة ونتائج تليق بجمالك الطبيعي.</p><div className="hero-actions"><Link className="primary-button" to="/products" search={{category:'skin'}}>تسوقي العناية بالبشرة <Icon>arrow_back</Icon></Link><a className="glass-button" href="#bestsellers">شاهدي الأكثر مبيعاً</a></div></div><div className="hero-offer"><Icon>spa</Icon><span>باقة الترطيب الشاملة<small>الروتين الصباحي الأكثر طلباً</small></span><strong>175 ₪</strong></div></section>
  <section className="section wrap"><div className="section-heading"><div><span>كل ما تحتاجينه في مكان واحد</span><h2>تسوقي حسب التصنيف</h2></div><Link to="/products">عرض جميع التصنيفات <Icon>arrow_back</Icon></Link></div><div className="category-grid">{cats.map((c,i)=><Link to="/products" search={{category:c[0]}} className="category" key={c[0]} style={{animationDelay:`${i*90}ms`}}><img src={c[3]} alt={c[1]}/><div><h3>{c[1]}</h3><span>{c[2]}</span></div></Link>)}</div></section>
  <section className="section surface" id="bestsellers"><div className="wrap"><div className="section-heading"><div><span>اختيارات عميلاتنا</span><h2>المنتجات الأكثر مبيعاً</h2></div><Link to="/products">عرض الكل <Icon>arrow_back</Icon></Link></div><div className="product-grid">{products.slice(0,4).map(p=><ProductCard key={p.id} product={p} onAdd={add}/>)}</div></div></section>
  <section className="editorial"><img src={images.editorial} alt="روتين العناية المسائي"/><div className="editorial-overlay"></div><div className="editorial-copy"><span><Icon>bedtime</Icon> دليل خبراء العناية</span><h2>طقوس المساء لتجديد خلايا البشرة واستعادة النضارة</h2><p>تعرّفي على الخطوات الأساسية لروتين عناية فعّال يناسب بشرتكِ.</p><Link to="/products" className="light-button">اكتشفي الروتين <Icon>arrow_back</Icon></Link></div></section>
  <section className="benefits"><div className="wrap benefit-grid"><div><Icon>verified</Icon><b>منتجات أصلية 100%</b><span>نفحص كل منتج قبل إرساله</span></div><div><Icon>local_shipping</Icon><b>توصيل سريع وآمن</b><span>خلال 24–48 ساعة</span></div><div><Icon>payments</Icon><b>الدفع عند الاستلام</b><span>تسوّق بلا تعقيد</span></div><div><Icon>workspace_premium</Icon><b>ضمان ذهبي</b><span>استبدال مرن وسريع</span></div></div></section>
 </main><Footer/><Toast show={toast}/></div>
}
