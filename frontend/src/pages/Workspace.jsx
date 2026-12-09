import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Send, Bot } from 'lucide-react'
import { api } from '../api.js'
import { useApp, ema } from '../App.jsx'
import { PROBLEMS, runTests } from '../problems.js'

const fmt = (v) => JSON.stringify(v)

export default function Workspace() {
  const { id } = useParams(); const p = PROBLEMS.find((x) => x.id === +id)
  const { progress, update } = useApp()
  const [code, setCode] = useState(p?.starter || ''), [tab, setTab] = useState('Problem')
  const [res, setRes] = useState(null), [ev, setEv] = useState(null), [busy, setBusy] = useState(''), [err, setErr] = useState('')
  const [chat, setChat] = useState([]), [q, setQ] = useState(''), [left, setLeft] = useState(45 * 60)
  const chatRef = useRef(null)

  useEffect(() => { setCode(p?.starter || ''); setRes(null); setEv(null); setChat([]); setLeft(45 * 60) }, [id])
  useEffect(() => { const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t) }, [id])
  useEffect(() => { chatRef.current && (chatRef.current.scrollTop = 1e9) }, [chat])
  if (!p) return <div className="wrap">Problem not found.</div>

  const run = async () => { setErr(''); setBusy('run'); const r = await runTests(p, code); setBusy(''); if (r.err) { setErr(r.err); setRes(null); return null } setRes(r); return r }
  const submit = async () => {
    const r = await run(); if (!r) return
    setBusy('eval')
    try {
      const passed = r.filter((x) => x.ok).length
      const e = await api.evaluate({ title: p.title, desc: p.desc, code, passed, total: r.length })
      setEv(e)
      update((pr) => ({
        ...pr,
        scores: { ...pr.scores, algorithms: ema(pr.scores.algorithms, e.correctness), complexity: ema(pr.scores.complexity, e.complexity_score) },
        solved: passed === r.length ? { ...pr.solved, [p.id]: 1 } : pr.solved,
        submissions: [...pr.submissions, { id: p.id, title: p.title, overall: e.overall, at: Date.now() }].slice(-50),
      }))
    } catch (x) { setErr(x.message) } finally { setBusy('') }
  }
  const ask = async (question = q) => {
    setChat((c) => [...c, { me: true, t: question || 'Give me a hint' }]); setQ(''); setBusy('hint')
    try { const h = await api.hint({ title: p.title, desc: p.desc, code, question }); setChat((c) => [...c, { t: h.hint, src: h.source }]) }
    catch (x) { setChat((c) => [...c, { t: x.message, bad: true }]) } finally { setBusy('') }
  }
  const mine = progress.submissions.filter((s) => s.id === p.id).reverse()
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0')

  return (
    <div className="wrap">
      <div className="row" style={{ marginBottom: 14 }}><h2 style={{ margin: 0 }}>{p.id}. {p.title}</h2><span className={p.diff}>{p.diff}</span><span className="timer" style={{ marginLeft: 'auto' }}>00:{mm}:{ss}</span></div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))', alignItems: 'start' }}>
        <div className="glass">
          <div>{['Problem', 'Solution', 'Submissions', 'Leaderboard'].map((t) => <span key={t} className={'pill' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</span>)}</div>
          {tab === 'Problem' && <><p>{p.desc}</p><b>Examples</b>{p.tests.slice(0, 3).map(([a, e], i) => <pre key={i}>Input: {fmt(a)}{'\n'}Output: {fmt(e)}</pre>)}</>}
          {tab === 'Solution' && <><p>{p.sol.note}</p><pre>{p.sol.code}</pre></>}
          {tab === 'Submissions' && (mine.length ? mine.map((s, i) => <div key={i} className="row" style={{ justifyContent: 'space-between' }}><span className="m">{new Date(s.at).toLocaleString()}</span><b>{s.overall}%</b></div>) : <p className="m">No submissions for this problem yet.</p>)}
          {tab === 'Leaderboard' && <p className="m">Your best score on this problem: <b>{mine.length ? Math.max(...mine.map((s) => s.overall)) + '%' : 'none yet'}</b>. A global leaderboard arrives with the B2B portal.</p>}
        </div>
        <div>
          <div className="glass" style={{ marginBottom: 18 }}>
            <textarea className="code" spellCheck="false" value={code} onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Tab') { e.preventDefault(); const s = e.target.selectionStart; setCode(code.slice(0, s) + '  ' + code.slice(e.target.selectionEnd)); requestAnimationFrame(() => (e.target.selectionStart = e.target.selectionEnd = s + 2)) } }} />
            <div className="row" style={{ margin: '14px 0' }}>
              <button className="btn ghost" onClick={run} disabled={!!busy}><Play size={16} />Run tests</button>
              <button className="btn ok" onClick={submit} disabled={!!busy}>{busy === 'eval' ? <span className="spin" /> : <Send size={16} />}Submit for AI review</button>
            </div>
            {err && <div className="alert">{err}</div>}
            {res && res.map((x, i) => <div key={i} className={x.ok ? 'ok' : 'er'}>Case {i + 1}: {x.ok ? 'passed' : `failed. Got ${fmt(x.o)}, expected ${fmt(x.e)}`}</div>)}
            {ev && <div className="glass" style={{ marginTop: 14 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>AI rubric score</h3><span className="big grad-text" style={{ fontSize: '2.2rem' }}>{ev.overall}%</span></div>
              <p className="m">Correctness {ev.correctness}% · Complexity {ev.complexity_score}% ({ev.time_complexity}, optimal is {ev.optimal_time}) · Naming {ev.naming_score}% · Readability {ev.readability_score}%</p>
              {ev.strengths?.map((s, i) => <div key={i} className="ok">+ {s}</div>)}{ev.issues?.map((s, i) => <div key={i} className="er">− {s}</div>)}
              {ev.suggestion && <p>{ev.suggestion}</p>}</div>}
          </div>
          <div className="glass">
            <div className="row" style={{ justifyContent: 'space-between' }}><b><Bot size={16} style={{ verticalAlign: -3 }} /> AI coach</b><button className="btn ghost" style={{ padding: '6px 12px' }} onClick={() => ask('')} disabled={busy === 'hint'}>Get a hint</button></div>
            <div className="chat" ref={chatRef}>{chat.length === 0 && <p className="m">Ask for a hint, a debugging nudge or a complexity check. Hints come from a FAISS knowledge base, and the LLM tailors them to your code.</p>}
              {chat.map((m, i) => <p key={i} className={m.me ? 'me' : m.bad ? 'er' : ''}>{m.t}{m.src && <span className="chip" style={{ marginLeft: 8 }}>{m.src}</span>}</p>)}{busy === 'hint' && <span className="spin" />}</div>
            <div className="row" style={{ flexWrap: 'nowrap' }}><input placeholder="Ask the coach" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && q.trim() && ask()} /><button className="btn" onClick={() => q.trim() && ask()}>Send</button></div>
          </div>
        </div>
      </div>
    </div>
  )
}
