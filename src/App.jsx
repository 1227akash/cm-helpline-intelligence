import { useEffect, useMemo, useState } from 'react'
import Lenis from 'lenis'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Languages,
  MapPin,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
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

const STATUS_HI = {
  Recommended: 'अनुशंसित',
  'In Progress': 'प्रगति पर',
  Verified: 'सत्यापित',
}

const SEVERITY_HI = {
  critical: 'अति गंभीर',
  high: 'उच्च',
  medium: 'मध्यम',
  low: 'सामान्य',
}

const UI_TEXT = {
  en: {
    brandTitle: 'CM Helpline 181 · Root-Cause Intelligence',
    brandSub: 'Madhya Pradesh Public Service Innovation · Repeat-Complaint Prevention',
    heroTag: 'AI Root-Cause & Prevention Layer',
    heroTitle: 'Stop Closing Tickets. Fix the Root Cause.',
    heroDesc:
      'Moves CM Helpline 181 from ticket-level classification to semantic root-cause clustering, district-level hotspot detection, and officer-verified preventive interventions across Hindi & English grievances.',
    kpi1: 'Repeat Grievances Clustered',
    kpi1Sub: (n) => `Grouped into ${n} root causes`,
    kpi2: 'Projected Repeat Reduction',
    kpi2Sub: 'Via preventive interventions',
    kpi3: 'Avg. Issue Detection Time',
    kpi3Val: '4.2 hrs',
    kpi3Sub: 'Down from 14 days manual audit',
    kpi4: 'Action Closure Rate',
    kpi4Sub: (v, total) => `${v} of ${total} verified`,
    analyzerTitle: 'Live Hindi / English Grievance Analyzer',
    analyzerPlaceholder:
      'Enter or paste a CM Helpline 181 complaint in Hindi or English (include a phone number to test PII redaction)...',
    analyzeBtn: 'Analyze & Cluster Root Cause',
    heatmapTitle: 'MP District Repeat-Complaint Heatmap',
    showAll: 'Show All',
    clustersWord: 'clusters',
    clustersTitle: 'Root-Cause Clusters & Preventive Interventions',
    repeatsWord: 'repeats',
    trendWord: 'Trend',
    rootCauseLabel: 'Underlying Root Cause:',
    preventiveLabel: 'Preventive Intervention:',
    deptLabel: 'Department:',
    langLabel: 'Languages:',
    guardrail:
      'Governance Guardrails Active: No automated adverse action against complainants or officers · PII auto-redacted · Auditable explainable summaries',
  },
  hi: {
    brandTitle: 'सीएम हेल्पलाइन 181 · मूल-कारण बुद्धिमत्ता',
    brandSub: 'मध्य प्रदेश लोक सेवा नवाचार · दोहराव-शिकायत रोकथाम',
    heroTag: 'AI मूल-कारण और रोकथाम प्रणाली',
    heroTitle: 'सिर्फ टिकट बंद न करें, असली जड़ ठीक करें।',
    heroDesc:
      'सीएम हेल्पलाइन 181 को सामान्य शिकायत वर्गीकरण से आगे बढ़ाकर हिंदी और अंग्रेजी शिकायतों में मूल-कारण क्लस्टरिंग, जिला-स्तरीय हॉटस्पॉट पहचान और निवारक कार्रवाई से जोड़ता है।',
    kpi1: 'क्लस्टर की गई दोहराव शिकायतें',
    kpi1Sub: (n) => `${n} मूल कारणों में समूहीकृत`,
    kpi2: 'अनुमानित दोहराव कमी',
    kpi2Sub: 'निवारक कार्रवाई के माध्यम से',
    kpi3: 'औसत समस्या पहचान समय',
    kpi3Val: '4.2 घंटे',
    kpi3Sub: '14 दिनों के मैनुअल ऑडिट से कम',
    kpi4: 'कार्रवाई पूर्णता दर',
    kpi4Sub: (v, total) => `${total} में से ${v} सत्यापित`,
    analyzerTitle: 'लाइव हिंदी / अंग्रेजी शिकायत विश्लेषक',
    analyzerPlaceholder:
      'हिंदी या अंग्रेजी में सीएम हेल्पलाइन 181 की शिकायत लिखें (PII सुरक्षा जांचने के लिए फ़ोन नंबर भी लिख सकते हैं)...',
    analyzeBtn: 'विश्लेषण करें और मूल कारण खोजें',
    heatmapTitle: 'म.प्र. जिला दोहराव-शिकायत हीटमैप',
    showAll: 'सभी दिखाएं',
    clustersWord: 'क्लस्टर',
    clustersTitle: 'मूल-कारण क्लस्टर और निवारक कार्रवाई',
    repeatsWord: 'दोहराव',
    trendWord: 'रुझान',
    rootCauseLabel: 'असली मूल कारण:',
    preventiveLabel: 'निवारक कार्रवाई:',
    deptLabel: 'विभाग:',
    langLabel: 'भाषाएं:',
    guardrail:
      'सुरक्षा नियम सक्रिय: शिकायतकर्ता या अधिकारी के खिलाफ कोई स्वचालित दंडात्मक कार्रवाई नहीं · व्यक्तिगत जानकारी स्वतः छिपाई गई',
  },
}

