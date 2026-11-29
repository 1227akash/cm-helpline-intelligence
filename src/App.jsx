import { useEffect, useMemo, useState } from 'react'
import Lenis from 'lenis'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BellRing,
  CheckCircle2,
  Copy,
  Download,
  Languages,
  MapPin,
  Mic,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react'
import LiquidGlassButton, { LiquidGlassFilter } from './components/LiquidGlassButton'
import MPInteractiveMap from './components/MPInteractiveMap'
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
  const [theme, setTheme] = useState('light')
  const [copiedId, setCopiedId] = useState(null)
  const [listening, setListening] = useState(false)
  const [resetSpins, setResetSpins] = useState(0)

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

  const filteredClusters = useMemo(() => {
    if (selectedDistrict === 'All') return clusters
    return clusters.filter((c) => c.district === selectedDistrict)
  }, [clusters, selectedDistrict])

  const totalRepeats = useMemo(
    () => filteredClusters.reduce((sum, c) => sum + c.repeatCount, 0),
    [filteredClusters]
  )
  const verifiedCount = useMemo(
    () => filteredClusters.filter((c) => c.status === 'Verified').length,
    [filteredClusters]
  )
  const projectedReduction = useMemo(() => {
    if (filteredClusters.length === 0) return 0
    return Math.min(88, Math.round(62 + (verifiedCount / filteredClusters.length) * 26))
  }, [filteredClusters, verifiedCount])
  const avgDetectionHrs = useMemo(() => {
    if (selectedDistrict === 'All') return '4.2'
    const base = filteredClusters[0]?.repeatCount ?? 15
    return (2.1 + (base % 5) * 0.6).toFixed(1)
  }, [selectedDistrict, filteredClusters])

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

  const copyBrief = (c) => {
    const brief = [
      `CM HELPLINE 181 — OFFICER ACTION BRIEF (${c.id})`,
      `Where: ${c.district} (${c.ward}) | Dept: ${c.department}`,
      `Problem (Root Cause): ${c.rootCause}`,
      `Recommended Preventive Action: ${c.preventiveAction}`,
      `Expected Impact: ${c.expectedImpact}`,
    ].join('\n')
    navigator.clipboard?.writeText(brief)
    setCopiedId(c.id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const handleVoiceInput = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      alert(lang === 'hi' ? 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है।' : 'Voice input is not supported in this browser.')
      return
    }
    const recognition = new SR()
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = false
    setListening(true)
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setGrievanceText((prev) => (prev ? `${prev} ${transcript}` : transcript))
      setListening(false)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    recognition.start()
  }

  const exportCSV = () => {
    const headers = ['ID', 'District', 'Ward', 'Department', 'Severity', 'Repeats', 'Status', 'Root Cause', 'Preventive Action']
    const rows = filteredClusters.map((c) => [
      c.id,
      c.district,
      c.ward,
      c.department,
      c.severity,
      c.repeatCount,
      c.status,
      `"${c.rootCause.replace(/"/g, '""')}"`,
      `"${c.preventiveAction.replace(/"/g, '""')}"`,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cm-helpline-181-root-cause-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <LiquidGlassFilter />
      <div className={`ambient-bg theme-${theme}`}>
        <img src="/mp-emblem.jpg" alt="" className="mp-bg-logo" aria-hidden="true" />
      </div>

      <main className={`app-shell theme-${theme}`}>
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

          <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <button
              type="button"
              className={`liquid-pill-toggle ${lang === 'hi' ? 'is-slid' : ''}`}
              aria-label="Toggle language"
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            >
              <span className="liquid-pill-knob">
                <Languages size={15} />
              </span>
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </button>

            <button
              type="button"
              className={`liquid-pill-toggle ${theme === 'dark' ? 'is-slid' : ''}`}
              aria-label="Toggle theme"
              onClick={() => {
                const next = theme === 'dark' ? 'light' : 'dark'
                document.documentElement.setAttribute('data-theme', next)
                document.body.setAttribute('data-theme', next)
                setTheme(next)
              }}
            >
              <span className="liquid-pill-knob">
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </span>
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              className={`liquid-pill-toggle ${!redactEnabled ? 'is-slid' : ''}`}
              aria-label="Toggle PII redaction"
              onClick={() => setRedactEnabled((v) => !v)}
            >
              <span className="liquid-pill-knob">
                <ShieldCheck size={15} />
              </span>
              <span>PII: {redactEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              className="liquid-circle-btn"
              aria-label="Reset filter"
              title={lang === 'hi' ? 'रीसेट करें' : 'Reset filter'}
              onClick={() => {
                setResetSpins((s) => s + 1)
                setSelectedDistrict('All')
                setAnalysis(null)
              }}
            >
              <RefreshCw
                size={16}
                style={{
                  transform: `rotate(${resetSpins * 720}deg)`,
                  transition: 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </button>
          </div>
        </header>

        <div
          className="alert-banner"
          onClick={() => {
            setSelectedDistrict('Bhopal')
            document.getElementById('clusters-section')?.scrollIntoView({ behavior: 'smooth' })
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BellRing size={17} color="#f43f5e" />
            <span>
              <strong>{lang === 'hi' ? 'चेतावनी अलर्ट:' : 'Early-Warning Spike:'}</strong>{' '}
              {lang === 'hi'
                ? 'भोपाल (वार्ड 14) में 48 घंटों में ट्रांसफार्मर शिकायतें +34% बढ़ीं — निवारक कार्रवाई आवश्यक'
                : 'Bhopal (Ward 14) transformer complaints spiked +34% in 48 hrs — Preventive Action Due'}
            </span>
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#f43f5e' }}>
            {lang === 'hi' ? 'क्लस्टर देखें →' : 'Inspect Cluster →'}
          </span>
        </div>

        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi1}</div>
            <div className="kpi-value">{totalRepeats}</div>
            <div className="kpi-sub">{t.kpi1Sub(filteredClusters.length)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi2}</div>
            <div className="kpi-value">{projectedReduction}%</div>
            <div className="kpi-sub">{t.kpi2Sub}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi3}</div>
            <div className="kpi-value">
              {avgDetectionHrs} {lang === 'hi' ? 'घंटे' : 'hrs'}
            </div>
            <div className="kpi-sub">{t.kpi3Sub}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{t.kpi4}</div>
            <div className="kpi-value">
              {filteredClusters.length > 0
                ? Math.round((verifiedCount / filteredClusters.length) * 100)
                : 0}
              %
            </div>
            <div className="kpi-sub">{t.kpi4Sub(verifiedCount, filteredClusters.length)}</div>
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
              maxLength={1000}
              aria-label={t.analyzerTitle}
              placeholder={t.analyzerPlaceholder}
              value={grievanceText}
              onChange={(e) => setGrievanceText(e.target.value)}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <LiquidGlassButton onClick={handleAnalyze}>
                <Sparkles size={16} />
                <span>{t.analyzeBtn}</span>
              </LiquidGlassButton>

              <LiquidGlassButton onClick={handleVoiceInput}>
                <Mic size={16} color={listening ? '#f43f5e' : 'currentColor'} />
                <span>
                  {listening
                    ? lang === 'hi'
                      ? 'सुन रहा हूँ...'
                      : 'Listening...'
                    : lang === 'hi'
                      ? 'बोलकर लिखें (सहमति)'
                      : 'Voice Input'}
                </span>
              </LiquidGlassButton>
            </div>

            {analysis && (
              <div className="result-box" role="status" aria-live="polite">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: 'var(--accent)' }}>
                  <span>{lang === 'hi' ? 'क्लस्टर' : 'Cluster'}: <strong>{analysis.matchedClusterId}</strong> · {analysis.language}</span>
                  <span>{lang === 'hi' ? 'समानता' : 'Near-Duplicate Match'}: <strong>{analysis.confidence}%</strong></span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
                  <strong>{lang === 'hi' ? 'सुरक्षित इनपुट:' : 'Redacted Input:'}</strong> {analysis.cleanedText}
                </div>
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  <strong>{t.deptLabel}</strong> {analysis.department} ({analysis.district})
                </div>
                <div style={{ fontSize: 13, color: '#000000', marginBottom: 6 }}>
                  <strong>{t.rootCauseLabel}</strong> {analysis.rootCause}
                </div>
                <div style={{ fontSize: 13, color: '#000000' }}>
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
                  role="button"
                  tabIndex={0}
                  aria-pressed={selectedDistrict === d.name}
                  onClick={() =>
                    setSelectedDistrict((prev) => (prev === d.name ? 'All' : d.name))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedDistrict((prev) => (prev === d.name ? 'All' : d.name))
                    }
                  }}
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

        {/* DEDICATED SEPARATE MP MAP INTELLIGENCE SECTION */}
        <MPInteractiveMap
          districts={MP_DISTRICTS}
          clusters={clusters}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          lang={lang}
        />

        <section id="clusters-section" className="panel" style={{ marginBottom: 22 }}>
          <div className="panel-header">
            <div className="panel-title">
              <BarChart3 size={18} color="#000000" />
              <span>
                {lang === 'hi'
                  ? 'निवारक कार्रवाई का प्रभाव (पहले बनाम बाद में)'
                  : 'Preventive Impact: Repeat Complaints (Before vs After)'}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {filteredClusters.map((c) => {
              const before = c.repeatCount
              const after =
                c.status === 'Verified'
                  ? Math.max(1, Math.round(before * 0.18))
                  : Math.max(2, Math.round(before * 0.28))
              const maxVal = Math.max(50, before)
              const barStyle = (pct, tone = 'black') => ({
                width: `${pct}%`,
                height: '100%',
                borderRadius: 999,
                background:
                  tone === 'gray'
                    ? 'linear-gradient(90deg, #4b5563 0%, rgba(107, 114, 128, 0.78) 60%, rgba(156, 163, 175, 0.32) 92%, rgba(255, 255, 255, 0.9) 100%)'
                    : 'linear-gradient(90deg, #000000 0%, rgba(17, 24, 39, 0.78) 60%, rgba(17, 24, 39, 0.25) 92%, rgba(255, 255, 255, 0.85) 100%)',
                boxShadow:
                  tone === 'gray'
                    ? 'inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -2px 4px rgba(55, 65, 81, 0.45), 0 0 10px rgba(107, 114, 128, 0.35)'
                    : 'inset 0 2px 3px rgba(255, 255, 255, 0.28), inset 0 -2px 4px rgba(0, 0, 0, 0.6), 0 0 10px rgba(0, 0, 0, 0.35)',
                transition: 'width 0.4s ease',
              })
              return (
                <div key={c.id} className="detail-box" style={{ padding: '14px 16px' }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>
                    {lang === 'hi' ? c.districtHi : c.district} · {c.id}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                    <span style={{ width: 46, color: 'var(--muted)' }}>{lang === 'hi' ? 'पहले' : 'Before'}</span>
                    <div style={{ flex: 1, maxWidth: 160, height: 12, background: 'rgba(0, 0, 0, 0.08)', borderRadius: 999, overflow: 'hidden', padding: 1 }}>
                      <div style={barStyle((before / maxVal) * 100, 'black')} />
                    </div>
                    <strong style={{ color: '#000000' }}>{before}</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 46, color: 'var(--muted)' }}>{lang === 'hi' ? 'बाद में' : 'After'}</span>
                    <div style={{ flex: 1, maxWidth: 160, height: 12, background: 'rgba(0, 0, 0, 0.08)', borderRadius: 999, overflow: 'hidden', padding: 1 }}>
                      <div style={barStyle((after / maxVal) * 100, 'gray')} />
                    </div>
                    <strong style={{ color: '#4b5563' }}>{after}</strong>
                  </div>
                </div>
              )
            })}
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

            <LiquidGlassButton
              style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
              onClick={exportCSV}
            >
              <Download size={14} />
              <span>{lang === 'hi' ? 'CSV रिपोर्ट डाउनलोड' : 'Export CSV'}</span>
            </LiquidGlassButton>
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

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontSize: 12, minWidth: 68 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ember)' }}>
                        {c.repeatCount} {t.repeatsWord}
                      </div>
                      <div style={{ color: 'var(--muted)' }}>{t.trendWord} {c.trend}</div>
                    </div>

                    <LiquidGlassButton
                      style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
                      onClick={() => copyBrief(c)}
                    >
                      <Copy size={14} />
                      <span>
                        {copiedId === c.id
                          ? lang === 'hi'
                            ? 'कॉपी हो गया ✓'
                            : 'Copied ✓'
                          : lang === 'hi'
                            ? 'एक्शन ब्रीफ कॉपी'
                            : 'Copy Brief'}
                      </span>
                    </LiquidGlassButton>

                    <LiquidGlassButton
                      style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
                      onClick={() => cycleStatus(c.id)}
                    >
                      {c.status === 'Verified' ? (
                        <CheckCircle2 size={15} color="#10b981" />
                      ) : (
                        <AlertTriangle size={15} color="#000000" />
                      )}
                      <span>{lang === 'hi' ? STATUS_HI[c.status] : c.status}</span>
                    </LiquidGlassButton>
                  </div>
                </div>

                <div className="cluster-detail-grid">
                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: '#000000', fontWeight: 800 }}>
                      <MapPin size={13} color="#000000" />
                      <span>{lang === 'hi' ? 'कहाँ समस्या है (Where)' : 'Where'}</span>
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
                    <div className="detail-box-label" style={{ color: '#000000', fontWeight: 800 }}>
                      <AlertTriangle size={13} color="#000000" />
                      <span>{lang === 'hi' ? 'समस्या (Problem - Root Cause)' : 'Problem (Root Cause)'}</span>
                    </div>
                    <div>{lang === 'hi' ? c.rootCauseHi : c.rootCause}</div>
                  </div>

                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: '#000000', fontWeight: 800 }}>
                      <CheckCircle2 size={13} color="#000000" />
                      <span>{lang === 'hi' ? 'समाधान (Solution - Preventive Action)' : 'Solution (Preventive Action)'}</span>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      {lang === 'hi' ? c.preventiveActionHi : c.preventiveAction}
                    </div>
                    <div style={{ fontSize: 12, color: '#000000', fontWeight: 700 }}>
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
      </main>
    </>
  )
}
