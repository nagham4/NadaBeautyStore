import { createFileRoute } from '@tanstack/react-router'
import { AdminLayout, CrudPage } from '../../components/AdminLayout'
import { couponsApi } from '../../lib/admin-api'
export const Route = createFileRoute('/_authenticated/admin-coupons')({
  head: () => ({ meta: [
    { title: 'الكوبونات — إدارة ندى' }, { name: 'description', content: 'إدارة كوبونات الخصم في متجر ندى.' },
    { property: 'og:title', content: 'الكوبونات — إدارة ندى' }, { property: 'og:description', content: 'إدارة كوبونات الخصم في متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  return <AdminLayout title="الكوبونات"><CrudPage api={couponsApi} addLabel="إضافة كوبون" empty="لا توجد كوبونات" searchKeys={['code']} defaults={{ type: 'fixed', value: 10, min: 0 }}
    fields={[{ key: 'code', label: 'الكود', required: true, ltr: true }, { key: 'type', label: 'نوع الخصم', type: 'select', options: [['fixed', 'مبلغ ثابت'], ['percent', 'نسبة مئوية']] }, { key: 'value', label: 'قيمة الخصم', type: 'number' }, { key: 'min', label: 'الحد الأدنى للطلب (₪)', type: 'number' }, { key: 'expires', label: 'تاريخ الانتهاء', type: 'date' }]}
    columns={[{ label: 'الكود', render: r => <b dir="ltr">{r.code}</b> }, { label: 'الخصم', render: r => r.type === 'percent' ? r.value + '%' : r.value + ' ₪' }, { label: 'الحد الأدنى', render: r => r.min ? r.min + ' ₪' : '—' }, { label: 'الانتهاء', render: r => r.expires ? <span className={new Date(r.expires) < new Date() ? 'admin-expired' : ''}>{r.expires}</span> : '—' }]} /></AdminLayout>
}
