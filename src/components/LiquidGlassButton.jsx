import { useRef } from 'react'

export function LiquidGlassFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
      <defs>
        <filter id="liquid-glass" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.02"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="24"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}

export default function LiquidGlassButton({
  children,
  onClick,
  circle = false,
  className = '',
  style,
  type = 'button',
  ariaLabel,
}) {
  const btnRef = useRef(null)
  const glowRef = useRef(null)

  const handlePointerDown = (e) => {
    const btn = btnRef.current
    const glow = glowRef.current
    if (!btn || !glow) return

    const rect = btn.getBoundingClientRect()
    const x = (e.clientX ?? rect.left + rect.width / 2) - rect.left
    const y = (e.clientY ?? rect.top + rect.height / 2) - rect.top

    btn.style.setProperty('--tx', `${x}px`)
    btn.style.setProperty('--ty', `${y}px`)
    btn.classList.add('is-pressed')

    glow.classList.remove('animate')
    void glow.offsetWidth
    glow.classList.add('animate')
  }

  const handleRelease = () => {
    btnRef.current?.classList.remove('is-pressed')
  }

  return (
    <button
      ref={btnRef}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handleRelease}
      onPointerLeave={handleRelease}
      onPointerCancel={handleRelease}
      style={style}
      className={`glass-btn ${circle ? 'glass-circle' : ''} ${className}`}
    >
      <span ref={glowRef} className="surface-glow" />
      <span className="glass-btn-content">{children}</span>
    </button>
  )
}
