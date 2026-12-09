const AXES = [['algorithms', 'Algorithms'], ['complexity', 'Complexity'], ['communication', 'Communication'], ['star', 'STAR'], ['depth', 'Tech depth']]

export default function Radar({ scores }) {
  const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / AXES.length; return [130 + r * Math.cos(a), 118 + r * Math.sin(a)] }
  const poly = (f) => AXES.map((_, i) => pt(i, 82 * f).map((n) => n.toFixed(1)).join(',')).join(' ')
  const data = AXES.map(([k], i) => pt(i, Math.max(6, (82 * (scores[k] || 0)) / 100)).map((n) => n.toFixed(1)).join(',')).join(' ')
  return (
    <svg viewBox="0 0 260 240" style={{ width: '100%', maxWidth: 340 }} role="img" aria-label="Skill radar chart">
      <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#22d3ee" /></linearGradient></defs>
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={poly(f)} fill="none" stroke="rgba(255,255,255,.12)" />)}
      {AXES.map((_, i) => { const [x, y] = pt(i, 82); return <line key={i} x1="130" y1="118" x2={x} y2={y} stroke="rgba(255,255,255,.08)" /> })}
      <polygon points={data} fill="url(#rg)" fillOpacity=".4" stroke="#22d3ee" strokeWidth="2" strokeLinejoin="round" />
      {AXES.map(([k, l], i) => { const [x, y] = pt(i, 102); return <text key={k} x={x} y={y} fontSize="10.5" fill="#9aa1c9" textAnchor="middle">{l}</text> })}
    </svg>
  )
}
