import { useState } from 'react'
import { ArrowRight, KeyRound, Leaf, Mail } from 'lucide-react'
import { DEMO_ADMIN_CODE, DEMO_INVITE_CODE } from '../data/sampleFamily'

export default function AuthScreen({ configured, onEmail, onInvite }) {
  const [mode, setMode] = useState('invite')
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (!value.trim()) return
    setBusy(true)
    setMessage('')
    try {
      const result = mode === 'email' ? await onEmail(value.trim()) : await onInvite(value.trim())
      if (result?.message) setMessage(result.message)
    } catch (error) {
      setMessage(error.message || 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark"><Leaf size={25} aria-hidden="true" /></div>
        <p className="eyebrow">A private place for your people</p>
        <h1>Welcome to Kinfolk</h1>
        <p className="auth-intro">Keep names, stories, and connections together in one calm, family-only space.</p>

        <div className="segmented" role="tablist" aria-label="Sign in method">
          <button className={mode === 'invite' ? 'active' : ''} onClick={() => { setMode('invite'); setMessage('') }} type="button"><KeyRound size={17} /> Invitation code</button>
          <button className={mode === 'email' ? 'active' : ''} onClick={() => { setMode('email'); setMessage('') }} type="button"><Mail size={17} /> Email</button>
        </div>

        <form onSubmit={submit}>
          <label htmlFor="login-value">{mode === 'invite' ? 'Family invitation code' : 'Email address'}</label>
          <div className="input-action">
            <input id="login-value" type={mode === 'email' ? 'email' : 'text'} autoCapitalize="none" autoComplete={mode === 'email' ? 'email' : 'off'} placeholder={mode === 'invite' ? 'Enter your code' : 'you@example.com'} value={value} onChange={(event) => setValue(event.target.value)} />
            <button className="icon-button primary" aria-label="Continue" disabled={busy}><ArrowRight size={20} /></button>
          </div>
        </form>
        {message && <p className="form-message" role="status">{message}</p>}
        {!configured && (
          <div className="demo-note">
            <span>Local family mode</span>
            <p>Use <button type="button" className="text-button" onClick={() => setValue(DEMO_INVITE_CODE)}>{DEMO_INVITE_CODE}</button> or <button type="button" className="text-button" onClick={() => setValue(DEMO_ADMIN_CODE)}>{DEMO_ADMIN_CODE}</button> for admin access. Any email also works locally.</p>
          </div>
        )}
        <p className="privacy-note">Only invited family members can enter.</p>
      </section>
    </main>
  )
}
