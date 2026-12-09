import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useApp } from '../App.jsx'
import Tilt from '../components/Tilt.jsx'

export default function Auth({ mode }) {
  const { login } = useApp()
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { login(mode === 'signup' ? await api.signup(f) : await api.login(f)) }
    catch (x) { setErr(x.message.includes('fetch') ? 'Cannot reach the backend. Start it on port 8000.' : x.message) }
    finally { setBusy(false) }
  }
  return (
    <div className="wrap" style={{ maxWidth: 440, paddingTop: 60 }}>
      <Tilt max={4}>
        <form onSubmit={submit} className="pop">
          <h2>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          {mode === 'signup' && <p><input placeholder="Full name" value={f.name} onChange={up('name')} required /></p>}
          <p><input type="email" placeholder="Email" value={f.email} onChange={up('email')} required /></p>
          <p><input type="password" placeholder="Password (6+ characters)" value={f.password} onChange={up('password')} required minLength={6} /></p>
          {err && <div className="alert">{err}</div>}
          <button className="btn" style={{ width: '100%', justifyContent: 'center' }} disabled={busy}>{busy ? <span className="spin" /> : mode === 'signup' ? 'Create account' : 'Log in'}</button>
          <p className="m" style={{ textAlign: 'center' }}>{mode === 'signup' ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
        </form>
      </Tilt>
    </div>
  )
}
