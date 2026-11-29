import { useEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import { mountEffect } from 'glowdots'
import { quasarDef } from 'glowdots/shapes'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react'
import LiquidGlassButton, { LiquidGlassFilter } from './components/LiquidGlassButton'
import { INITIAL_CLUSTERS, MP_DISTRICTS } from './data/grievances'
import { analyzeGrievance } from './utils/analyzer'

const SAMPLE_INPUTS = [
  'कोलार रोड वार्ड 14 भोपाल में 4 दिन से ट्रांसफार्मर ओवरलोड होकर बार-बार ट्रिप हो रहा है। मेरा नंबर 9826012345 है।',
  'Water pipeline leak near Vijay Nagar Square Indore, very low pressure for 5 days.',
  'पाटन जबलपुर में राशन दुकान पर अंगूठा मैच नहीं हो रहा, बुजुर्गों को राशन नहीं मिल रहा।',
]

export default function App() {
  const bgRef = useRef(null)
  const [clusters, setClusters] = useState(INITIAL_CLUSTERS)
  const [selectedDistrict, setSelectedDistrict] = useState('All')
  const [grievanceText, setGrievanceText] = useState('')
  const [redactEnabled, setRedactEnabled] = useState(true)
  const [analysis, setAnalysis] = useState(null)

  // Mount black-hole glowdots background
  useEffect(() => {
    if (!bgRef.current) return
    const cleanup = mountEffect(quasarDef, bgRef.current, {
      palette: 'ember',
      bloom: 0.55,
      orbit: true,
      orbitZoom: true,
      clickBurst: true,
    })
    return () => {
      if (typeof cleanup === 'function') cleanup()
    }
  }, [])

  // Smooth scrolling via Lenis
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    let rafId
    const raf = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  const totalRepeats = useMemo(
    () => clusters.reduce((sum, c) => sum + c.repeatCount, 0),
    [clusters]
  )
  const verifiedCount = useMemo(
    () => clusters.filter((c) => c.status === 'Verified').length,
    [clusters]
  )

  const filteredClusters = useMemo(() => {
    if (selectedDistrict === 'All') return clusters
    return clusters.filter((c) => c.district === selectedDistrict)
  }, [clusters, selectedDistrict])

  const handleAnalyze = () => {
    if (!grievanceText.trim()) return
    const res = analyzeGrievance(grievanceText, redactEnabled)
    setAnalysis(res)

    setClusters((prev) => {
      const idx = prev.findIndex((c) => c.id === res.matchedClusterId)
      if (idx !== -1) {
        const updated = [...prev]
        updated[idx] = {
          ...updated[idx],
          repeatCount: updated[idx].repeatCount + 1,
          sampleComplaints: [res.cleanedText, ...updated[idx].sampleComplaints.slice(0, 2)],
        }
        return updated
      }
      return [
        {
          id: res.matchedClusterId,
          title: 'Emerging Localized Service Bottleneck',
          department: res.department,
          district: res.district,
          ward: 'Detected Cluster',
          repeatCount: 1,
          uniqueCitizens: 1,
          trend: 'New',
          severity: 'high',
          languages: [res.language],
          rootCause: res.rootCause,
          preventiveAction: res.preventiveAction,
          expectedImpact: 'Early intervention prevents repeat escalation',
          status: 'Recommended',
          sampleComplaints: [res.cleanedText],
        },
        ...prev,
      ]
    })
  }

  const cycleStatus = (id) => {
    const order = ['Recommended', 'In Progress', 'Verified']
    setClusters((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        const next = order[(order.indexOf(c.status) + 1) % order.length]
        return { ...c, status: next }
      })
    )
  }

  return (
    <>
      <LiquidGlassFilter />
      <div ref={bgRef} className="glowdots-bg" />

      <div className="app-shell">
        <header className="topbar">
          <div className="brand">
            <div className="brand-badge">181</div>
            <div>
              <div className="font-display" style={{ fontWeight: 700, fontSize: 16 }}>
                CM Helpline 181 · Root-Cause Intelligence
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Madhya Pradesh Public Service Innovation · Repeat-Complaint Prevention
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LiquidGlassButton onClick={() => setRedactEnabled((v) => !v)}>
              <ShieldCheck size={16} />
              <span>PII Guardrail: {redactEnabled ? 'ON' : 'OFF'}</span>
            </LiquidGlassButton>

            <LiquidGlassButton
              circle
              ariaLabel="Reset filter"
              onClick={() => {
                setSelectedDistrict('All')
                setAnalysis(null)
              }}
            >
              <RefreshCw size={17} />
            </LiquidGlassButton>
          </div>
        </header>

        <section className="hero">
          <div className="hero-tag">
            <Sparkles size={14} />
            <span>AI Root-Cause &amp; Prevention Layer</span>
          </div>
          <h1>Stop Closing Tickets. Fix the Root Cause.</h1>
          <p>
            Moves CM Helpline 181 from ticket-level classification to semantic root-cause clustering,
            district-level hotspot detection, and officer-verified preventive interventions across Hindi &amp; English grievances.
          </p>
        </section>

        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Repeat Grievances Clustered</div>
            <div className="kpi-value">{totalRepeats}</div>
            <div className="kpi-sub">Grouped into {clusters.length} root causes</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Projected Repeat Reduction</div>
            <div className="kpi-value">68%</div>
            <div className="kpi-sub">Via preventive interventions</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Avg. Issue Detection Time</div>
            <div className="kpi-value">4.2 hrs</div>
            <div className="kpi-sub">Down from 14 days manual audit</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Action Closure Rate</div>
            <div className="kpi-value">
              {Math.round((verifiedCount / clusters.length) * 100)}%
            </div>
            <div className="kpi-sub">{verifiedCount} of {clusters.length} verified</div>
          </div>
        </section>

        <section className="main-grid">
          {/* Live Hindi/English Analyzer */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <Activity size={18} color="#38bdf8" />
                <span>Live Hindi / English Grievance Analyzer</span>
              </div>
            </div>

            <div className="chip-row">
              {SAMPLE_INPUTS.map((sample, i) => (
                <button
                  key={i}
                  type="button"
                  className="sample-chip"
                  onClick={() => setGrievanceText(sample)}
                >
                  Sample {i + 1} ({i === 1 ? 'EN' : 'HI'})
                </button>
              ))}
            </div>

            <textarea
              className="grievance-input"
              placeholder="Enter or paste a CM Helpline 181 complaint in Hindi or English (include a phone number to test PII redaction)..."
              value={grievanceText}
              onChange={(e) => setGrievanceText(e.target.value)}
            />

            <LiquidGlassButton onClick={handleAnalyze}>
              <Sparkles size={16} />
              <span>Analyze &amp; Cluster Root Cause</span>
            </LiquidGlassButton>

            {analysis && (
              <div className="result-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: '#7dd3fc' }}>
                  <span>Cluster: <strong>{analysis.matchedClusterId}</strong> · {analysis.language}</span>
                  <span>Confidence: <strong>{analysis.confidence}%</strong></span>
                </div>
                <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 8 }}>
                  <strong>Redacted Input:</strong> {analysis.cleanedText}
                </div>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  <strong>Department:</strong> {analysis.department} ({analysis.district})
                </div>
                <div style={{ fontSize: 13, color: '#fda4af', marginBottom: 6 }}>
                  <strong>Root Cause:</strong> {analysis.rootCause}
                </div>
                <div style={{ fontSize: 13, color: '#6ee7b7' }}>
                  <strong>Preventive Action:</strong> {analysis.preventiveAction}
                </div>
              </div>
            )}
          </div>

          {/* MP Geospatial District Heatmap */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <MapPin size={18} color="#fb923c" />
                <span>MP District Repeat-Complaint Heatmap</span>
              </div>
              {selectedDistrict !== 'All' && (
                <button
                  type="button"
                  className="sample-chip"
                  onClick={() => setSelectedDistrict('All')}
                >
                  Show All
                </button>
              )}
            </div>

            <div className="district-grid">
              {MP_DISTRICTS.map((d) => (
                <div
                  key={d.name}
                  onClick={() =>
                    setSelectedDistrict((prev) => (prev === d.name ? 'All' : d.name))
                  }
                  className={`district-card ${selectedDistrict === d.name ? 'active' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong style={{ fontSize: 14 }}>{d.name}</strong>
                    <span className={`badge ${d.risk}`}>{d.repeatRate}%</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {d.clusters} clusters · {d.topDept}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Root-Cause Clusters & Officer Feedback Loop */}
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Wrench size={18} color="#38bdf8" />
              <span>
                Root-Cause Clusters &amp; Preventive Interventions
                {selectedDistrict !== 'All' ? ` — ${selectedDistrict}` : ''}
              </span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              Click action button to update officer feedback loop
            </span>
          </div>

          <div className="cluster-list">
            {filteredClusters.map((c) => (
              <div key={c.id} className="cluster-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className={`badge ${c.severity}`}>{c.severity}</span>
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>
                        {c.id} · {c.district} ({c.ward})
                      </span>
                    </div>
                    <h3 style={{ fontSize: 16.5 }}>{c.title}</h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'right', fontSize: 12 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: '#fb923c' }}>
                        {c.repeatCount} repeats
                      </div>
                      <div style={{ color: 'var(--muted)' }}>Trend {c.trend}</div>
                    </div>

                    <LiquidGlassButton onClick={() => cycleStatus(c.id)}>
                      {c.status === 'Verified' ? (
                        <CheckCircle2 size={15} color="#34d399" />
                      ) : (
                        <AlertTriangle size={15} color="#fbbf24" />
                      )}
                      <span>{c.status}</span>
                    </LiquidGlassButton>
                  </div>
                </div>

                <div style={{ fontSize: 13.5, color: '#cbd5e1', marginBottom: 6 }}>
                  <strong>Underlying Root Cause:</strong> {c.rootCause}
                </div>
                <div style={{ fontSize: 13.5, color: '#6ee7b7', marginBottom: 8 }}>
                  <strong>Preventive Intervention:</strong> {c.preventiveAction} ({c.expectedImpact})
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Department: {c.department} · Languages: {c.languages.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="guardrail-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} />
            <span>
              <strong>Governance Guardrails Active:</strong> No automated adverse action against complainants or officers · PII auto-redacted · Auditable explainable summaries
            </span>
          </div>
          <span>PromptWars × DevLinkHub · CM Helpline 181</span>
        </footer>
      </div>
    </>
  )
}
