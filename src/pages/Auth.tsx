import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../services/api'
import { authService } from '../services/authService'
import type { Role } from '../types'

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const signup = mode === 'register'
  const { login } = useAuth()
  const go = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CUSTOMER' as Role })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg('')
    if (signup && form.name.trim().length < 2) return setMsg('Enter your full name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setMsg('Enter a valid email address.')
    if (form.password.length < (signup ? 8 : 1)) return setMsg(signup ? 'Password needs at least 8 characters.' : 'Enter your password.')
    setBusy(true)
    try {
      if (signup) { await authService.register(form); go('/login') }
      else go(`/${(await login(form)).role.toLowerCase()}`)
    } catch (err) { setMsg(errorText(err)) } finally { setBusy(false) }
  }
  const field = (key: 'name' | 'email' | 'password', label: string) => (
    <label className="block font-semibold">{label}<input className="input mt-1 font-normal" type={key === 'name' ? 'text' : key} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>
  )
  return (
    <div className="grid min-h-screen place-items-center bg-soft p-4">
      <form noValidate onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
        <Logo /><h1 className="text-3xl">{signup ? 'Create your account' : 'Welcome back'}</h1>
        {signup && <fieldset className="grid grid-cols-3 gap-2"><legend className="mb-1 font-semibold">I am a</legend>
          {(['CUSTOMER', 'RESTAURANT', 'RIDER'] as Role[]).map(r => (
            <button type="button" key={r} aria-pressed={form.role === r} onClick={() => setForm({ ...form, role: r })} className={`btn px-2 text-sm ${form.role === r ? '' : 'btn-alt'}`}>{r[0] + r.slice(1).toLowerCase()}</button>
          ))}</fieldset>}
        {signup && field('name', 'Full name')}{field('email', 'Email')}{field('password', 'Password')}
        {msg && <p role="alert" className="text-dark">{msg}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait' : signup ? 'Create account' : 'Log in'}</button>
        <Link className="block text-center text-primary" to={signup ? '/login' : '/register'}>{signup ? 'I already have an account' : 'Create an account'}</Link>
      </form>
    </div>
  )
}
