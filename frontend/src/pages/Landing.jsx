import { useNavigate } from 'react-router-dom'
import { FileText, Code2, Mic } from 'lucide-react'
import Tilt from '../components/Tilt.jsx'

export default function Landing() {
  const nav = useNavigate()
  const F = [
    [FileText, 'Interview built from your resume', 'Upload a PDF. Sarah reads it and asks about your real projects, tools and results.'],
    [Mic, 'Ten adaptive questions', 'Each question reacts to your last answer. Vague answers get a sharper follow-up.'],
    [Code2, 'Code graded like a hiring panel', 'Tests, time complexity, naming and readability are scored, and the AI coach hints without spoiling.'],
  ]
  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <h1>Practice the interview <span className="grad-text">before it counts.</span></h1>
          <p className="m" style={{ fontSize: '1.1rem', maxWidth: 520 }}>Upload your resume and talk to Sarah, an AI recruiter who asks ten questions shaped by your experience. Then solve coding problems and see exactly where you stand.</p>
          <div className="row" style={{ marginTop: 22 }}>
            <button className="btn" onClick={() => nav('/signup')}>Start free practice</button>
            <button className="btn ghost" onClick={() => nav('/login')}>I have an account</button>
          </div>
        </div>
        <div className="scene" aria-hidden="true">
          <div className="shadow-disc" />
          <div className="cube">
            <div className="f f1">Resume</div><div className="f f2">Voice</div><div className="f f3">Code</div>
            <div className="f f4">Score</div><div className="f f5" /><div className="f f6" />
          </div>
        </div>
      </section>
      <div className="grid">
        {F.map(([Icon, t, d]) => (
          <Tilt key={t}><div className="pop"><div className="feat-ic"><Icon size={24} /></div><h3>{t}</h3><p className="m">{d}</p></div></Tilt>
        ))}
      </div>
    </div>
  )
}