export default function App() {
  const [clusters, setClusters] = useState(INITIAL_CLUSTERS)
  const [selectedDistrict, setSelectedDistrict] = useState('All')
  const [grievanceText, setGrievanceText] = useState('')
  const [redactEnabled, setRedactEnabled] = useState(true)
  const [analysis, setAnalysis] = useState(null)
  const [lang, setLang] = useState('en')
  const [theme, setTheme] = useState('dark')

  const t = UI_TEXT[lang]

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.body.setAttribute('data-theme', theme)
  }, [theme])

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
          titleHi: 'उभरती हुई स्थानीय सेवा समस्या',
          department: res.department,
          departmentHi: res.department,
          district: res.district,
          districtHi: res.district,
          ward: 'Detected Cluster',
          wardHi: 'पहचाना गया क्लस्टर',
          repeatCount: 1,
          uniqueCitizens: 1,
          trend: 'New',
          severity: 'high',
          languages: [res.language],
          rootCause: res.rootCause,
          rootCauseHi: res.rootCause,
          preventiveAction: res.preventiveAction,
          preventiveActionHi: res.preventiveAction,
          expectedImpact: 'Early intervention prevents repeat escalation',
          expectedImpactHi: 'प्रारंभिक कार्रवाई से दोहराव रुकेगा',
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
      <div className={`ambient-bg theme-${theme}`} />

      <div className={`app-shell theme-${theme}`}>
        <header className="topbar">
          <div className="brand">
            <div className="brand-badge">181</div>
            <div>
              <div className="font-display" style={{ fontWeight: 700, fontSize: 16 }}>
                {t.brandTitle}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {t.brandSub}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <LiquidGlassButton
              style={{ minWidth: 96 }}
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            >
              <Languages size={16} />
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </LiquidGlassButton>

            <LiquidGlassButton
              style={{ minWidth: 92 }}
              ariaLabel="Toggle theme"
              onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </LiquidGlassButton>

            <LiquidGlassButton onClick={() => setRedactEnabled((v) => !v)}>
              <ShieldCheck size={16} />
              <span>PII: {redactEnabled ? 'ON' : 'OFF'}</span>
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
            <span>{t.heroTag}</span>
          </div>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroDesc}</p>
        </section>

        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi1}</div>
            <div className="kpi-value">{totalRepeats}</div>
            <div className="kpi-sub">{t.kpi1Sub(clusters.length)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi2}</div>
            <div className="kpi-value">68%</div>
            <div className="kpi-sub">{t.kpi2Sub}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi3}</div>
            <div className="kpi-value">{t.kpi3Val}</div>
            <div className="kpi-sub">{t.kpi3Sub}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi4}</div>
            <div className="kpi-value">
              {Math.round((verifiedCount / clusters.length) * 100)}%
            </div>
            <div className="kpi-sub">{t.kpi4Sub(verifiedCount, clusters.length)}</div>
          </div>
        </section>

        <section className="main-grid">
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <Activity size={18} color="var(--accent)" />
                <span>{t.analyzerTitle}</span>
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
                  {lang === 'hi' ? `उदाहरण ${i + 1}` : `Sample ${i + 1}`} ({i === 1 ? 'EN' : 'HI'})
                </button>
              ))}
            </div>

            <textarea
              className="grievance-input"
              placeholder={t.analyzerPlaceholder}
              value={grievanceText}
              onChange={(e) => setGrievanceText(e.target.value)}
            />

            <LiquidGlassButton onClick={handleAnalyze}>
              <Sparkles size={16} />
              <span>{t.analyzeBtn}</span>
            </LiquidGlassButton>

            {analysis && (
              <div className="result-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: 'var(--accent)' }}>
                  <span>{lang === 'hi' ? 'क्लस्टर' : 'Cluster'}: <strong>{analysis.matchedClusterId}</strong> · {analysis.language}</span>
                  <span>{lang === 'hi' ? 'विश्वास' : 'Confidence'}: <strong>{analysis.confidence}%</strong></span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                  <strong>{lang === 'hi' ? 'सुरक्षित इनपुट:' : 'Redacted Input:'}</strong> {analysis.cleanedText}
                </div>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  <strong>{t.deptLabel}</strong> {analysis.department} ({analysis.district})
                </div>
                <div style={{ fontSize: 13, color: '#e11d48', marginBottom: 6 }}>
                  <strong>{t.rootCauseLabel}</strong> {analysis.rootCause}
                </div>
                <div style={{ fontSize: 13, color: '#059669' }}>
                  <strong>{t.preventiveLabel}</strong> {analysis.preventiveAction}
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <MapPin size={18} color="var(--ember)" />
                <span>{t.heatmapTitle}</span>
              </div>
              {selectedDistrict !== 'All' && (
                <button
                  type="button"
                  className="sample-chip"
                  onClick={() => setSelectedDistrict('All')}
                >
                  {t.showAll}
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
                    <strong style={{ fontSize: 14 }}>{lang === 'hi' ? d.nameHi : d.name}</strong>
                    <span className={`badge ${d.risk}`}>{d.repeatRate}%</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {d.clusters} {t.clustersWord} · {lang === 'hi' ? d.topDeptHi : d.topDept}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Wrench size={18} color="var(--accent)" />
              <span>
                {t.clustersTitle}
                {selectedDistrict !== 'All' ? ` — ${selectedDistrict}` : ''}
              </span>
            </div>
          </div>

          <div className="cluster-list">
            {filteredClusters.map((c) => (
              <div key={c.id} className="cluster-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className={`badge ${c.severity}`}>
                        {lang === 'hi' ? SEVERITY_HI[c.severity] : c.severity}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {c.id} · {lang === 'hi' ? c.districtHi : c.district} ({lang === 'hi' ? c.wardHi : c.ward})
                      </span>
                    </div>
                    <h3 style={{ fontSize: 16.5 }}>{lang === 'hi' ? c.titleHi : c.title}</h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'right', fontSize: 12 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ember)' }}>
                        {c.repeatCount} {t.repeatsWord}
                      </div>
                      <div style={{ color: 'var(--muted)' }}>{t.trendWord} {c.trend}</div>
                    </div>

                    <LiquidGlassButton onClick={() => cycleStatus(c.id)}>
                      {c.status === 'Verified' ? (
                        <CheckCircle2 size={15} color="#10b981" />
                      ) : (
                        <AlertTriangle size={15} color="#f59e0b" />
                      )}
                      <span>{lang === 'hi' ? STATUS_HI[c.status] : c.status}</span>
                    </LiquidGlassButton>
                  </div>
                </div>

                <div className="cluster-detail-grid">
                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: 'var(--ember)' }}>
                      <MapPin size={13} />
                      <span>{lang === 'hi' ? 'कहाँ समस्या है' : 'Where'}</span>
                    </div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      {lang === 'hi' ? c.districtHi : c.district}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                      {lang === 'hi' ? c.wardHi : c.ward}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {lang === 'hi' ? c.departmentHi : c.department}
                    </div>
                  </div>

                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: '#f43f5e' }}>
                      <AlertTriangle size={13} />
                      <span>{lang === 'hi' ? 'असली समस्या (Root Cause)' : 'Problem (Root Cause)'}</span>
                    </div>
                    <div>{lang === 'hi' ? c.rootCauseHi : c.rootCause}</div>
                  </div>

                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: '#10b981' }}>
                      <CheckCircle2 size={13} />
                      <span>{lang === 'hi' ? 'समाधान (Preventive Action)' : 'Solution (Preventive Action)'}</span>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      {lang === 'hi' ? c.preventiveActionHi : c.preventiveAction}
                    </div>
                    <div style={{ fontSize: 12, color: '#10b981', fontWeight: 600 }}>
                      {lang === 'hi' ? c.expectedImpactHi : c.expectedImpact}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="guardrail-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} />
            <span>{t.guardrail}</span>
          </div>
          <span>PromptWars × DevLinkHub · CM Helpline 181</span>
        </footer>
      </div>
    </>
  )
}
