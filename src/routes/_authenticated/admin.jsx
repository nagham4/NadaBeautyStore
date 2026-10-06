import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from '../../components/StoreShell'
import { AdminNav } from '../../components/AdminLayout'

export const Route = createFileRoute('/_authenticated/admin')({
  head: () => ({ meta: [
    { title: 'إدارة الطلبات — ندى' },
    { name: 'description', content: 'لوحة متابعة وإدارة طلبات متجر ندى.' },
    { property: 'og:title', content: 'إدارة الطلبات — ندى' },
    { property: 'og:description', content: 'لوحة متابعة وإدارة طلبات متجر ندى.' },
    { name: 'robots', content: 'noindex' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AdminPage,
})

const STATUSES = ['قيد التجهيز', 'قيد التوصيل', 'مكتمل', 'ملغي']
const fmt = d => new Date(d).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })
const wa = p => { let d = p.replace(/\D/g, ''); if (d.startsWith('0')) d = '972' + d.slice(1); return 'https://wa.me/' + d }

function AdminPage() {
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(null)
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('الكل')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)

  const load = async () => {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    setOrders(data || [])
  }
  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser()
      const { data } = await supabase.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
      setIsAdmin(!!data)
      if (data) load()
    })()
  }, [])

  const setStatus = async (id, status) => {
    setOrders(o => o.map(x => x.id === id ? { ...x, status } : x))
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (error) load()
  }
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: '/auth', replace: true }) }

  const shown = useMemo(() => orders.filter(o =>
    (filter === 'الكل' || o.status === filter) &&
    (!q || o.code.includes(q.toUpperCase()) || o.customer_name.includes(q) || o.phone.includes(q))), [orders, filter, q])
  const today = orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString())
  const revenue = orders.filter(o => o.status !== 'ملغي').reduce((s, o) => s + o.total, 0)

  if (isAdmin === null) return <main dir="rtl" className="admin-auth"><p>جارٍ التحميل...</p></main>
  if (!isAdmin) return <main dir="rtl" className="admin-auth"><div className="admin-auth-card"><h1>لا تملكين صلاحية الإدارة</h1><button className="primary-button" onClick={signOut}>تسجيل الخروج</button></div></main>

  return <main dir="rtl" className="admin">
    <header className="admin-top wrap">
      <div className="brand"><strong>ندى</strong><span>لوحة الإدارة</span></div>
      <div className="admin-top-actions"><Link to="/" className="soft-button"><Icon>storefront</Icon>المتجر</Link><button className="soft-button" onClick={signOut}><Icon>logout</Icon>خروج</button></div>
    </header>
    <div className="wrap"><AdminNav /></div>
    <section className="wrap">
      <div className="admin-stats">
        <div><Icon>receipt_long</Icon><b>{orders.length}</b><span>إجمالي الطلبات</span></div>
        <div><Icon>today</Icon><b>{today.length}</b><span>طلبات اليوم</span></div>
        <div><Icon>pending_actions</Icon><b>{orders.filter(o => o.status === 'قيد التجهيز').length}</b><span>بانتظار التجهيز</span></div>
        <div><Icon>payments</Icon><b>{revenue} ₪</b><span>المبيعات</span></div>
      </div>
      <div className="admin-toolbar">
        <div className="chips">{['الكل', ...STATUSES].map(s => <button key={s} className={'chip ' + (filter === s ? 'active' : '')} onClick={() => setFilter(s)}>{s} <small>{s === 'الكل' ? orders.length : orders.filter(o => o.status === s).length}</small></button>)}</div>
        <div className="admin-search"><Icon>search</Icon><input placeholder="رقم الطلب، الاسم أو الهاتف" value={q} onChange={e => setQ(e.target.value)} /></div>
        <button className="soft-button" onClick={load}><Icon>refresh</Icon>تحديث</button>
      </div>
      <div className="admin-list">
        {!shown.length && <p className="admin-empty">لا توجد طلبات</p>}
        {shown.map(o => <article key={o.id} className={'admin-order ' + (open === o.id ? 'open' : '')}>
          <div className="admin-order-row" onClick={() => setOpen(open === o.id ? null : o.id)}>
            <b>{o.code}</b><span>{o.customer_name}</span><span dir="ltr">{o.phone}</span><span>{fmt(o.created_at)}</span><strong>{o.total} ₪</strong>
            <select value={o.status} onClick={e => e.stopPropagation()} onChange={e => setStatus(o.id, e.target.value)} className={'status s' + STATUSES.indexOf(o.status)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
          </div>
          {open === o.id && <div className="admin-order-details">
            <p><Icon>location_on</Icon>{o.address}</p>
            {o.notes && <p><Icon>sticky_note_2</Icon>{o.notes}</p>}
            <ul>{(o.items || []).map((it, i) => <li key={i}>{it.image && <img src={it.image} alt="" />}<span>{it.name}</span><small>× {it.qty}</small><b>{it.price * it.qty} ₪</b></li>)}</ul>
            <div className="admin-sum"><span>المجموع {o.subtotal} ₪</span>{o.discount > 0 && <span>خصم {o.discount} ₪</span>}<b>الإجمالي {o.total} ₪</b></div>
            <div className="admin-actions">
              <a className="primary-button" target="_blank" rel="noreferrer" href={wa(o.phone) + '?text=' + encodeURIComponent(`مرحباً ${o.customer_name}، طلبكِ ${o.code} من متجر ندى حالته: ${o.status}`)}><Icon>chat</Icon>واتساب</a>
              <a className="soft-button" href={'tel:' + o.phone}><Icon>call</Icon>اتصال</a>
            </div>
          </div>}
        </article>)}
      </div>
    </section>
  </main>
}
