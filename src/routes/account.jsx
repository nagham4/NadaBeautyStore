import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon, Header, Footer } from '../components/StoreShell'

export const Route = createFileRoute('/account')({
  head: () => ({ meta: [
    { title: 'حسابي — ندى للعناية والجمال' },
    { name: 'description', content: 'تسجيل الدخول وإنشاء حساب في متجر ندى لمتابعة طلباتكِ وحفظ بياناتكِ.' },
    { property: 'og:title', content: 'حسابي — ندى للعناية والجمال' },
    { property: 'og:description', content: 'تسجيل الدخول وإنشاء حساب في متجر ندى.' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: AccountPage,
})

function AccountPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [mode, setMode] = useState('in')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user || null))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) { setProfile(null); return }
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      .then(({ data }) => setProfile(data))
  }, [user])

  const submit = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg('البريد أو كلمة المرور غير صحيحة')
    } else {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name, phone }, emailRedirectTo: window.location.origin + '/account' },
      })
      setMsg(error ? 'تعذر إنشاء الحساب: ' + error.message : 'تم إنشاء حسابكِ! تحققي من بريدكِ لتأكيد الحساب ثم سجلي الدخول')
    }
    setBusy(false)
  }

  const signOut = async () => { await supabase.auth.signOut(); navigate({ to: '/', replace: true }) }

  if (user === undefined) return <main dir="rtl" className="admin-auth"><p>جارٍ التحميل...</p></main>

  if (user) return <>
    <Header />
    <main dir="rtl" className="account-page wrap">
      <div className="account-card">
        <div className="account-avatar"><Icon>account_circle</Icon></div>
        <h1>أهلاً {profile?.full_name || 'بكِ'}</h1>
        <p className="account-email" dir="ltr">{user.email}</p>
        {profile?.phone && <p><Icon>call</Icon> <span dir="ltr">{profile.phone}</span></p>}
        <div className="account-actions">
          <Link to="/track-order" className="primary-button"><Icon>local_shipping</Icon>تتبع طلباتي</Link>
          <Link to="/favorites" className="soft-button"><Icon>favorite</Icon>المفضلة</Link>
          <button className="soft-button" onClick={signOut}><Icon>logout</Icon>تسجيل الخروج</button>
        </div>
      </div>
    </main>
    <Footer />
  </>

  return <>
    <Header />
    <main dir="rtl" className="admin-auth">
      <form className="admin-auth-card" onSubmit={submit}>
        <div className="brand"><strong>ندى</strong><span>حساب الزبونة</span></div>
        <h1>{mode === 'in' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}</h1>
        {mode === 'up' && <>
          <label>الاسم الكامل<input required value={name} onChange={e => setName(e.target.value)} /></label>
          <label>رقم الهاتف<input required dir="ltr" type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>
        </>}
        <label>البريد الإلكتروني<input type="email" required dir="ltr" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>كلمة المرور<input type="password" required minLength={6} dir="ltr" value={password} onChange={e => setPassword(e.target.value)} /></label>
        {msg && <p className="admin-msg">{msg}</p>}
        <button className="primary-button" disabled={busy}><Icon>login</Icon>{mode === 'in' ? 'دخول' : 'إنشاء الحساب'}</button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }}>
          {mode === 'in' ? 'ليس لديكِ حساب؟ أنشئي واحداً' : 'لديكِ حساب؟ سجلي الدخول'}
        </button>
        <p className="account-note">يمكنكِ الطلب بدون حساب أيضاً — الحساب يسهّل تتبع طلباتكِ وحفظ بياناتكِ.</p>
      </form>
    </main>
    <Footer />
  </>
}
