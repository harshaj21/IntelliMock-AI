import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Check, CircleDot, Circle } from 'lucide-react'
import { PROBLEMS } from '../problems.js'
import { useApp } from '../App.jsx'

export default function Technical() {
  const { progress } = useApp(); const nav = useNavigate()
  const [topic, setTopic] = useState('All'), [q, setQ] = useState(''), [diff, setDiff] = useState('All')
  const list = PROBLEMS.filter((p) => (topic === 'All' || p.topic === topic) && (diff === 'All' || p.diff === diff) && (p.title.toLowerCase().includes(q.toLowerCase()) || String(p.id) === q.trim()))
  const status = (p) => progress.solved[p.id] ? <Check size={18} className="ok" /> : progress.submissions.some((s) => s.id === p.id) ? <CircleDot size={18} color="#fbbf24" /> : <Circle size={18} className="m" />
  return (
    <div className="wrap">
      <h1 style={{ fontSize: '2rem' }}>Problem library</h1>
      <div>{['All', 'Algorithms', 'DSA', 'JavaScript'].map((t) => <span key={t} className={'pill' + (topic === t ? ' on' : '')} onClick={() => setTopic(t)}>{t}</span>)}
        <span style={{ margin: '0 8px' }} />{['All', 'Easy', 'Medium', 'Hard'].map((t) => <span key={t} className={'pill' + (diff === t ? ' on' : '')} onClick={() => setDiff(t)}>{t}</span>)}</div>
      <div style={{ position: 'relative', margin: '8px 0 16px' }}><Search size={17} style={{ position: 'absolute', left: 14, top: 14, color: '#9aa1c9' }} /><input style={{ paddingLeft: 40 }} placeholder="Search by title or ID" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="glass" style={{ padding: '6px 18px', overflowX: 'auto' }}>
        <table><thead><tr><th>Status</th><th>Title</th><th>Acceptance</th><th>Difficulty</th></tr></thead>
          <tbody>{list.map((p) => <tr key={p.id} className="r" onClick={() => nav('/workspace/' + p.id)}><td>{status(p)}</td><td>{p.id}. {p.title}</td><td>{p.acc}</td><td className={p.diff}>{p.diff}</td></tr>)}
            {!list.length && <tr><td colSpan="4" className="m">No problems match. Clear a filter or change your search.</td></tr>}</tbody></table>
      </div>
    </div>
  )
}
