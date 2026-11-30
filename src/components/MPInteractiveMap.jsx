import React, { useState, useRef, useEffect } from 'react'
import { MapPin, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'

/**
 * Exact geographic percentage anchors based on the MP state silhouette
 */
export const MP_GEO_LOCATIONS = {
  Gwalior: { x: 42.6, y: 28.5, lat: '26.2183° N', lng: '78.1828° E' },
  Sagar: { x: 48.0, y: 58.0, lat: '23.8388° N', lng: '78.7378° E' },
  Satna: { x: 67.0, y: 49.0, lat: '24.6005° N', lng: '80.8322° E' },
  Rewa: { x: 72.0, y: 51.5, lat: '24.5362° N', lng: '81.3037° E' },
  Bhopal: { x: 37.0, y: 66.0, lat: '23.2599° N', lng: '77.4126° E' },
  Jabalpur: { x: 59.0, y: 68.0, lat: '23.1815° N', lng: '79.9864° E' },
  Ujjain: { x: 23.5, y: 67.0, lat: '23.1765° N', lng: '75.7885° E' },
  Indore: { x: 24.5, y: 74.5, lat: '22.7196° N', lng: '75.8577° E' },
}

export default function MPInteractiveMap({
  districts,
  clusters,
  selectedDistrict,
  onSelectDistrict,
  lang,
}) {
  const [hoveredDistrict, setHoveredDistrict] = useState(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const mapAreaRef = useRef(null)
  const touchStartDistRef = useRef(null)
  const startZoomRef = useRef(1)
  const dragStartRef = useRef(null)
  const didDragRef = useRef(false)

  const clampPan = (x, y, zoom = zoomLevel) => {
    const maxX = Math.max(110, 210 * zoom - 40)
    const maxY = Math.max(85, 150 * zoom - 30)
    return {
      x: Math.min(Math.max(x, -maxX), maxX),
      y: Math.min(Math.max(y, -maxY), maxY),
    }
  }

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5))
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.75))
  const handleResetZoom = () => {
    setZoomLevel(1)
    setPanOffset({ x: 0, y: 0 })
  }

  // Mouse Wheel Zoom
  const handleWheel = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const delta = e.deltaY * -0.002
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 0.75), 2.5))
  }

  // Mouse Click & Drag Pan
  const handleMouseDown = (e) => {
    if (e.button !== 0) return
    dragStartRef.current = {
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y,
    }
    didDragRef.current = false
    setIsDragging(true)
  }

  const handleMouseMove = (e) => {
    if (!isDragging || !dragStartRef.current) return
    const nextX = e.clientX - dragStartRef.current.x
    const nextY = e.clientY - dragStartRef.current.y
    if (Math.abs(nextX - panOffset.x) > 3 || Math.abs(nextY - panOffset.y) > 3) {
      didDragRef.current = true
    }
    setPanOffset(clampPan(nextX, nextY))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    dragStartRef.current = null
  }

  // Touch Pinch-to-Zoom & Drag Pan
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      touchStartDistRef.current = dist
      startZoomRef.current = zoomLevel
    } else if (e.touches.length === 1) {
      dragStartRef.current = {
        x: e.touches[0].clientX - panOffset.x,
        y: e.touches[0].clientY - panOffset.y,
      }
      didDragRef.current = false
      setIsDragging(true)
    }
  }

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && touchStartDistRef.current) {
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const factor = currentDist / touchStartDistRef.current
      const newZoom = Math.min(Math.max(startZoomRef.current * factor, 0.75), 2.5)
      setZoomLevel(newZoom)
    } else if (e.touches.length === 1 && isDragging && dragStartRef.current) {
      didDragRef.current = true
      setPanOffset(
        clampPan(
          e.touches[0].clientX - dragStartRef.current.x,
          e.touches[0].clientY - dragStartRef.current.y
        )
      )
    }
  }

  const handleTouchEnd = () => {
    touchStartDistRef.current = null
    setIsDragging(false)
    dragStartRef.current = null
  }

  useEffect(() => {
    const el = mapAreaRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const getDistrictData = (districtName) => {
    const meta = districts.find((d) => d.name === districtName) || {}
    const relatedClusters = clusters.filter(
      (c) => c.district.toLowerCase() === districtName.toLowerCase()
    )
    const totalRepeats = relatedClusters.reduce((acc, c) => acc + c.repeatCount, 0)
    const preventedEstimate = Math.round(totalRepeats * 0.68)
    return {
      meta,
      clusters: relatedClusters,
      totalRepeats,
      preventedEstimate,
      topCluster: relatedClusters[0] || null,
    }
  }

  const activeDistrictName = hoveredDistrict || (selectedDistrict !== 'All' ? selectedDistrict : null)
  const activeDetail = activeDistrictName ? getDistrictData(activeDistrictName) : null

  return (
    <section id="mp-map-dedicated-section" className="panel" style={{ marginBottom: 30, padding: '14px 18px' }}>
      {/* Compact Header */}
      <div className="panel-header" style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div className="panel-title" style={{ fontSize: 15 }}>
          <MapPin size={17} color="#64748b" />
          <span>
            {lang === 'hi'
              ? 'मध्य प्रदेश भौगोलिक मानचित्र (MP District Intelligence Map)'
              : 'Madhya Pradesh Geographic Intelligence Map'}
          </span>
        </div>

        {/* Controls: Zoom In / Zoom Out / Reset + Show All */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', background: 'var(--glass)', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label={lang === 'hi' ? 'मैप बड़ा करें' : 'Zoom in map'}
              title={lang === 'hi' ? 'बड़ा करें (Zoom In)' : 'Zoom In'}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '5px 8px',
                cursor: 'pointer',
                color: 'var(--fg)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label={lang === 'hi' ? 'मैप छोटा करें' : 'Zoom out map'}
              title={lang === 'hi' ? 'छोटा करें (Zoom Out)' : 'Zoom Out'}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '5px 8px',
                borderLeft: '1px solid var(--border)',
                cursor: 'pointer',
                color: 'var(--fg)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label={lang === 'hi' ? 'मैप ज़ूम रीसेट करें' : 'Reset map zoom'}
              title={lang === 'hi' ? 'रीसेट (Reset Zoom)' : 'Reset Zoom'}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '5px 8px',
                borderLeft: '1px solid var(--border)',
                cursor: 'pointer',
                color: 'var(--fg)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <RotateCcw size={13} />
            </button>
          </div>

          {selectedDistrict !== 'All' && (
            <button
              type="button"
              className="sample-chip"
              onClick={() => onSelectDistrict('All')}
              style={{ padding: '4px 8px', fontSize: 11 }}
            >
              {lang === 'hi' ? 'सभी जिले (All)' : 'Show All'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-bar with legend */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 8, fontSize: 11, color: 'var(--muted)', flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }}></span>
            {lang === 'hi' ? 'गंभीर (>35%)' : 'Critical'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#475569', display: 'inline-block' }}></span>
            {lang === 'hi' ? 'मध्यम' : 'Moderate'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#94a3b8', display: 'inline-block' }}></span>
            {lang === 'hi' ? 'नियंत्रित' : 'Controlled'}
          </span>
          <span style={{ marginLeft: 4, fontWeight: 600 }}>{Math.round(zoomLevel * 100)}%</span>
        </div>
      </div>

      {/* Interactive Mouse & Touch Area Container */}
      <div
        ref={mapAreaRef}
        className="map-canvas-wrapper"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          position: 'relative',
          width: '100%',
          height: 300,
          background: 'linear-gradient(135deg, rgba(100,116,139,0.04) 0%, rgba(148,163,184,0.06) 100%)',
          borderRadius: 12,
          border: '1px solid var(--border)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          userSelect: 'none',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
      >
        {/* Zoomable Container with combined Scale & Pan */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 420,
            aspectRatio: '408 / 312',
            margin: '0 auto',
            transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${zoomLevel})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          {/* Subtle Classic Gray Map Silhouette */}
          <img
            src="/mp-silhouette-gray.png"
            alt="Madhya Pradesh Map Silhouette"
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: 0.85,
              filter: 'drop-shadow(0 4px 10px rgba(100, 116, 139, 0.2))',
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />

          {/* District Glowing Nodes */}
          {districts.map((d) => {
            const loc = MP_GEO_LOCATIONS[d.name] || { x: 50, y: 50 }
            const isSelected = selectedDistrict === d.name
            const isAll = selectedDistrict === 'All'
            const shouldGlow = isSelected || isAll
            const isHovered = hoveredDistrict === d.name

            // Glow color by severity
            const glowColor = d.repeatRate > 35 ? '#ffffff' : d.repeatRate >= 20 ? '#e2e8f0' : '#f8fafc'
            const haloColor = d.repeatRate > 35 ? '#ef4444' : d.repeatRate >= 20 ? '#475569' : '#94a3b8'

            return (
              <div
                key={d.name}
                role="button"
                tabIndex={0}
                aria-label={`District ${d.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (didDragRef.current) return
                  onSelectDistrict(selectedDistrict === d.name ? 'All' : d.name)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    onSelectDistrict(selectedDistrict === d.name ? 'All' : d.name)
                  }
                }}
                onMouseEnter={() => setHoveredDistrict(d.name)}
                onMouseLeave={() => setHoveredDistrict(null)}
                style={{
                  position: 'absolute',
                  left: `${loc.x}%`,
                  top: `${loc.y}%`,
                  transform: 'translate(-50%, -50%)',
                  padding: 6,
                  cursor: 'pointer',
                  zIndex: isHovered || isSelected ? 30 : 20,
                  outline: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {/* Glowing Wave Ring */}
                {shouldGlow && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: isSelected ? 28 : 20,
                      height: isSelected ? 28 : 20,
                      borderRadius: '50%',
                      background: haloColor,
                      opacity: 0.7,
                      animation: 'mapPulse 1.8s infinite ease-out',
                      pointerEvents: 'none',
                    }}
                  />
                )}

                {/* Central Solid Glow Dot */}
                <span
                  style={{
                    width: isHovered || isSelected ? 11 : 8,
                    height: isHovered || isSelected ? 11 : 8,
                    borderRadius: '50%',
                    background: glowColor,
                    border: `2px solid ${haloColor}`,
                    boxShadow: `0 0 10px 2px ${haloColor}`,
                    transition: 'all 0.2s ease',
                    display: 'block',
                    pointerEvents: 'none',
                  }}
                />

                {/* District Label */}
                <span
                  style={{
                    marginTop: 2,
                    padding: '1px 5px',
                    borderRadius: 4,
                    background: isSelected ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.92)',
                    color: isSelected ? '#ffffff' : '#0f172a',
                    fontSize: 9.5,
                    fontWeight: 700,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                  }}
                >
                  {lang === 'hi' ? d.nameHi : d.name}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Non-Overlapping District Detail Card Below Map (Shows on Hover or Click) */}
      {activeDetail && activeDetail.meta && (
        <div
          className="map-hover-card"
          style={{
            marginTop: 12,
            background: 'var(--card-inner)',
            border: '1px solid var(--card-border)',
            borderRadius: 12,
            padding: '12px 16px',
            animation: 'fadeIn 0.15s ease-in-out',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: 14 }}>
                {lang === 'hi' ? activeDetail.meta.nameHi : activeDetail.meta.name}
              </strong>
              <span className={`badge ${activeDetail.meta.risk}`} style={{ fontSize: 10, padding: '2px 6px' }}>
                {activeDetail.meta.repeatRate}% {lang === 'hi' ? 'दोहराव' : 'Repeats'}
              </span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)' }}>
              🛡️ -68% {lang === 'hi' ? 'रोकथाम' : 'Prevented'}
            </span>
          </div>

          {/* Graphic Bar */}
          <div style={{ background: 'rgba(148, 163, 184, 0.1)', borderRadius: 6, padding: '6px 10px', marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
              <span>{lang === 'hi' ? 'निवारक प्रभाव:' : 'Preventive Impact:'}</span>
              <strong style={{ color: 'var(--text)' }}>
                {activeDetail.preventedEstimate} {lang === 'hi' ? 'शिकायतें रुकेंगी' : 'Escalations Stopped'}
              </strong>
            </div>
            <div style={{ height: 8, background: 'rgba(148, 163, 184, 0.18)', borderRadius: 999, overflow: 'hidden', display: 'flex' }}>
              <div style={{ width: '68%', background: 'linear-gradient(90deg, #475569 0%, rgba(100, 116, 139, 0.8) 65%, rgba(148, 163, 184, 0.4) 100%)', borderRadius: 999 }} />
              <div style={{ width: '32%', background: 'rgba(148, 163, 184, 0.35)' }} />
            </div>
          </div>

          {/* Root Cause & Preventive Action */}
          {activeDetail.topCluster && (
            <div style={{ fontSize: 11, lineHeight: 1.4 }}>
              <div style={{ color: 'var(--muted)', marginBottom: 2 }}>
                <strong style={{ color: 'var(--text)', fontWeight: 800 }}>{lang === 'hi' ? 'जड़ (Problem - Root Cause): ' : 'Problem (Root Cause): '}</strong>
                {lang === 'hi' ? activeDetail.topCluster.rootCauseHi : activeDetail.topCluster.rootCause}
              </div>
              <div style={{ color: 'var(--text)', fontWeight: 700 }}>
                <strong style={{ fontWeight: 800 }}>{lang === 'hi' ? 'उपाय (Solution - Preventive Action): ' : 'Solution (Preventive Action): '}</strong>
                {lang === 'hi' ? activeDetail.topCluster.preventiveActionHi : activeDetail.topCluster.preventiveAction}
              </div>
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes mapPulse {
          0% {
            transform: translate(-50%, -50%) scale(0.6);
            opacity: 0.8;
          }
          70% {
            transform: translate(-50%, -50%) scale(1.6);
            opacity: 0;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.6);
            opacity: 0;
          }
        }
      `}</style>
    </section>
  )
}
