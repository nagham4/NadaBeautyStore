import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { AdminLayout } from '../../components/AdminLayout'
import { Icon } from '../../components/StoreShell'

export const Route = createFileRoute('/_authenticated/admin-dashboard')({
  head: () => ({ meta: [
    { title: 'الرئيسية — إدارة ندى' }, { name: 'description', content: 'ملخص سريع لطلبات ومبيعات ومخزون متجر ندى.' },
    { property: 'og:title', content: 'الرئيسية — إدارة ندى' }, { property: 'og:description', content: 'ملخص سريع لطلبات ومبيعات ومخزون متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})

function Page() {
  const [orders, setOrders] = useState(null)
  const [products, setProducts] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('id,name,brand,image,in_stock,active'),
    ]).then(([o, p]) => { if (o.error) setErr('تعذر تحميل البيانات'); setOrders(o.data || []); setProducts(p.data || []) })
  }, [])

  return <AdminLayout title="الرئيسية">
    {err && <p className="admin-empty">{err}</p>}
    {!orders ? <p className="admin-empty">جارٍ التحميل...</p> : <Content orders={orders} products={products} />}
  </AdminLayout>
}

function Content({ orders, products }) {
  const valid = orders.filter(o => o.status !== 'ملغي')
  const low = products.filter(p => !p.in_stock)
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d })
  const daily = days.map(d => valid.filter(o => new Date(o.created_at).toDateString() === d.toDateString()).reduce((s, o) => s + o.total, 0))
  const max = Math.max(1, ...daily)
  const sold = {}
  valid.forEach(o => (o.items || []).forEach(it => { sold[it.name] = (sold[it.name] || 0) + it.qty }))
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5)

  return <>
    <div className="admin-stats">
      <div><Icon>receipt_long</Icon><b>{orders.length}</b><span>إجمالي الطلبات</span></div>
      <div><Icon>fiber_new</Icon><b>{orders.filter(o => o.status === 'قيد التجهيز' || o.status === 'قيد الانتظار').length}</b><span>الطلبات الجديدة</span></div>
      <div><Icon>payments</Icon><b>{valid.reduce((s, o) => s + o.total, 0)} ₪</b><span>إجمالي المبيعات</span></div>
      <div><Icon>inventory_2</Icon><b>{products.length}</b><span>عدد المنتجات</span></div>
      <div><Icon>warning</Icon><b>{low.length}</b><span>منخفضة المخزون</span></div>
    </div>
    <div className="admin-grid">
      <div className="admin-card"><h2 className="admin-subtitle">المبيعات آخر 7 أيام</h2>
        <div className="admin-bars">{daily.map((v, i) => <div key={i}><small>{v || ''}</small><i style={{ height: (v / max) * 100 + '%' }} /><span>{days[i].toLocaleDateString('ar', { weekday: 'short' })}</span></div>)}</div>
      </div>
      <div className="admin-card"><h2 className="admin-subtitle">الأكثر مبيعاً</h2>
        {!top.length ? <p className="admin-empty">لا توجد مبيعات بعد</p> : <ol className="admin-top-list">{top.map(([n, q]) => <li key={n}><span>{n}</span><b>{q}</b></li>)}</ol>}
      </div>
    </div>
    <div className="admin-grid">
      <div className="admin-card"><h2 className="admin-subtitle">طلبات حديثة <Link to="/admin">عرض الكل</Link></h2>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
          <tbody>{!orders.length && <tr><td colSpan={4} className="admin-empty">لا توجد طلبات</td></tr>}
            {orders.slice(0, 6).map(o => <tr key={o.id}><td><b>{o.code}</b></td><td>{o.customer_name}</td><td>{o.total} ₪</td><td><span className="admin-badge warn">{o.status}</span></td></tr>)}</tbody></table></div>
      </div>
      <div className="admin-card"><h2 className="admin-subtitle">مخزون منخفض <Link to="/admin-inventory">المخزون</Link></h2>
        {!low.length ? <p className="admin-empty">كل المنتجات متوفرة</p> : <ul className="admin-top-list">{low.map(p => <li key={p.id}><span>{p.name}</span><span className="admin-badge off">نفد المخزون</span></li>)}</ul>}
      </div>
    </div>
  </>
}
