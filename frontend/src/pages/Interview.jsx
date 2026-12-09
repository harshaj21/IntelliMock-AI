import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Mic, MicOff, Send, PhoneOff, FileText } from 'lucide-react'
import { api } from '../api.js'
import { useApp, ema } from '../App.jsx'
import Tilt from '../components/Tilt.jsx'

const SR = window.SpeechRecognition || window.webkitSpeechRecognition
const pickVoice = () => { const v = speechSynthesis.getVoices(); return v.find((x) => /en/i.test(x.lang) && /female|samantha|zira|aria|jenny/i.test(x.name)) || v.find((x) => /^en/i.test(x.lang)) }

export default function Interview() {
  const { update } = useApp(); const nav = useNavigate()
  const [stage, setStage] = useState('setup'), [file, setFile] = useState(null), [drag, setDrag] = useState(false)
  const [profile, setProfile] = useState(null), [role, setRole] = useState('')
  const [sid, setSid] = useState(null), [idx, setIdx] = useState(1), [total, setTotal] = useState(10), [q, setQ] = useState('')
  const [log, setLog] = useState([]), [ans, setAns] = useState(''), [busy, setBusy] = useState(''), [err, setErr] = useState('')
  const [listening, setListening] = useState(false), [speaking, setSpeaking] = useState(false), [camOk, setCamOk] = useState(true)
  const rec = useRef(null), base = useRef(''), vid = useRef(null), stream = useRef(null), logEl = useRef(null)

  useEffect(() => () => { try { speechSynthesis.cancel(); rec.current?.stop() } catch { /* ignore */ } stream.current?.getTracks().forEach((t) => t.stop()) }, [])
  useEffect(() => { logEl.current && (logEl.current.scrollTop = 1e9) }, [log, busy])
  useEffect(() => {
    if (stage !== 'room') return
    navigator.mediaDevices?.getUserMedia({ video: true }).then((s) => { stream.current = s; if (vid.current) vid.current.srcObject = s }).catch(() => setCamOk(false))
  }, [stage])

  const speak = (text) => {
    try {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = pickVoice() || null; u.rate = 1
      u.onstart = () => setSpeaking(true); u.onend = u.onerror = () => setSpeaking(false); speechSynthesis.speak(u)
    } catch { /* speech not available */ }
  }
  const upload = async (f) => {
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.pdf')) { setErr('Please choose a PDF file.'); return }
    setErr(''); setFile(f); setBusy('parse'); setProfile(null)
    try { const p = await api.resume(f); setProfile(p); setRole(p.suggested_role || '') } catch (x) { setErr(x.message); setFile(null) } finally { setBusy('') }
  }
  const begin = async () => {
    setErr(''); setBusy('start')
    try {
      const r = await api.startInterview({ profile, role: role.trim() })
      setSid(r.session_id); setIdx(r.index); setTotal(r.total); setQ(r.question); setLog([{ w: 'SARAH', t: r.question }]); setStage('room'); speak(r.question)
    } catch (x) { setErr(x.message) } finally { setBusy('') }
  }
  const stopMic = () => { try { rec.current?.stop() } catch { /* ignore */ } setListening(false) }
  const toggleMic = () => {
    if (listening) return stopMic()
    if (!SR) { setErr('Voice input needs Chrome or Edge. You can type your answer instead.'); return }
    speechSynthesis.cancel(); base.current = ans
    const r = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true
    r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; setAns((base.current + ' ' + t).trim()) }
    r.onend = () => setListening(false); r.onerror = () => setListening(false)
    rec.current = r; r.start(); setListening(true)
  }
  const finish = async () => {
    setBusy('report')
    try {
      const rep = await api.report({ session_id: sid })
      update((p) => ({ ...p, scores: { ...p.scores, communication: ema(p.scores.communication, rep.communication), star: ema(p.scores.star, rep.star), depth: ema(p.scores.depth, Math.round((rep.technical_depth + rep.resume_alignment) / 2)) }, reports: [...p.reports, rep].slice(-20) }))
      nav('/report')
    } catch (x) { setErr(x.message); setBusy('') }
  }
  const send = async () => {
    const text = ans.trim()
    if (text.split(/\s+/).length < 3) { setErr('Give a fuller answer first: at least a sentence.'); return }
    stopMic(); speechSynthesis.cancel(); setErr(''); setBusy('think'); setAns(''); setLog((l) => [...l, { w: 'YOU', t: text }])
    try {
      const r = await api.answer({ session_id: sid, answer: text })
      setLog((l) => [...l, { w: 'FEEDBACK', scores: r.scores, tip: r.tip }])
      if (r.done) { setLog((l) => [...l, { w: 'SARAH', t: r.reaction }]); speak(r.reaction); setIdx(total + 1); await finish(); return }
      const say = `${r.reaction} ${r.next_question}`.trim()
      setIdx(r.index); setQ(r.next_question); setLog((l) => [...l, { w: 'SARAH', t: say }]); speak(say)
    } catch (x) { setErr(x.message); setLog((l) => l.slice(0, -1)); setAns(text) } finally { setBusy((b) => (b === 'report' ? b : '')) }
  }
  const endEarly = () => { speechSynthesis.cancel(); idx > 1 ? finish() : nav('/dashboard') }

  if (stage === 'setup') return (
    <div className="wrap" style={{ maxWidth: 820 }}>
      <h1 style={{ fontSize: '2rem' }}>Set up your interview</h1>
      <p className="m">Upload your resume (PDF). Sarah will read it and ask {total} questions based on your real experience. She adapts each one to what you just said.</p>
      <label className={'drop' + (drag ? ' on' : '')} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]) }} style={{ display: 'block' }}>
        <input type="file" accept="application/pdf" hidden onChange={(e) => upload(e.target.files[0])} />
        {busy === 'parse' ? <><span className="spin" /><p>Reading your resume…</p></> : <><Upload size={30} /><p><b>{file ? file.name : 'Drop your resume here or click to browse'}</b></p><p className="m">PDF with selectable text, up to 5 MB</p></>}
      </label>
      {err && <div className="alert">{err}</div>}
      {profile && <Tilt style={{ marginTop: 18 }}><div className="pop">
        <div className="row"><FileText size={20} /><h3 style={{ margin: 0 }}>{profile.name || 'Your profile'}</h3></div>
        <p className="m">{profile.headline} {profile.summary}</p>
        <div>{profile.skills?.slice(0, 14).map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        {profile.projects?.slice(0, 3).map((p, i) => <p key={i}><b>{p.name}</b> <span className="m">{p.description}</span></p>)}
        <p><label className="m">Role you are interviewing for</label><input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Frontend Engineer" /></p>
        <button className="btn" onClick={begin} disabled={busy === 'start'}>{busy === 'start' ? <span className="spin" /> : <Mic size={16} />}Start the interview</button>
      </div></Tilt>}
    </div>
  )

  return (
    <div className="wrap">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="chip">Live interview · {role || 'General'}</span>
        <div style={{ flex: 1, maxWidth: 360 }}><div className="m" style={{ fontSize: '.85rem' }}>Question {Math.min(idx, total)} of {total}</div><div className="bar"><i style={{ width: ((Math.min(idx, total) - 1) / total) * 100 + '%' }} /></div></div>
      </div>
      <div className="room">
        <div className="glass" style={{ position: 'relative', paddingBottom: 90 }}>
          <div className="orb-stage" aria-hidden="true"><div className={'orb' + (speaking ? ' speak' : '') + (busy === 'think' ? ' think' : '')}><div className="core" /><div className="ring r1" /><div className="ring r2" /></div></div>
          <div className="m" style={{ textAlign: 'center', marginBottom: 10 }}>Sarah, HR recruiter {speaking && <span className="ok">· speaking</span>}{busy === 'think' && <span> · thinking…</span>}</div>
          <div className="qbox">{busy === 'report' ? <><span className="spin" /> Preparing your report…</> : q}</div>
          <p style={{ marginTop: 14 }}><textarea rows={4} placeholder={listening ? 'Listening… speak your answer' : 'Type your answer or press the mic'} value={ans} onChange={(e) => setAns(e.target.value)} disabled={!!busy} /></p>
          {err && <div className="alert">{err}</div>}
          <div className="row">
            <button className={'btn ' + (listening ? 'warm' : 'ghost')} onClick={toggleMic} disabled={!!busy}>{listening ? <MicOff size={16} /> : <Mic size={16} />}{listening ? 'Stop mic' : 'Use mic'}</button>
            <button className="btn" onClick={send} disabled={!!busy || !ans.trim()}>{busy === 'think' ? <span className="spin" /> : <Send size={16} />}Send answer</button>
            <button className="btn warm" onClick={endEarly} disabled={!!busy} style={{ marginLeft: 'auto' }}><PhoneOff size={16} />{idx > 1 ? 'End and get report' : 'Leave'}</button>
          </div>
          {camOk ? <video ref={vid} className="cam" autoPlay muted playsInline /> : <div className="cam m" style={{ padding: 10, fontSize: '.8rem' }}>Camera off</div>}
        </div>
        <div className="glass"><b>Live transcript</b>
          <div className="log" ref={logEl} style={{ marginTop: 10 }}>
            {log.map((m, i) => m.w === 'FEEDBACK'
              ? <div key={i} className="msg" style={{ background: 'rgba(251,191,36,.08)' }}><b className="m">ANSWER SCORE</b><div className="sc3">{Object.entries(m.scores).map(([k, v]) => <span key={k} className="chip">{k} {v}/10</span>)}</div><div className="m">{m.tip}</div></div>
              : <p key={i} className={'msg' + (m.w === 'YOU' ? ' you' : '')}><b className={m.w === 'SARAH' ? 'ok' : 'm'}>{m.w}</b><br />{m.t}</p>)}
          </div>
        </div>
      </div>
    </div>
  )
}
