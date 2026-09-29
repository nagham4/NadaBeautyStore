import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { Footer, Header, Icon } from '../components/StoreShell'
import { clearCart, removeFromCart, updateQty, useCart } from '../components/cart-store'
import { createOrder } from '../lib/orders.functions'

export const Route=createFileRoute('/cart')({head:()=>({meta:[{title:'سلة التسوق وإتمام الطلب | ندى'},{name:'description',content:'راجعي منتجاتك وأدخلي معلومات التوصيل لإتمام طلبك بسهولة.'},{property:'og:title',content:'سلة التسوق | ندى'},{property:'og:description',content:'إتمام طلبك بسهولة مع الدفع عند الاستلام.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Cart})

function Cart(){
 const items=useCart()
 const [discount,setDiscount]=useState(15)
 const [coupon,setCoupon]=useState('')
 const [ordered,setOrdered]=useState(null)
 const [sending,setSending]=useState(false)
 const placeOrder=useServerFn(createOrder)
 const subtotal=items.reduce((s,x)=>s+x.price*x.qty,0)
 const total=Math.max(0,subtotal-discount)
 const submit=async e=>{
  e.preventDefault()
  const form=e.currentTarget
  const d=new FormData(form)
  setSending(true)
  try{
   const res=await placeOrder({data:{
    customer_name:d.get('name'),phone:d.get('phone'),address:d.get('address'),notes:d.get('notes')||'',
    items:items.map(x=>({id:x.id,name:x.name,brand:x.brand,price:x.price,qty:x.qty,image:x.image})),
    subtotal,discount,total
   }})
   setOrdered({code:res.code}); clearCart(); form.reset(); setDiscount(0); setCoupon('')
  }catch(err){ setOrdered({error:err instanceof Error?err.message:'تعذر حفظ الطلب، حاولي مرة أخرى'}) }
  finally{ setSending(false) }
 }
 return <div dir="rtl"><Header/><main className="cart-page"><div className="wrap"><div className="cart-title"><div><span>خطوة واحدة تفصلكِ عن إشراقتكِ</span><h1>سلة التسوق الخاصة بكِ</h1></div>{items.length>0&&<button className="text-button" onClick={()=>clearCart()}><Icon>delete_sweep</Icon> إفراغ السلة</button>}</div><div className="shipping-progress"><div><Icon>local_shipping</Icon><span><b>{subtotal>=200?'تهانينا! حصلتِ على الشحن المجاني':'متبقي '+Math.max(0,200-subtotal)+' ₪ فقط للشحن المجاني!'}</b><small>أضيفي أي منتج عناية واستمتعي بتوصيل آمن حتى باب منزلكِ.</small></span></div><div className="progress"><i style={{width:`${Math.min(100,subtotal/2)}%`}}></i></div></div>{items.length===0?<div className="empty-cart"><Icon>shopping_bag</Icon><h2>سلتكِ فارغة الآن</h2><Link to="/products" className="primary-button">ابدئي التسوق</Link></div>:<div className="checkout-layout"><section className="cart-items">{items.map(x=><article className="cart-item" key={x.id}><img src={x.image} alt={x.name}/><div className="cart-copy"><small>{x.brand}</small><h3>{x.name}</h3><span className="available"><Icon>check_circle</Icon> متوفر وجاهز للشحن</span><div className="mobile-line"><strong>{x.price*x.qty} ₪</strong><div className="stepper"><button onClick={()=>updateQty(x.id,-1)}><Icon>remove</Icon></button><b>{x.qty}</b><button onClick={()=>updateQty(x.id,1)}><Icon>add</Icon></button></div><button className="remove" onClick={()=>removeFromCart(x.id)}><Icon>delete_outline</Icon></button></div></div></article>)}<form id="customer-order" className="order-form" onSubmit={submit}><div className="form-heading"><Icon>bolt</Icon><div><h2>طلب فوري بدون إنشاء حساب</h2><p>بيانات بسيطة فقط لإيصال طلبكِ</p></div></div><div className="field-grid"><label>الاسم الكامل<input name="name" required placeholder="مثال: سارة أحمد"/></label><label>رقم الهاتف<input name="phone" required inputMode="tel" pattern="[0-9+\\- ]{8,15}" placeholder="05X XXX XXXX"/></label><label className="full">المدينة والعنوان<input name="address" required placeholder="المدينة، البلدة، الشارع ورقم المنزل"/></label><label className="full">ملاحظات الطلب<textarea name="notes" placeholder="أي تفاصيل تساعد مندوب التوصيل"></textarea></label></div></form></section><aside className="summary"><h2>ملخص الطلب</h2><div className="coupon"><input value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="كود الخصم"/><button onClick={()=>setDiscount(coupon?15:0)}>تطبيق</button></div>{discount>0&&<p className="coupon-success"><Icon>check_circle</Icon> تم تفعيل الخصم بقيمة {discount} ₪</p>}<dl><div><dt>مجموع المنتجات</dt><dd>{subtotal} ₪</dd></div><div><dt>التوصيل</dt><dd>{subtotal>=200?'مجاني':'يحدد لاحقاً'}</dd></div><div className="discount"><dt>الخصم</dt><dd>- {discount} ₪</dd></div><div className="total"><dt>الإجمالي</dt><dd>{total} ₪</dd></div></dl><button type="submit" form="customer-order" className="primary-button wide" disabled={sending||!items.length}><Icon>lock</Icon> {sending?'جاري إرسال الطلب...':`تأكيد الطلب الآن (${total} ₪)`}</button><div className="secure-note"><Icon>verified_user</Icon> معلوماتكِ محمية وآمنة بالكامل</div></aside></div>}</div></main><Footer/>{ordered&&!ordered.error&&<div className="modal-backdrop"><div className="order-modal"><span className="success-icon"><Icon>check</Icon></span><h2>شكراً لكِ، سنتواصل معكِ الآن!</h2><p>تم استلام طلبك بنجاح وحفظه برقم <strong className="order-code">{ordered.code}</strong>. احتفظي به لتتبع طلبك، وسنتصل بكِ لتأكيد العنوان وموعد التسليم.</p><Link to="/track-order" className="primary-button">تتبعي طلبك</Link><button className="text-button" onClick={()=>setOrdered(null)}>متابعة التسوق</button></div></div>}{ordered&&ordered.error&&<div className="modal-backdrop"><div className="order-modal"><span className="success-icon error"><Icon>error</Icon></span><h2>تعذر إتمام الطلب</h2><p>{ordered.error}</p><button className="primary-button" onClick={()=>setOrdered(null)}>حسناً</button></div></div>}</div>
}
