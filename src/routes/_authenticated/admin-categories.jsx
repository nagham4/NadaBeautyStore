import { createFileRoute } from '@tanstack/react-router'
import { AdminLayout, CrudPage } from '../../components/AdminLayout'
import { categoriesApi } from '../../lib/admin-api'
import { useProducts } from '../../components/products-store'
export const Route = createFileRoute('/_authenticated/admin-categories')({
  head: () => ({ meta: [
    { title: 'التصنيفات — إدارة ندى' }, { name: 'description', content: 'إدارة تصنيفات متجر ندى.' },
    { property: 'og:title', content: 'التصنيفات — إدارة ندى' }, { property: 'og:description', content: 'إدارة تصنيفات متجر ندى.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: Page,
})
function Page() {
  const products = useProducts()
  return <AdminLayout title="التصنيفات"><CrudPage api={categoriesApi} addLabel="إضافة تصنيف" empty="لا توجد تصنيفات" searchKeys={['name', 'slug']} defaults={{ sort: 1 }}
    fields={[{ key: 'name', label: 'اسم التصنيف', required: true }, { key: 'slug', label: 'Slug', required: true, ltr: true }, { key: 'image', label: 'رابط الصورة', ltr: true }, { key: 'sort', label: 'ترتيب العرض', type: 'number' }]}
    columns={[{ label: 'الصورة', render: r => r.image ? <img className="admin-thumb" src={r.image} alt="" /> : '—' }, { label: 'اسم التصنيف', key: 'name' }, { label: 'Slug', key: 'slug' }, { label: 'الترتيب', key: 'sort' }, { label: 'المنتجات', render: r => products.filter(p => p.category === r.slug).length }]} /></AdminLayout>
}
