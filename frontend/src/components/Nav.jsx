import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../App.jsx'

export default function Nav() {
  const { user, logout } = useApp(); const nav = useNavigate()
  const L = ({ to, children }) => <NavLink to={to} className={({ isActive }) => 'lk' + (isActive ? ' on' : '')}>{children}</NavLink>
  return (
    <header className="nav">
      <NavLink to={user ? '/dashboard' : '/'} className="brand"><span className="logo" />IntelliMock AI</NavLink>
      {user ? (<>
        <L to="/dashboard">Dashboard</L><L to="/technical">Technical</L><L to="/interview">AI interview</L><L to="/report">Reports</L>
        <a className="lk" role="button" tabIndex={0} onClick={() => { logout(); nav('/') }}>Log out</a>
      </>) : (<><L to="/login">Log in</L><button className="btn" onClick={() => nav('/signup')}>Get started</button></>)}
    </header>
  )
}
