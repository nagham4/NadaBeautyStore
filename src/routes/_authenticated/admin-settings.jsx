import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AdminLayout, useFlash } from '../../components/AdminLayout'
import { settingsApi } from '../../lib/admin-api'
const TABS = [['store', 'معلومات المتجر', [['storeName', 'اسم المتجر'], ['logo', 'رابط الشعار', 'ltr']]],
  ['contact', 'التواصل', [['phone', 'الهاتف', 'ltr'], ['whatsapp', 'واتساب', 'ltr'], ['instagram', 'إنستغرام', 'ltr']]],
  ['policies', 'السياسات', [['about', 'من نحن', 'area'], ['shippingPolicy', 'سياسة الشحن', 'area'], ['returnPolicy', 'سياسة الإرجاع', 'area']]],
  ['shipping', 'الشحن العام', [['defaultShipping', 'رسوم الشحن الافتراضية (₪)', 'num'], ['freeShippingThreshold', 'حد الشحن المجاني (₪)', 'num']]]]
export const Route = createFileRoute('/_authenticated/admin-settings')({
  head: () => ({ meta: [
    { title: 'الإعدادات — إدارة ندى' }, { name: 'description', content: 'إعدادات متجر ندى العامة.' },
    { property: 'og:title', content: 'الإعدادات — إدارة ندى' }, { property: 'og:description', content: 'إعدادات متجر ندى العامة.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  const [s, setS] = useState(null)
  const [tab, setTab] = useState('store')
  const [flashEl, flash] = useFlash()
  useEffect(() => { settingsApi.get().then(setS) }, [])
  const save = async e => { e.preventDefault(); await settingsApi.save({ ...s, defaultShipping: Number(s.defaultShipping) || 0, freeShippingThreshold: Number(s.freeShippingThreshold) || 0 }); flash('تم حفظ التغييرات') }
  const cur = TABS.find(t => t[0] === tab)
  return <AdminLayout title="الإعدادات">
    {flashEl}
    <div className="chips">{TABS.map(([k, l]) => <button key={k} className={'chip ' + (tab === k ? 'active' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {!s ? <p className="admin-empty">جارٍ التحميل...</p> : <form className="admin-card admin-form" onSubmit={save}>
      {cur[2].map(([k, l, t]) => <label key={k}>{l}{t === 'area' ? <textarea rows={5} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} /> : <input type={t === 'num' ? 'number' : 'text'} dir={t === 'ltr' ? 'ltr' : undefined} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} />}</label>)}
      {tab === 'store' && s.logo && <img className="admin-thumb" src={s.logo} alt="الشعار" />}
      <div className="admin-actions"><button className="primary-button">حفظ التغييرات</button></div>
    </form>}
  </AdminLayout>
}
