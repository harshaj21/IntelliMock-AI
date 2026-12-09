import { useRef } from 'react'

// Glass card that tilts in 3D toward the cursor.
export default function Tilt({ children, className = '', max = 7, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${-y * max}deg`); el.style.setProperty('--ry', `${x * max}deg`)
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`); el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
  }
  const leave = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }
  return <div ref={ref} className={`glass tilt ${className}`} onMouseMove={move} onMouseLeave={leave} {...rest}>{children}</div>
}
