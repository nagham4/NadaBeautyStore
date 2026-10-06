import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from '../../components/StoreShell'
import { AdminNav } from '../../components/AdminLayout'
import { resolveImage } from '../../components/products-store'

export const Route = createFileRoute('/_authenticated/admin-reports')({
  head: () => ({ meta: [
    { title: 'التقارير والإحصائيات — ندى' },
    { name: 'description', content: 'مبيعات متجر ندى والمنتجات الأكثر طلباً.' },
    { property: 'og:title', content: 'التقارير والإحصائيات — ندى' },
    { property: 'og:description', content: 'مبيعات متجر ندى والمنتجات الأكثر طلباً.' },
    { name: 'robots', content: 'noindex' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Reports,
})

const DAY = 86400000
const dayKey = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime() }
const fmt = n => Math.round(n).toLocaleString('en-US')

function Reports() {
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(null)
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [range, setRange] = useState(7)
  const [hover, setHover] = useState(null)

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser()
      const { data } = await supabase.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
      setIsAdmin(!!data)
      if (!data) return
      const since = new Date(Date.now() - 90 * DAY).toISOString()
      const [o, p] = await Promise.all([
        supabase.from('orders').select('created_at,total,status,items').gte('created_at', since).order('created_at'),
        supabase.from('products').select('id,name,brand,image,in_stock,active'),
      ])
      setOrders(o.data || []); setProducts(p.data || [])
    })()
  }, [])

  const stats = useMemo(() => {
    const start = dayKey(Date.now()) - (range - 1) * DAY
    const prevStart = start - range * DAY
    const valid = orders.filter(o => o.status !== 'ملغي')
    const cur = valid.filter(o => new Date(o.created_at) >= start)
    const prev = valid.filter(o => { const t = new Date(o.created_at).getTime(); return t >= prevStart && t < start })
    const days = Array.from({ length: range }, (_, i) => ({ t: start + i * DAY, total: 0, count: 0 }))
    cur.forEach(o => { const d = days[Math.floor((dayKey(o.created_at) - start) / DAY)]; if (d) { d.total += Number(o.total); d.count++ } })
    const revenue = cur.reduce((s, o) => s + Number(o.total), 0)
    const prevRevenue = prev.reduce((s, o) => s + Number(o.total), 0)
    const map = {}
    cur.forEach(o => (Array.isArray(o.items) ? o.items : []).forEach(it => {
      const k = it.id || it.name
      map[k] ||= { id: it.id, name: it.name, brand: it.brand, image: it.image, qty: 0, sales: 0 }
      map[k].qty += Number(it.qty) || 0; map[k].sales += (Number(it.qty) || 0) * (Number(it.price) || 0)
    }))
    const top = Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 8)
    const cancelled = orders.filter(o => o.status === 'ملغي' && new Date(o.created_at) >= start).length
    return { days, revenue, prevRevenue, count: cur.length, avg: cur.length ? revenue / cur.length : 0, top, cancelled,
      units: Object.values(map).reduce((s, x) => s + x.qty, 0) }
  }, [orders, range])

  const outOfStock = products.filter(p => p.active && !p.in_stock)
  const restock = stats.top.filter(t => { const p = products.find(x => x.id === t.id); return p && !p.in_stock })
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: '/auth', replace: true }) }

  if (isAdmin === null) return <main dir="rtl" className="admin-auth"><p>جارٍ التحميل...</p></main>
  if (!isAdmin) return <main dir="rtl" className="admin-auth"><div className="admin-auth-card"><h1>لا تملكين صلاحية الإدارة</h1><button className="primary-button" onClick={signOut}>تسجيل الخروج</button></div></main>

  const max = Math.max(1, ...stats.days.map(d => d.total))
  const change = stats.prevRevenue ? ((stats.revenue - stats.prevRevenue) / stats.prevRevenue) * 100 : null
  const maxQty = Math.max(1, ...stats.top.map(t => t.qty))
  const label = t => new Date(t).toLocaleDateString('ar', range === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'numeric' })

  return <main dir="rtl" className="admin">
    <header className="admin-top wrap">
      <div className="brand"><strong>ندى</strong><span>لوحة الإدارة</span></div>
      <div className="admin-top-actions"><Link to="/" className="soft-button"><Icon>storefront</Icon>المتجر</Link><button className="soft-button" onClick={signOut}><Icon>logout</Icon>خروج</button></div>
    </header>
    <div className="wrap"><AdminNav /></div>
    <section className="wrap">
      <div className="admin-toolbar">
        <div className="chips">{[[7, 'آخر 7 أيام'], [30, 'آخر 30 يوماً'], [90, 'آخر 3 أشهر']].map(([v, l]) => <button key={v} className={'chip ' + (range === v ? 'active' : '')} onClick={() => setRange(v)}>{l}</button>)}</div>
      </div>
      <div className="admin-stats">
        <div><Icon>payments</Icon><b>{fmt(stats.revenue)} ₪</b><span>المبيعات {change != null && <em className={change >= 0 ? 'up' : 'down'}>{change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(0)}%</em>}</span></div>
        <div><Icon>receipt_long</Icon><b>{stats.count}</b><span>طلبات (بدون الملغاة)</span></div>
        <div><Icon>shopping_basket</Icon><b>{fmt(stats.avg)} ₪</b><span>متوسط قيمة الطلب</span></div>
        <div><Icon>inventory</Icon><b>{stats.units}</b><span>قطع مباعة • {stats.cancelled} ملغي</span></div>
      </div>

      <div className="rp-card">
        <h2><Icon>bar_chart</Icon> المبيعات اليومية</h2>
        <div className="rp-chart" onMouseLeave={() => setHover(null)}>
          {stats.days.map((d, i) => <div key={d.t} className="rp-col" onMouseEnter={() => setHover(i)}>
            {hover === i && <div className="rp-tip"><b>{fmt(d.total)} ₪</b><small>{d.count} طلب • {new Date(d.t).toLocaleDateString('ar')}</small></div>}
            <div className="rp-bar" style={{ height: `${(d.total / max) * 100}%`, animationDelay: `${i * (range > 30 ? 6 : 25)}ms` }} />
            {(range === 7 || i % Math.ceil(range / 10) === 0) && <small>{label(d.t)}</small>}
          </div>)}
        </div>
        {!stats.revenue && <p className="admin-empty">لا توجد مبيعات في هذه الفترة بعد</p>}
      </div>

      <div className="rp-grid">
        <div className="rp-card">
          <h2><Icon>local_fire_department</Icon> الأكثر طلباً</h2>
          {!stats.top.length && <p className="admin-empty">لا توجد بيانات بعد</p>}
          {stats.top.map((t, i) => { const p = products.find(x => x.id === t.id); return <div key={t.name} className="rp-top" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="rp-rank">{i + 1}</span>
            <img src={resolveImage(p?.image || t.image)} alt="" />
            <div className="rp-top-info"><b>{t.name}</b><div className="rp-meter"><i style={{ width: `${(t.qty / maxQty) * 100}%` }} /></div><small>{t.qty} قطعة • {fmt(t.sales)} ₪</small></div>
            {p && !p.in_stock && <span className="rp-warn">نفد!</span>}
          </div> })}
        </div>
        <div className="rp-card">
          <h2><Icon>notification_important</Icon> تنبيهات المخزون</h2>
          {restock.length > 0 && <div className="rp-alert hot"><Icon>priority_high</Icon><div><b>أعيدي التزويد فوراً</b><small>{restock.map(r => r.name).join('، ')} — من الأكثر طلباً ونفدت كميتها</small></div></div>}
          {outOfStock.map(p => <div key={p.id} className="rp-alert"><img src={resolveImage(p.image)} alt="" /><div><b>{p.name}</b><small>{p.brand} • نفدت الكمية</small></div></div>)}
          {!outOfStock.length && <p className="admin-empty">كل المنتجات المعروضة متوفرة 👌</p>}
          <Link to="/admin-products" className="soft-button wide">إدارة المخزون</Link>
        </div>
      </div>
    </section>
  </main>
}
