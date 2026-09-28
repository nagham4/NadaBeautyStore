import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { ServicePage } from '../components/ServicePage'
import { Icon } from '../components/StoreShell'
import { trackOrder } from '../lib/orders.functions'

export const Route=createFileRoute('/track-order')({head:()=>({meta:[{title:'تتبع طلبك | ندى'},{name:'description',content:'تحققي من حالة طلبك باستخدام رقم الهاتف ورقم الطلب.'},{property:'og:title',content:'تتبع الطلب | ندى'},{property:'og:description',content:'تابعي طلبك بسهولة باستخدام هاتفك ورقم الطلب.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Track})

const statusMap={
 'قيد التجهيز':{title:'طلبكِ قيد التجهيز',msg:'يتم الآن فحص المنتجات وتغليفها. سنتواصل معكِ قبل خروج المندوب.',icon:'inventory_2'},
 'تم الشحن':{title:'طلبكِ في الطريق إليكِ',msg:'المندوب في الطريق إليكِ الآن. جهزي عنوانكِ ووسيلة الدفع عند الاستلام.',icon:'local_shipping'},
 'تم التوصيل':{title:'تم توصيل طلبكِ',msg:'نتمنى أن تنالي إعجابكِ! لا تنسي تقييم تجربتكِ معنا.',icon:'task_alt'},
 'ملغي':{title:'تم إلغاء الطلب',msg:'تم إلغاء هذا الطلب. إن كان ذلك عن غير قصد تواصلي معنا عبر خدمة العملاء.',icon:'cancel'}
}

function Track(){
 const lookup=useServerFn(trackOrder)
 const [result,setResult]=useState(null)
 const [loading,setLoading]=useState(false)
 const submit=async e=>{
  e.preventDefault()
  const d=new FormData(e.currentTarget)
  setLoading(true)
  try{ setResult(await lookup({data:{code:d.get('code'),phone:d.get('phone')}})) }
  catch{ setResult({found:false}) }
  finally{ setLoading(false) }
 }
 const status=result&&result.found?statusMap[result.order.status]||statusMap['قيد التجهيز']:null
 return <ServicePage eyebrow="أين وصل طلبكِ؟" title="تتبعي طلبك بسهولة" intro="أدخلي رقم الهاتف المستخدم عند الطلب ورقم الطلب الموجود في رسالة التأكيد." icon="location_searching"><form className="track-form" onSubmit={submit}><label>رقم الهاتف<input name="phone" required inputMode="tel" placeholder="05X XXX XXXX"/></label><label>رقم الطلب<input name="code" required placeholder="مثال: ND12345"/></label><button className="primary-button" disabled={loading}><Icon>search</Icon> {loading?'جاري البحث...':'تحقق من حالة الطلب'}</button></form>{loading&&<div className="track-result"><Icon>hourglass_top</Icon><div><span>جاري التحقق</span><h2>نبحث عن طلبكِ الآن...</h2><p>لحظات ويظهر لكِ آخر حالة للطلب.</p></div></div>}{result&&!loading&&result.found&&status&&<div className="track-result"><Icon>{status.icon}</Icon><div><span>حالة الطلب {result.order.code}</span><h2>{status.title}</h2><p>{status.msg}</p><div className="track-meta"><div><small>اسم العميلة</small><b>{result.order.customer_name}</b></div><div><small>إجمالي الطلب</small><b>{result.order.total} ₪</b></div><div><small>عدد المنتجات</small><b>{result.order.items.reduce((s,x)=>s+(x.qty||1),0)}</b></div></div></div></div>}{result&&!loading&&!result.found&&<div className="track-result not-found"><Icon>search_off</Icon><div><span>لم نجد طلباً</span><h2>تأكدي من الرقمين وحاولي مجدداً</h2><p>لم نجد طلباً يطابق رقم الطلب ورقم الهاتف المدخلين. تأكدي من كتابتهما كما وصلك في رسالة التأكيد.</p></div></div>}</ServicePage>
}
