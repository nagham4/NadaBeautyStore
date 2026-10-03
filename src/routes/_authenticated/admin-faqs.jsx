import { createFileRoute } from '@tanstack/react-router'
import { AdminLayout, CrudPage } from '../../components/AdminLayout'
import { faqsApi } from '../../lib/admin-api'
export const Route = createFileRoute('/_authenticated/admin-faqs')({
  head: () => ({ meta: [
    { title: 'الأسئلة الشائعة — إدارة ندى' }, { name: 'description', content: 'إدارة الأسئلة الشائعة في متجر ندى.' },
    { property: 'og:title', content: 'الأسئلة الشائعة — إدارة ندى' }, { property: 'og:description', content: 'إدارة الأسئلة الشائعة في متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  return <AdminLayout title="الأسئلة الشائعة"><CrudPage api={faqsApi} addLabel="إضافة سؤال" empty="لا توجد أسئلة" searchKeys={['question', 'answer']} defaults={{ sort: 1 }}
    fields={[{ key: 'question', label: 'السؤال', required: true }, { key: 'answer', label: 'الإجابة', type: 'textarea', required: true }, { key: 'sort', label: 'ترتيب العرض', type: 'number' }]}
    columns={[{ label: 'الترتيب', key: 'sort' }, { label: 'السؤال', key: 'question' }, { label: 'الإجابة', render: r => <span className="admin-clip">{r.answer}</span> }]} /></AdminLayout>
}
