import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mic, Code2, Sparkles } from 'lucide-react'
import { api } from '../api.js'
import { useApp, readiness } from '../App.jsx'
import { PROBLEMS } from '../problems.js'
import Tilt from '../components/Tilt.jsx'
import Radar from '../components/Radar.jsx'

export default function Dashboard() {
  const { user, progress } = useApp(); const nav = useNavigate()
  const [health, setHealth] = useState(null)
  useEffect(() => { api.health().then(setHealth).catch(() => setHealth({ down: true })) }, [])
  const r = readiness(progress.scores), solved = Object.keys(progress.solved).length
  // Adaptive difficulty: weaker algorithm scores get easier problems first.
  const lvl = progress.scores.algorithms < 40 ? 'Easy' : progress.scores.algorithms < 70 ? 'Medium' : 'Hard'
  const todo = PROBLEMS.filter((p) => !progress.solved[p.id])
  const next = todo.find((p) => p.diff === lvl) || todo[0]
  const last = progress.reports[progress.reports.length - 1]

  return (
    <div className="wrap">
      <h1 style={{ fontSize: '2rem' }}>Hi {user.name.split(' ')[0]}, here is where you stand</h1>
      {health?.down && <div className="alert">The backend is not running. Start it with <code>uvicorn main:app --reload</code> in the backend folder.</div>}
      {health && !health.down && !health.llm_configured && <div className="alert">No Groq API key found. Add <code>GROQ_API_KEY</code> to <code>backend/.env</code> and restart the server to enable the AI interview and grading.</div>}
      <div className="grid" style={{ marginBottom: 18 }}>
        <Tilt><div className="pop"><div className="m">Interview readiness</div><div className="big grad-text">{r}%</div><div className="bar" style={{ margin: '14px 0' }}><i style={{ width: r + '%' }} /></div>
          <p className="m">{r === 0 ? 'Finish a coding problem or an interview to get your first score.' : `${solved} of ${PROBLEMS.length} problems solved, ${progress.reports.length} interviews completed.`}</p></div></Tilt>
        <Tilt style={{ textAlign: 'center' }}><div className="pop"><Radar scores={progress.scores} /></div></Tilt>
      </div>
      <div className="grid">
        <Tilt onClick={() => nav('/interview')} style={{ cursor: 'pointer' }}><div className="pop"><div className="feat-ic"><Mic size={22} /></div><h3>Start an AI interview</h3><p className="m">Upload your resume and answer ten questions from Sarah.</p></div></Tilt>
        <Tilt onClick={() => next && nav('/workspace/' + next.id)} style={{ cursor: 'pointer' }}><div className="pop"><div className="feat-ic"><Sparkles size={22} /></div><h3>Recommended next</h3>
          {next ? <p className="m">{next.title} <span className={next.diff}>({next.diff})</span>, picked for your current level.</p> : <p className="m">You solved every problem. Impressive.</p>}</div></Tilt>
        <Tilt onClick={() => nav('/technical')} style={{ cursor: 'pointer' }}><div className="pop"><div className="feat-ic"><Code2 size={22} /></div><h3>Browse all problems</h3><p className="m">Filter by topic and difficulty.</p></div></Tilt>
      </div>
      <div className="grid" style={{ marginTop: 18 }}>
        <Tilt><h3>Latest interview</h3>{last ? <p>{last.role}: <b>{last.verdict}</b> with an overall score of {last.overall}%. <a style={{ cursor: 'pointer' }} onClick={() => nav('/report')}>Read the report</a></p> : <p className="m">No interviews yet.</p>}</Tilt>
        <Tilt><h3>Recent submissions</h3>{progress.submissions.slice(-4).reverse().map((s, i) => <div key={i} className="row" style={{ justifyContent: 'space-between' }}><span>{s.title}</span><b>{s.overall}%</b></div>)}{!progress.submissions.length && <p className="m">No submissions yet.</p>}</Tilt>
      </div>
    </div>
  )
}
