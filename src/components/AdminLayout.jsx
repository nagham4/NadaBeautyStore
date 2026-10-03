import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from './StoreShell'

export const ADMIN_LINKS = [
  ['/admin-dashboard', 'الرئيسية', 'dashboard'],
  ['/admin', 'الطلبات', 'receipt_long'],
  ['/admin-products', 'المنتجات', 'inventory_2'],
  ['/admin-categories', 'التصنيفات', 'category'],
  ['/admin-brands', 'العلامات', 'sell'],
  ['/admin-inventory', 'المخزون', 'warehouse'],
  ['/admin-coupons', 'الكوبونات', 'confirmation_number'],
  ['/admin-shipping', 'الشحن', 'local_shipping'],
  ['/admin-faqs', 'الأسئلة', 'quiz'],
  ['/admin-reports', 'التقارير', 'bar_chart'],
  ['/admin-settings', 'الإعدادات', 'settings'],
]

export function AdminNav() {
  return <nav className="admin-tabs admin-nav">
    {ADMIN_LINKS.map(([to, label, icon]) => <Link key={to} to={to} activeOptions={{ exact: true }} activeProps={{ className: 'active' }}><Icon>{icon}</Icon>{label}</Link>)}
  </nav>
}

export function AdminLayout({ title, children }) {
  const navigate = useNavigate()
  const [ok, setOk] = useState(null)
  useEffect(() => { (async () => {
    const { data: u } = await supabase.auth.getUser()
    const { data } = await supabase.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
    setOk(!!data)
  })() }, [])
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: '/auth', replace: true }) }
  if (ok === null) return <main dir="rtl" className="admin-auth"><p>جارٍ التحميل...</p></main>
  if (!ok) return <main dir="rtl" className="admin-auth"><div className="admin-auth-card"><h1>لا تملكين صلاحية الإدارة</h1><button className="primary-button" onClick={signOut}>تسجيل الخروج</button></div></main>
  return <main dir="rtl" className="admin">
    <header className="admin-top wrap">
      <div className="brand"><strong>ندى</strong><span>لوحة الإدارة</span></div>
      <div className="admin-top-actions"><Link to="/" className="soft-button"><Icon>storefront</Icon>المتجر</Link><button className="soft-button" onClick={signOut}><Icon>logout</Icon>خروج</button></div>
    </header>
    <div className="wrap"><AdminNav /></div>
    <section className="wrap admin-page"><h1 className="admin-title">{title}</h1>{children}</section>
  </main>
}

export function useFlash() {
  const [msg, setMsg] = useState('')
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2200) }
  return [msg && <div className="admin-flash">{msg}</div>, flash]
}

export const Badge = ({ on, yes = 'فعال', no = 'معطل', tone }) =>
  <span className={'admin-badge ' + (tone || (on ? 'ok' : 'off'))}>{on ? yes : no}</span>

// Generic list + modal form for simple resources.
export function CrudPage({ api, fields, columns, empty, addLabel, searchKeys = ['name'], defaults = {} }) {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const [flashEl, flash] = useFlash()
  const load = () => api.list().then(setRows).catch(() => setErr('تعذر تحميل البيانات'))
  useEffect(() => { load() }, [])
  const save = async (e) => {
    e.preventDefault()
    const item = { ...edit }; fields.forEach((f) => { if (f.type === 'number') item[f.key] = Number(item[f.key]) || 0 })
    if (item.id) await api.update(item.id, item); else await api.create(item)
    setEdit(null); flash('تم حفظ التغييرات'); load()
  }
  const toggle = async (r) => { await api.update(r.id, { active: !r.active }); flash(r.active ? 'تم التعطيل' : 'تم التفعيل'); load() }
  const remove = async () => { await api.remove(del.id); setDel(null); flash('تم الحذف'); load() }
  const shown = (rows || []).filter((r) => !q || searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q.toLowerCase())))

  return <>
    {flashEl}
    <div className="admin-toolbar">
      <div className="admin-search"><Icon>search</Icon><input placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <button className="primary-button" onClick={() => setEdit({ active: true, ...defaults })}><Icon>add</Icon>{addLabel}</button>
    </div>
    {err && <p className="admin-empty">{err}</p>}
    {!rows && !err && <p className="admin-empty">جارٍ التحميل...</p>}
    {rows && <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th>الحالة</th><th>الإجراءات</th></tr></thead>
      <tbody>
        {!shown.length && <tr><td colSpan={columns.length + 2} className="admin-empty">{empty}</td></tr>}
        {shown.map((r) => <tr key={r.id}>
          {columns.map((c) => <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>)}
          <td><Badge on={r.active} /></td>
          <td className="admin-row-actions">
            <button className="soft-button" onClick={() => setEdit(r)}>تعديل</button>
            <button className="soft-button" onClick={() => toggle(r)}>{r.active ? 'تعطيل' : 'تفعيل'}</button>
            <button className="soft-button danger" onClick={() => setDel(r)}>حذف</button>
          </td>
        </tr>)}
      </tbody>
    </table></div>}
    {edit && <div className="admin-modal" onClick={() => setEdit(null)}><form className="admin-modal-card admin-form" onClick={(e) => e.stopPropagation()} onSubmit={save}>
      <h2>{edit.id ? 'تعديل' : addLabel}</h2>
      {fields.map((f) => <label key={f.key}>{f.label}
        {f.type === 'select' ? <select value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          : f.type === 'textarea' ? <textarea rows={4} required={f.required} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
          : <input type={f.type || 'text'} required={f.required} dir={f.ltr ? 'ltr' : undefined} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />}
      </label>)}
      <label className="admin-check"><input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />فعال</label>
      <div className="admin-actions"><button className="primary-button">حفظ التغييرات</button><button type="button" className="soft-button" onClick={() => setEdit(null)}>إلغاء</button></div>
    </form></div>}
    {del && <ConfirmDelete onCancel={() => setDel(null)} onConfirm={remove} />}
  </>
}

export const ConfirmDelete = ({ onCancel, onConfirm }) =>
  <div className="admin-modal" onClick={onCancel}><div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
    <h2>تأكيد الحذف</h2><p>هل أنتِ متأكدة؟ لا يمكن التراجع عن هذا الإجراء.</p>
    <div className="admin-actions"><button className="primary-button danger" onClick={onConfirm}>حذف</button><button className="soft-button" onClick={onCancel}>إلغاء</button></div>
  </div></div>
