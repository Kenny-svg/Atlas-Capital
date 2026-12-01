import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, HandCoins, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useERPStore } from './store'

export default function Login() {
  const isAuthenticated = useERPStore(state => state.isAuthenticated)
  const login = useERPStore(state => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const accounts = useERPStore(state => state.users)
  const roles = useERPStore(state => state.roles)
  const [email, setEmail] = useState(accounts[0]?.email ?? '')
  const [password, setPassword] = useState('demo123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!login(email, password)) {
      setError('Invalid demo account. Choose an account below and use demo123.')
      return
    }
    const destination = (location.state as { from?: string } | null)?.from ?? '/'
    navigate(destination, { replace: true })
  }

  const chooseAccount = (accountEmail: string) => {
    setEmail(accountEmail)
    setPassword('demo123')
    setError('')
  }

  return <main className="login-page">
    <section className="login-story">
      <div className="login-brand"><span><HandCoins size={24} /></span><div><strong>ATLAS</strong><small>CAPITAL ERP</small></div></div>
      <div className="story-copy">
        <span className="login-kicker">INVESTMENT OPERATIONS, CONNECTED</span>
        <h1>Decisions move faster when every approval is accountable.</h1>
        <p>One operating system for investments, portfolio oversight, finance, compliance, and people.</p>
        <div className="story-points">
          <div><CheckCircle2 /><span><strong>Governed workflows</strong><small>Role-based approval paths with full decision history</small></span></div>
          <div><ShieldCheck /><span><strong>Enterprise controls</strong><small>Permissions, audit evidence, and segregation of duties</small></span></div>
        </div>
      </div>
      <div className="story-foot"><span>ATLAS CAPITAL</span><small>Secure demo environment · No real financial data</small></div>
    </section>

    <section className="login-panel">
      <div className="login-box">
        <div className="login-heading"><span>WELCOME BACK</span><h2>Sign in to your workspace</h2><p>Use any dummy account to test its access and approval authority.</p></div>
        <form onSubmit={submit}>
          <label>Email address<div className="login-input"><Mail size={17} /><input value={email} onChange={event => setEmail(event.target.value)} type="email" required /></div></label>
          <label>Password<div className="login-input"><LockKeyhole size={17} /><input value={password} onChange={event => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} required /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
          {error && <p className="login-error">{error}</p>}
          <button className="login-submit" type="submit">Sign in securely <ArrowRight size={17} /></button>
        </form>

        <div className="demo-divider"><span>QUICK DEMO ACCOUNTS</span></div>
        <div className="demo-accounts">{accounts.map(person => <button type="button" className={email === person.email ? 'selected' : ''} key={person.id} onClick={() => chooseAccount(person.email)}>
          <span className="demo-avatar" style={{ background: person.color }}>{person.initials}</span>
          <span><strong>{person.name}</strong><small>{roles.find(role => role.id === person.roleId)?.name}</small></span>
          <ArrowRight size={14} />
        </button>)}</div>
        <p className="demo-password">Password for every account: <code>demo123</code></p>
      </div>
    </section>
  </main>
}
