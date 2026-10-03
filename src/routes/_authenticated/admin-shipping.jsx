import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AdminLayout, CrudPage, useFlash } from '../../components/AdminLayout'
import { zonesApi, settingsApi } from '../../lib/admin-api'
export const Route = createFileRoute('/_authenticated/admin-shipping')({
  head: () => ({ meta: [
    { title: 'الشحن — إدارة ندى' }, { name: 'description', content: 'إعداد مناطق الشحن ورسومها في متجر ندى.' },
    { property: 'og:title', content: 'الشحن — إدارة ندى' }, { property: 'og:description', content: 'إعداد مناطق الشحن ورسومها في متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  const [s, setS] = useState(null)
  const [flashEl, flash] = useFlash()
  useEffect(() => { settingsApi.get().then(setS) }, [])
  const save = async e => { e.preventDefault(); await settingsApi.save({ ...s, freeShippingThreshold: Number(s.freeShippingThreshold) || 0 }); flash('تم حفظ التغييرات') }
  return <AdminLayout title="الشحن">
    {flashEl}
    {s && <form className="admin-card admin-inline-form" onSubmit={save}><label>الشحن المجاني للطلبات بقيمة (₪) أو أكثر<input type="number" value={s.freeShippingThreshold} onChange={e => setS({ ...s, freeShippingThreshold: e.target.value })} /></label><button className="primary-button">حفظ</button></form>}
    <h2 className="admin-subtitle">مناطق الشحن</h2>
    <CrudPage api={zonesApi} addLabel="إضافة منطقة" empty="لا توجد مناطق" defaults={{ fee: 20 }}
      fields={[{ key: 'name', label: 'اسم المنطقة', required: true }, { key: 'fee', label: 'رسوم الشحن (₪)', type: 'number' }]}
      columns={[{ label: 'المنطقة', key: 'name' }, { label: 'الرسوم', render: r => r.fee + ' ₪' }]} />
  </AdminLayout>
}
