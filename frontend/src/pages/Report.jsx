import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../App.jsx'
import Tilt from '../components/Tilt.jsx'

export default function Report() {
  const { progress } = useApp(); const nav = useNavigate()
  const reps = progress.reports, [sel, setSel] = useState(reps.length - 1)
  if (!reps.length) return <div className="wrap" style={{ maxWidth: 640 }}><Tilt><h2>No reports yet</h2><p className="m">Complete an AI interview to get a detailed analysis of your answers.</p><button className="btn" onClick={() => nav('/interview')}>Start an interview</button></Tilt></div>
  const r = reps[sel], s = r.stats || {}
  const tone = r.verdict === 'Strong Match' ? 'ok' : r.verdict === 'Moderate Match' ? '' : 'er'
  return (
    <div className="wrap">
      <div className="row" style={{ justifyContent: 'space-between' }}><h1 style={{ fontSize: '2rem' }}>Interview analysis</h1>
        {reps.length > 1 && <select style={{ width: 'auto' }} value={sel} onChange={(e) => setSel(+e.target.value)}>{reps.map((x, i) => <option key={i} value={i}>{new Date(x.created * 1000).toLocaleString()} · {x.overall}%</option>)}</select>}</div>
      <p className="m">{r.role}</p>
      <div className="grid">
        <Tilt><div className="pop m">Overall</div><div className="big grad-text pop">{r.overall}%</div><h3 className={tone}>{r.verdict}</h3></Tilt>
        {[['STAR formulation', r.star], ['Communication', r.communication], ['Technical depth', r.technical_depth], ['Resume alignment', r.resume_alignment]].map(([l, v]) => <Tilt key={l}><div className="m pop">{l}</div><div className="big pop" style={{ fontSize: '2.6rem' }}>{v}%</div><div className="bar" style={{ marginTop: 12 }}><i style={{ width: v + '%' }} /></div></Tilt>)}
      </div>
      <div className="glass" style={{ marginTop: 18 }}><h3>Summary</h3><p>{r.summary}</p>
        <p className="m">{s.answers} answers · {s.avg_words} words on average · {s.fillers} filler words · {s.has_metrics ? 'you quantified your impact' : 'no measurable results mentioned'}</p></div>
      <div className="grid" style={{ marginTop: 18 }}>
        <div className="glass"><h3 className="ok">Strengths</h3>{r.strengths?.map((x, i) => <p key={i}>+ {x}</p>)}</div>
        <div className="glass"><h3 style={{ color: 'var(--amber)' }}>What to improve</h3>{r.improvements?.map((x, i) => <p key={i}>→ {x}</p>)}</div>
      </div>
      <div className="glass" style={{ marginTop: 18, overflowX: 'auto' }}><h3>Question by question</h3>
        <table><thead><tr><th>Question</th><th>Score</th><th>Feedback</th></tr></thead><tbody>{r.per_question?.map((x, i) => <tr key={i}><td>{x.q}</td><td><b>{x.score}/10</b></td><td className="m">{x.feedback}</td></tr>)}</tbody></table></div>
      <div className="row" style={{ marginTop: 20 }}><button className="btn" onClick={() => nav('/interview')}>Restart assessment</button><button className="btn ghost" onClick={() => nav('/dashboard')}>Back to dashboard</button></div>
    </div>
  )
}
