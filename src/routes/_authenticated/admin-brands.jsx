import { createFileRoute } from '@tanstack/react-router'
import { AdminLayout, CrudPage } from '../../components/AdminLayout'
import { brandsApi } from '../../lib/admin-api'
import { useProducts } from '../../components/products-store'
export const Route = createFileRoute('/_authenticated/admin-brands')({
  head: () => ({ meta: [
    { title: 'العلامات التجارية — إدارة ندى' }, { name: 'description', content: 'إدارة العلامات التجارية في متجر ندى.' },
    { property: 'og:title', content: 'العلامات التجارية — إدارة ندى' }, { property: 'og:description', content: 'إدارة العلامات التجارية في متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  const products = useProducts()
  return <AdminLayout title="العلامات التجارية"><CrudPage api={brandsApi} addLabel="إضافة علامة" empty="لا توجد علامات تجارية" searchKeys={['name', 'slug']}
    fields={[{ key: 'name', label: 'اسم العلامة', required: true }, { key: 'slug', label: 'Slug', required: true, ltr: true }]}
    columns={[{ label: 'اسم العلامة', key: 'name' }, { label: 'Slug', key: 'slug' }, { label: 'عدد المنتجات', render: r => products.filter(p => (p.brand || '').toLowerCase() === r.name.toLowerCase()).length }]} /></AdminLayout>
}
