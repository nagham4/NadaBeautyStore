import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from '../../components/StoreShell'
import { AdminNav } from '../../components/AdminLayout'
import { categories } from '../../components/store-data'
import { resolveImage } from '../../components/products-store'

export const Route = createFileRoute('/_authenticated/admin-products')({
  head: () => ({ meta: [
    { title: 'إدارة المنتجات — ندى' },
    { name: 'description', content: 'إضافة وتعديل وحذف منتجات متجر ندى.' },
    { property: 'og:title', content: 'إدارة المنتجات — ندى' },
    { property: 'og:description', content: 'إضافة وتعديل وحذف منتجات متجر ندى.' },
    { name: 'robots', content: 'noindex' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AdminProducts,
})

const CATS = categories.filter(c => c.slug !== 'offers')
const catLabel = s => CATS.find(c => c.slug === s)?.label || s
const empty = { name: '', brand: '', category: 'skin', price: '', old: '', image: '', badge: '', desc: '', in_stock: true, active: true }

function AdminProducts() {
  const navigate = useNavigate()
  const [isAdmin, setIsAdmin] = useState(null)
  const [items, setItems] = useState([])
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = async () => {
    const { data } = await supabase.from('products').select('*').order('sort').order('id')
    setItems(data || [])
  }
  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser()
      const { data } = await supabase.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
      setIsAdmin(!!data)
      if (data) load()
    })()
  }, [])

  const shown = useMemo(() => items.filter(p =>
    (cat === 'all' || p.category === cat) && (!q || p.name.includes(q) || p.brand.toLowerCase().includes(q.toLowerCase()))), [items, cat, q])

  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const uploadOne = async file => {
    if (!file.type.startsWith('image/')) throw new Error('الملف المختار ليس صورة')
    if (file.size > 5 * 1024 * 1024) throw new Error('حجم الصورة أكبر من 5 ميغابايت')
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage.from('product-images').upload(path, file, { contentType: file.type })
    if (error) throw new Error('تعذر رفع الصورة: ' + error.message)
    const { data, error: e2 } = await supabase.storage.from('product-images').createSignedUrl(path, 60 * 60 * 24 * 365 * 20)
    if (e2) throw new Error('تعذر تجهيز رابط الصورة')
    return data.signedUrl
  }
  // replaceIndex: number to replace a specific image, undefined to append
  const upload = async (files, replaceIndex) => {
    const list = [...(files || [])]
    if (!list.length) return
    setUploading(true); setMsg('')
    try {
      const urls = []
      for (const f of list) urls.push(await uploadOne(f))
      setEdit(x => {
        const g = [...x.gallery]
        if (replaceIndex != null) g[replaceIndex] = urls[0]
        else g.push(...urls)
        return { ...x, gallery: g }
      })
    } catch (err) { setMsg(err.message) }
    setUploading(false)
  }
  const removeImg = i => setEdit(x => ({ ...x, gallery: x.gallery.filter((_, j) => j !== i) }))
  const makeMain = i => setEdit(x => { const g = [...x.gallery]; const [m] = g.splice(i, 1); return { ...x, gallery: [m, ...g] } })
  const addUrl = () => { const u = urlInput.trim(); if (!u) return; setEdit(x => ({ ...x, gallery: [...x.gallery, u] })); setUrlInput('') }
  const openEdit = p => { setMsg(''); setUrlInput(''); setEdit(p) }

  const save = async e => {
    e.preventDefault(); setMsg('')
    if (!edit.gallery.length) { setMsg('يرجى إضافة صورة واحدة على الأقل للمنتج'); return }
    setBusy(true)
    const row = { name: edit.name.trim(), brand: edit.brand.trim(), category: edit.category, price: Number(edit.price),
      old: edit.old === '' || edit.old == null ? null : Number(edit.old), image: edit.gallery[0], images: edit.gallery, badge: edit.badge || null,
      desc: edit.desc || null, in_stock: edit.in_stock, active: edit.active }
    const { error } = edit.id
      ? await supabase.from('products').update(row).eq('id', edit.id)
      : await supabase.from('products').insert({ ...row, sort: items.length + 1 })
    setBusy(false)
    if (error) { setMsg('تعذر الحفظ: ' + error.message); return }
    setEdit(null); load()
  }
  const remove = async p => {
    if (!confirm(`حذف «${p.name}» نهائياً؟`)) return
    setItems(x => x.filter(i => i.id !== p.id))
    const { error } = await supabase.from('products').delete().eq('id', p.id)
    if (error) load()
  }
  const toggle = async (p, field) => {
    setItems(x => x.map(i => i.id === p.id ? { ...i, [field]: !p[field] } : i))
    const { error } = await supabase.from('products').update({ [field]: !p[field] }).eq('id', p.id)
    if (error) load()
  }
  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: '/auth', replace: true }) }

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
        <div><Icon>inventory_2</Icon><b>{items.length}</b><span>إجمالي المنتجات</span></div>
        <div><Icon>visibility</Icon><b>{items.filter(p => p.active).length}</b><span>معروضة في المتجر</span></div>
        <div><Icon>sell</Icon><b>{items.filter(p => p.old).length}</b><span>عليها خصم</span></div>
        <div><Icon>remove_shopping_cart</Icon><b>{items.filter(p => !p.in_stock).length}</b><span>نفدت الكمية</span></div>
      </div>
      <div className="admin-toolbar">
        <div className="chips">{[{ slug: 'all', label: 'الكل' }, ...CATS].map(c => <button key={c.slug} className={'chip ' + (cat === c.slug ? 'active' : '')} onClick={() => setCat(c.slug)}>{c.label} <small>{c.slug === 'all' ? items.length : items.filter(p => p.category === c.slug).length}</small></button>)}</div>
        <div className="admin-search"><Icon>search</Icon><input placeholder="اسم المنتج أو العلامة" value={q} onChange={e => setQ(e.target.value)} /></div>
        <button className="primary-button" onClick={() => openEdit({ ...empty, gallery: [], category: cat === 'all' ? 'skin' : cat })}><Icon>add</Icon>منتج جديد</button>
      </div>
      <div className="admin-products">
        {!shown.length && <p className="admin-empty">لا توجد منتجات</p>}
        {shown.map(p => <article key={p.id} className={'admin-product ' + (p.active ? '' : 'hidden-item')}>
          <img src={resolveImage(p.image)} alt="" />
          <div className="ap-info"><b>{p.name}</b><small>{p.brand} • {catLabel(p.category)}</small>
            <div className="ap-price"><strong>{Number(p.price)} ₪</strong>{p.old && <del>{Number(p.old)} ₪</del>}{p.badge && <span className="ap-badge">{p.badge}</span>}</div>
          </div>
          <div className="ap-flags">
            <button className={'flag ' + (p.in_stock ? 'on' : 'off')} onClick={() => toggle(p, 'in_stock')}>{p.in_stock ? 'متوفر' : 'نفد'}</button>
            <button className={'flag ' + (p.active ? 'on' : 'off')} onClick={() => toggle(p, 'active')}>{p.active ? 'معروض' : 'مخفي'}</button>
          </div>
          <div className="ap-actions">
            <button className="icon-button" aria-label="تعديل" onClick={() => openEdit({ ...p, old: p.old ?? '', badge: p.badge ?? '', desc: p.desc ?? '', gallery: p.images?.length ? p.images : p.image ? [p.image] : [] })}><Icon>edit</Icon></button>
            <button className="icon-button danger" aria-label="حذف" onClick={() => remove(p)}><Icon>delete</Icon></button>
          </div>
        </article>)}
      </div>
    </section>

    {edit && <div className="admin-modal" onClick={() => setEdit(null)}>
      <form className="admin-modal-card" onClick={e => e.stopPropagation()} onSubmit={save}>
        <h2>{edit.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
        <div className="ap-form">
          <label className="full">اسم المنتج<input required value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></label>
          <label>العلامة التجارية<input value={edit.brand} onChange={e => setEdit({ ...edit, brand: e.target.value })} /></label>
          <label>القسم<select value={edit.category} onChange={e => setEdit({ ...edit, category: e.target.value })}>{CATS.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
          <label>السعر (₪)<input required type="number" min="0" step="0.01" value={edit.price} onChange={e => setEdit({ ...edit, price: e.target.value })} /></label>
          <label>السعر قبل الخصم (اختياري)<input type="number" min="0" step="0.01" value={edit.old} onChange={e => setEdit({ ...edit, old: e.target.value })} /></label>
          <div className="full ap-upload">
            <span>صور المنتج <small>({edit.gallery.length}) — الصورة الأولى هي الرئيسية</small></span>
            <div className="ap-gallery">
              {edit.gallery.map((src, i) => <figure key={src + i} className={'ap-thumb ' + (i === 0 ? 'main' : '')}>
                <img src={resolveImage(src)} alt="" />
                {i === 0 && <em>رئيسية</em>}
                <div className="ap-thumb-actions">
                  {i !== 0 && <button type="button" title="جعلها رئيسية" onClick={() => makeMain(i)}><Icon>star</Icon></button>}
                  <label title="استبدال"><Icon>sync</Icon><input type="file" accept="image/*" hidden disabled={uploading} onChange={e => { upload(e.target.files, i); e.target.value = '' }} /></label>
                  <button type="button" title="حذف" className="del" onClick={() => removeImg(i)}><Icon>delete</Icon></button>
                </div>
              </figure>)}
              <label className={'ap-drop ' + (uploading ? 'busy' : '')}>
                <Icon>add_photo_alternate</Icon>
                <b>{uploading ? 'جارٍ الرفع...' : 'إضافة صور'}</b>
                <small>حتى 5 ميغابايت للصورة</small>
                <input type="file" accept="image/*" multiple hidden disabled={uploading} onChange={e => { upload(e.target.files); e.target.value = '' }} />
              </label>
            </div>
            <details><summary>أو أضيفي صورة برابط</summary>
              <div className="ap-url"><input dir="ltr" placeholder="https://..." value={urlInput} onChange={e => setUrlInput(e.target.value)} /><button type="button" className="soft-button" onClick={addUrl}>إضافة</button></div>
            </details>
          </div>
          <label>الشارة<input placeholder="مثال: الأكثر طلباً" value={edit.badge} onChange={e => setEdit({ ...edit, badge: e.target.value })} /></label>
          <label>وصف قصير<input value={edit.desc} onChange={e => setEdit({ ...edit, desc: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={edit.in_stock} onChange={e => setEdit({ ...edit, in_stock: e.target.checked })} />متوفر في المخزون</label>
          <label className="check"><input type="checkbox" checked={edit.active} onChange={e => setEdit({ ...edit, active: e.target.checked })} />معروض في المتجر</label>
        </div>
        {msg && <p className="admin-msg">{msg}</p>}
        <div className="admin-actions">
          <button className="primary-button" disabled={busy || uploading}><Icon>save</Icon>{busy ? 'جارٍ الحفظ...' : 'حفظ'}</button>
          <button type="button" className="soft-button" onClick={() => setEdit(null)}>إلغاء</button>
        </div>
      </form>
    </div>}
  </main>
}
