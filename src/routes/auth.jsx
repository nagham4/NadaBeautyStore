import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Icon } from '../components/StoreShell'

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'دخول الإدارة — ندى للعناية والجمال' },
    { name: 'description', content: 'تسجيل دخول فريق إدارة متجر ندى.' },
    { property: 'og:title', content: 'دخول الإدارة — ندى' },
    { property: 'og:description', content: 'تسجيل دخول فريق إدارة متجر ندى.' },
    { name: 'robots', content: 'noindex' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AuthPage,
})

function AuthPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg('البريد أو كلمة المرور غير صحيحة')
      else navigate({ to: '/admin' })
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + '/admin' } })
      setMsg(error ? error.message : 'تم إنشاء الحساب، تحققي من بريدكِ لتأكيد الحساب ثم سجلي الدخول')
    }
    setBusy(false)
  }
  return <main dir="rtl" className="admin-auth">
    <form className="admin-auth-card" onSubmit={submit}>
      <div className="brand"><strong>ندى</strong><span>لوحة الإدارة</span></div>
      <h1>{mode === 'in' ? 'تسجيل دخول الإدارة' : 'إنشاء حساب إدارة'}</h1>
      <label>البريد الإلكتروني<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>كلمة المرور<input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></label>
      {msg && <p className="admin-msg">{msg}</p>}
      <button className="primary-button" disabled={busy}><Icon>login</Icon>{mode === 'in' ? 'دخول' : 'إنشاء'}</button>
      <button type="button" className="link-btn" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>{mode === 'in' ? 'أول مرة؟ أنشئي حساب الإدارة' : 'لديكِ حساب؟ سجلي الدخول'}</button>
    </form>
  </main>
}
