import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { AdminLayout, useFlash } from '../../components/AdminLayout'
import { settingsApi } from '../../lib/admin-api'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from '../../components/StoreShell'
import { images } from '../../components/store-data'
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
  const [hero, setHero] = useState('')
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [imageReady, setImageReady] = useState(false)
  useEffect(() => {
    settingsApi.get().then(setS)
    supabase.from('homepage_settings').select('hero_image').eq('id', 'home').maybeSingle().then(({ data, error }) => {
      if (error) setError('تعذر تحميل الصورة الرئيسية، يرجى إعادة فتح الصفحة')
      else { setHero(data?.hero_image || ''); setImageReady(true) }
    })
  }, [])
  const upload = async file => {
    if (!file) return
    setError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('اختاري صورة JPG أو PNG أو WEBP'); return }
    if (file.size > 5 * 1024 * 1024) { setError('حجم الصورة أكبر من 5 ميغابايت'); return }
    setBusy(true)
    try {
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type]
      const path = `homepage/${crypto.randomUUID()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('product-images').upload(path, file, { contentType: file.type })
      if (uploadError) throw uploadError
      const { data, error: linkError } = await supabase.storage.from('product-images').createSignedUrl(path, 60 * 60 * 24 * 365 * 20)
      if (linkError) throw linkError
      setHero(data.signedUrl)
    } catch { setError('تعذر رفع الصورة، حاولي مرة أخرى') }
    finally { setBusy(false) }
  }
  const save = async e => {
    e.preventDefault(); setError(''); setSaving(true)
    try {
      if (!imageReady) throw new Error('تعذر تحميل الصورة الرئيسية، يرجى إعادة فتح الصفحة')
      const { error } = await supabase.from('homepage_settings').upsert({ id: 'home', hero_image: hero })
      if (error) throw new Error('تعذر حفظ الصورة الرئيسية')
      await settingsApi.save({ ...s, defaultShipping: Number(s.defaultShipping) || 0, freeShippingThreshold: Number(s.freeShippingThreshold) || 0 })
      flash('تم حفظ التغييرات')
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }
  const cur = TABS.find(t => t[0] === tab)
  return <AdminLayout title="الإعدادات">
    {flashEl}
    {error && <p className="admin-msg" role="alert">{error}</p>}
    <div className="chips">{TABS.map(([k, l]) => <button key={k} className={'chip ' + (tab === k ? 'active' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>
    {!s ? <p className="admin-empty">جارٍ التحميل...</p> : <form className="admin-card admin-form" onSubmit={save}>
      {cur[2].map(([k, l, t]) => <label key={k}>{l}{t === 'area' ? <textarea rows={5} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} /> : <input type={t === 'num' ? 'number' : 'text'} dir={t === 'ltr' ? 'ltr' : undefined} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} />}</label>)}
      {tab === 'store' && s.logo && <img className="admin-thumb" src={s.logo} alt="الشعار" />}
      {tab === 'store' && <div className="ap-upload">
        <span>الصورة الرئيسية</span>
        <img className="settings-hero-preview" src={hero || images.hero} alt="معاينة الصورة الرئيسية" />
        <label className={'ap-drop ' + (busy ? 'busy' : '')}>
          <Icon>{busy ? 'hourglass_top' : 'add_photo_alternate'}</Icon>
          <span>{busy ? 'جارٍ رفع الصورة...' : 'تغيير الصورة الرئيسية'}</span>
          <small>JPG، PNG، WEBP — حتى 5 ميغابايت</small>
          <input hidden type="file" aria-label="تغيير الصورة الرئيسية" accept="image/jpeg,image/png,image/webp" disabled={busy || saving || !imageReady} onChange={e => { upload(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        {hero && <div className="admin-actions"><button type="button" className="soft-button" disabled={busy || saving} onClick={() => setHero('')}><Icon>restore</Icon>استعادة الصورة الأصلية</button></div>}
      </div>}
      <div className="admin-actions"><button className="primary-button" disabled={busy || saving || !imageReady}>{saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}</button></div>
    </form>}
  </AdminLayout>
}
