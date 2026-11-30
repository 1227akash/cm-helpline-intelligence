import React, { useState } from 'react'

/**
 * Generates deterministic 12-week complaint trend data (W1-W12)
 * scaled to the cluster's repeatCount.
 */
function buildWeeklySeries(repeatCount, id) {
  const seed = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const base = Math.max(4, Math.round(repeatCount * 0.45))
  const weights = [0.78, 0.42, 0.38, 0.35, 0.85, 0.46, 0.41, 0.44, 0.92, 0.52, 0.48, 0.45]
  return weights.map((w, idx) => {
    const jitter = ((seed + idx * 7) % 5) - 2
    return {
      week: `W${idx + 1}`,
      count: Math.max(1, Math.round(base * w + jitter)),
    }
  })
}

export default function ClusterTrendChart({ cluster, lang }) {
  const series = buildWeeklySeries(cluster.repeatCount, cluster.id)
  const [activeIdx, setActiveIdx] = useState(5) // Default highlight W6

  const width = 560
  const height = 150
  const padL = 32
  const padR = 16
  const padT = 18
  const padB = 26
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const maxVal = Math.max(10, ...series.map((d) => d.count))
  const points = series.map((d, i) => ({
    ...d,
    x: padL + (i / (series.length - 1)) * plotW,
    y: padT + plotH - (d.count / maxVal) * plotH,
  }))

  // Smooth cubic Bezier path through all 12 points
  const pathD = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.y}`
    const prev = arr[i - 1]
    const cx = (prev.x + pt.x) / 2
    return `${acc} C ${cx},${prev.y} ${cx},${pt.y} ${pt.x},${pt.y}`
  }, '')

  const areaD = `${pathD} L ${points[points.length - 1].x},${padT + plotH} L ${points[0].x},${padT + plotH} Z`
  const active = points[activeIdx] || points[0]

  const handlePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const relX = ((clientX - rect.left) / rect.width) * width
    let closest = 0
    let minDist = Infinity
    points.forEach((p, idx) => {
      const dist = Math.abs(p.x - relX)
      if (dist < minDist) {
        minDist = dist
        closest = idx
      }
    })
    setActiveIdx(closest)
  }

  return (
    <div
      style={{
        marginTop: 12,
        padding: '14px 16px',
        borderRadius: 14,
        background: 'var(--card)',
        border: '1px solid var(--card-border)',
        animation: 'fadeIn 0.2s ease-out',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
        <strong style={{ fontSize: 13 }}>
          {lang === 'hi' ? '12-सप्ताह शिकायत रुझान (W1–W12)' : '12-Week Complaint Trend (W1–W12)'}
        </strong>
        <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700 }}>
          {active.week} · {lang === 'hi' ? 'शिकायतें:' : 'Complaints:'} {active.count}
        </span>
      </div>

      <div style={{ position: 'relative', width: '100%' }}>
        {/* Smoothly animated floating popup at the active point */}
        <div
          style={{
            position: 'absolute',
            left: `${(active.x / width) * 100}%`,
            top: `${(active.y / height) * 100}%`,
            transform:
              activeIdx >= 9
                ? 'translate(calc(-100% - 10px), -50%)'
                : 'translate(12px, -50%)',
            padding: '6px 10px',
            borderRadius: 10,
            background: 'var(--card)',
            border: '1px solid var(--card-border)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.16)',
            pointerEvents: 'none',
            zIndex: 5,
            whiteSpace: 'nowrap',
            transition:
              'left 0.22s cubic-bezier(0.22, 1, 0.36, 1), top 0.22s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s ease',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)' }}>
            {active.week}
          </div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)' }}>
            {lang === 'hi' ? 'शिकायतें:' : 'Complaints:'} {active.count}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`12-week complaint trend chart for ${cluster.id}`}
          style={{ width: '100%', height: 'auto', display: 'block', touchAction: 'pan-y', cursor: 'crosshair' }}
          onMouseMove={handlePointer}
          onTouchStart={handlePointer}
          onTouchMove={handlePointer}
        >
          <defs>
            <linearGradient id={`trend-fill-${cluster.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal grid lines */}
          {[0, 0.5, 1].map((t, idx) => {
            const y = padT + plotH * (1 - t)
            const label = Math.round(maxVal * t)
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="var(--card-border)" strokeWidth="1" />
                <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="var(--muted)">
                  {label}
                </text>
              </g>
            )
          })}

          {/* Area fill & glowing spline */}
          <path d={areaD} fill={`url(#trend-fill-${cluster.id})`} />
          <path
            d={pathD}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Vertical guide line at active week */}
          <line
            x1={active.x}
            y1={padT}
            x2={active.x}
            y2={padT + plotH}
            stroke="var(--accent)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.65"
          />

          {/* Active glowing dot */}
          <circle
            cx={active.x}
            cy={active.y}
            r="5"
            fill="var(--accent)"
            stroke="#ffffff"
            strokeWidth="2"
            style={{ filter: 'drop-shadow(0 0 6px var(--accent))' }}
          />

          {/* Week labels W1-W12 */}
          {points.map((p, i) => (
            <text
              key={p.week}
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="9"
              fontWeight={i === activeIdx ? '700' : '500'}
              fill={i === activeIdx ? 'var(--accent)' : 'var(--muted)'}
            >
              {p.week}
            </text>
          ))}
        </svg>
      </div>
    </div>
  )
}
