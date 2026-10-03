import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AdminLayout, useFlash } from '../../components/AdminLayout'
import { Icon } from '../../components/StoreShell'
import { inventoryApi, LOW_STOCK } from '../../lib/admin-api'
const status = n => n <= 0 ? ['نفد المخزون', 'off', 'out'] : n <= LOW_STOCK ? ['مخزون منخفض', 'warn', 'low'] : ['متوفر', 'ok', 'in']
const FILTERS = [['all', 'الكل'], ['in', 'متوفر'], ['low', 'مخزون منخفض'], ['out', 'نفد المخزون']]
export const Route = createFileRoute('/_authenticated/admin-inventory')({
  head: () => ({ meta: [
    { title: 'المخزون — إدارة ندى' }, { name: 'description', content: 'متابعة وتحديث كميات المخزون في متجر ندى.' },
    { property: 'og:title', content: 'المخزون — إدارة ندى' }, { property: 'og:description', content: 'متابعة وتحديث كميات المخزون في متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  const [rows, setRows] = useState(null)
  const [q, setQ] = useState('')
  const [f, setF] = useState('all')
  const [draft, setDraft] = useState({})
  const [flashEl, flash] = useFlash()
  const load = () => inventoryApi.list().then(setRows)
  useEffect(() => { load() }, [])
  const save = async r => { await inventoryApi.update(r.id, { stock: Math.max(0, Number(draft[r.id])) }); setDraft({ ...draft, [r.id]: undefined }); flash('تم تحديث المخزون'); load() }
  const shown = (rows || []).filter(r => (f === 'all' || status(r.stock)[2] === f) && (!q || (r.product + r.variant + r.sku).toLowerCase().includes(q.toLowerCase())))
  return <AdminLayout title="المخزون">
    {flashEl}
    <div className="admin-toolbar">
      <div className="chips">{FILTERS.map(([k, l]) => <button key={k} className={'chip ' + (f === k ? 'active' : '')} onClick={() => setF(k)}>{l} <small>{(rows || []).filter(r => k === 'all' || status(r.stock)[2] === k).length}</small></button>)}</div>
      <div className="admin-search"><Icon>search</Icon><input placeholder="المنتج أو SKU" value={q} onChange={e => setQ(e.target.value)} /></div>
    </div>
    {!rows ? <p className="admin-empty">جارٍ التحميل...</p> : <div className="admin-table-wrap"><table className="admin-table">
      <thead><tr><th>المنتج</th><th>الحجم</th><th>SKU</th><th>الكمية الحالية</th><th>الحالة</th><th>الإجراء</th></tr></thead>
      <tbody>{!shown.length && <tr><td colSpan={6} className="admin-empty">لا توجد نتائج</td></tr>}
        {shown.map(r => { const [l, t] = status(r.stock); const v = draft[r.id] ?? r.stock; return <tr key={r.id}>
          <td>{r.product}</td><td>{r.variant}</td><td dir="ltr">{r.sku}</td>
          <td><input className="admin-qty" type="number" min="0" value={v} onChange={e => setDraft({ ...draft, [r.id]: e.target.value })} /></td>
          <td><span className={'admin-badge ' + t}>{l}</span></td>
          <td><button className="soft-button" disabled={draft[r.id] === undefined} onClick={() => save(r)}>حفظ</button></td>
        </tr> })}</tbody></table></div>}
  </AdminLayout>
}
