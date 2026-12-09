import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { api, hasToken, setToken } from './api.js'
import Nav from './components/Nav.jsx'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Technical from './pages/Technical.jsx'
import Workspace from './pages/Workspace.jsx'
import Interview from './pages/Interview.jsx'
import Report from './pages/Report.jsx'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
export const EMPTY = { scores: { algorithms: 0, complexity: 0, communication: 0, star: 0, depth: 0 }, solved: {}, submissions: [], reports: [] }
// Exponential moving average so one attempt does not wipe out history.
export const ema = (old, v) => (old ? Math.round(old * 0.6 + v * 0.4) : Math.round(v))
export const readiness = (s) => Math.round(Object.values(s).reduce((a, b) => a + b, 0) / Object.values(s).length)

export default function App() {
  const [user, setUser] = useState(null)
  const [progress, setProgress] = useState(EMPTY)
  const [ready, setReady] = useState(!hasToken())

  useEffect(() => {
    if (!hasToken()) return
    api.me().then((d) => { setUser(d.user); setProgress({ ...EMPTY, ...d.progress }) })
      .catch(() => setToken(null)).finally(() => setReady(true))
  }, [])

  const login = (d) => { setToken(d.token); setUser(d.user); setProgress({ ...EMPTY, ...d.progress }) }
  const logout = () => { setToken(null); setUser(null); setProgress(EMPTY) }
  // update(fn) receives the latest progress, returns the next one, and persists it.
  const update = useCallback((fn) => {
    setProgress((p) => { const next = fn(p); api.saveProgress(next).catch(() => {}); return next })
  }, [])

  if (!ready) return <div className="wrap"><span className="spin" /></div>
  const Guard = ({ children }) => (user ? children : <Navigate to="/login" replace />)
  return (
    <Ctx.Provider value={{ user, progress, update, login, logout }}>
      <Nav />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Auth mode="login" />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Auth mode="signup" />} />
        <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
        <Route path="/technical" element={<Guard><Technical /></Guard>} />
        <Route path="/workspace/:id" element={<Guard><Workspace /></Guard>} />
        <Route path="/interview" element={<Guard><Interview /></Guard>} />
        <Route path="/report" element={<Guard><Report /></Guard>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Ctx.Provider>
  )
}
