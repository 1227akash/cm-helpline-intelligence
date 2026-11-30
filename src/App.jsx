import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import Lenis from 'lenis'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BellRing,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Languages,
  MapPin,
  Mic,
  Moon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react'
import LiquidGlassButton, { LiquidGlassFilter } from './components/LiquidGlassButton'
const MPInteractiveMap = lazy(() => import('./components/MPInteractiveMap'))
const ClusterTrendChart = lazy(() => import('./components/ClusterTrendChart'))
import { INITIAL_CLUSTERS, MP_DISTRICTS } from './data/grievances'
import { analyzeGrievance, sanitizeCsvCell } from './utils/analyzer'

const PROBLEM_CATEGORIES = [
  { id: 'All', label: 'All problems', labelHi: 'सभी समस्याएं', keys: [] },
  { id: 'water', label: 'Drinking water', labelHi: 'पेयजल', keys: ['water', 'pipeline', 'handpump', 'borewell', 'tanker', 'nal', 'phe'] },
  { id: 'power', label: 'Power & transformers', labelHi: 'बिजली व ट्रांसफार्मर', keys: ['transformer', 'voltage', 'power', 'feeder', 'bijli', 'energy'] },
  { id: 'ration', label: 'PDS Ration', labelHi: 'राशन व e-KYC', keys: ['ration', 'kyc', 'biometric', 'fps', 'food'] },
  { id: 'roads', label: 'Roads & drainage', labelHi: 'सड़क व नाली', keys: ['road', 'pothole', 'drain', 'siltation', 'waterlogging', 'paver'] },
  { id: 'lights', label: 'Streetlights', labelHi: 'स्ट्रीट लाइट', keys: ['streetlight', 'light'] },
  { id: 'sanitation', label: 'Sanitation', labelHi: 'स्वच्छता व सीवर', keys: ['sewer', 'garbage', 'sanitation', 'dust', 'sweeping', 'cattle'] },
  { id: 'health', label: 'Public health', labelHi: 'स्वास्थ्य सेवा', keys: ['doctor', 'hospital', 'phc', 'opd', 'health'] },
  { id: 'certs', label: 'Certificates & Revenue', labelHi: 'प्रमाण-पत्र व राजस्व', keys: ['certificate', 'caste', 'income', 'birth', 'khasra', 'land', 'tax', 'scholarship', 'awas'] },
]

const SAMPLE_INPUTS = [
  'कोलार रोड वार्ड 14 भोपाल में 4 दिन से ट्रांसफार्मर ओवरलोड होकर बार-बार ट्रिप हो रहा है। मेरा नंबर 9826012345 है।',
  'Water pipeline leak near Vijay Nagar Square Indore, very low pressure for 5 days.',
  'लश्कर वार्ड 22 ग्वालियर में नाली जाम होने से सड़क पर पानी भर रहा है।',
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
  const [selectedProblem, setSelectedProblem] = useState('All')
  const [grievanceText, setGrievanceText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [lang, setLang] = useState('en')
  const [theme, setTheme] = useState('light')
  const [copiedId, setCopiedId] = useState(null)
  const [listening, setListening] = useState(false)
  const [resetSpins, setResetSpins] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [contactOpen, setContactOpen] = useState(false)
  const [showAllClusters, setShowAllClusters] = useState(false)
  const [showAllImpact, setShowAllImpact] = useState(false)
  const [expandedClusterId, setExpandedClusterId] = useState(null)
  const [trendClusterId, setTrendClusterId] = useState(null)
  const [clusterIdQuery, setClusterIdQuery] = useState('')

  const t = UI_TEXT[lang]

  useEffect(() => {
    setSelectedProblem('All')
  }, [selectedDistrict])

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

  const liveDistricts = useMemo(() => {
    return MP_DISTRICTS.map((d) => {
      const distClusters = clusters.filter(
        (c) => c.district.toLowerCase() === d.name.toLowerCase()
      )
      const initialClusters = INITIAL_CLUSTERS.filter(
        (c) => c.district.toLowerCase() === d.name.toLowerCase()
      )
      const extraRepeats =
        distClusters.reduce((sum, c) => sum + c.repeatCount, 0) -
        initialClusters.reduce((sum, c) => sum + c.repeatCount, 0)
      const updatedRate = Math.min(99, Math.max(1, d.repeatRate + extraRepeats))
      const updatedRisk =
        updatedRate > 35 ? 'critical' : updatedRate >= 20 ? 'high' : 'low'
      return {
        ...d,
        clusters: distClusters.length || d.clusters,
        repeatRate: updatedRate,
        risk: updatedRisk,
      }
    })
  }, [clusters])

  const problemCounts = useMemo(() => {
    const byDistrict =
      selectedDistrict === 'All'
        ? clusters
        : clusters.filter(
            (c) => c.district.toLowerCase() === selectedDistrict.toLowerCase()
          )
    const counts = { All: byDistrict.length }
    for (const p of PROBLEM_CATEGORIES) {
      if (p.id === 'All') continue
      counts[p.id] = byDistrict.filter((c) => {
        const haystack = `${c.title} ${c.department} ${c.rootCause}`.toLowerCase()
        return p.keys.some((k) => haystack.includes(k))
      }).length
    }
    return counts
  }, [clusters, selectedDistrict])

  const filteredClusters = useMemo(() => {
    const byDistrict =
      selectedDistrict === 'All'
        ? clusters
        : clusters.filter(
            (c) => c.district.toLowerCase() === selectedDistrict.toLowerCase()
          )
    const q = searchQuery.trim().toLowerCase()
    const idQ = clusterIdQuery.trim().toLowerCase()
    const probCat = PROBLEM_CATEGORIES.find((p) => p.id === selectedProblem)
    return byDistrict.filter((c) => {
      const matchesGlobal =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.rootCause.toLowerCase().includes(q)
      const matchesId = !idQ || c.id.toLowerCase().includes(idQ)
      const haystack = `${c.title} ${c.department} ${c.rootCause}`.toLowerCase()
      const matchesProblem =
        !probCat ||
        probCat.id === 'All' ||
        probCat.keys.some((k) => haystack.includes(k))
      return matchesGlobal && matchesId && matchesProblem
    })
  }, [clusters, selectedDistrict, searchQuery, clusterIdQuery, selectedProblem])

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
    const res = analyzeGrievance(grievanceText, true)
    setAnalysis(res)
    if (res.district) {
      setSelectedDistrict(res.district)
    }

    setClusters((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.id === res.matchedClusterId &&
          c.district.toLowerCase() === res.district.toLowerCase()
      )
      if (idx !== -1) {
        const updated = [...prev]
        updated[idx] = {
          ...updated[idx],
          repeatCount: updated[idx].repeatCount + 1,
          sampleComplaints: [res.cleanedText, ...updated[idx].sampleComplaints],
        }
        return updated
      }
      return [
        {
          id: res.matchedClusterId,
          title: res.title || 'Emerging Localized Service Bottleneck',
          titleHi: res.titleHi || 'उभरती हुई स्थानीय सेवा समस्या',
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
          rootCauseHi: res.rootCauseHi || res.rootCause,
          preventiveAction: res.preventiveAction,
          preventiveActionHi: res.preventiveActionHi || res.preventiveAction,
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
      sanitizeCsvCell(c.id),
      sanitizeCsvCell(c.district),
      sanitizeCsvCell(c.ward),
      sanitizeCsvCell(c.department),
      sanitizeCsvCell(c.severity),
      c.repeatCount,
      sanitizeCsvCell(c.status),
      sanitizeCsvCell(c.rootCause),
      sanitizeCsvCell(c.preventiveAction),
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
            <button
              type="button"
              className="liquid-circle-btn"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              title={lang === 'hi' ? 'मेनू खोलें' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className={`hamburger-lines ${menuOpen ? 'is-open' : ''}`}>
                <span />
                <span />
                <span />
              </span>
            </button>
            <div className="brand-badge">181</div>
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
              className="liquid-circle-btn"
              aria-label="Search clusters"
              aria-expanded={searchOpen}
              title={lang === 'hi' ? 'खोजें' : 'Search'}
              onClick={() => setSearchOpen((s) => !s)}
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              className="liquid-circle-btn"
              aria-label="Reset filter"
              title={lang === 'hi' ? 'रीसेट करें' : 'Reset filter'}
              onClick={() => {
                setResetSpins((s) => s + 1)
                setSelectedDistrict('All')
                setSelectedProblem('All')
                setSearchQuery('')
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

        {searchOpen && (
          <div
            className="panel"
            style={{
              marginBottom: 16,
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <Search size={16} color="var(--muted)" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'जिला, विभाग, या क्लस्टर (जैसे Bhopal, Energy, RC-101) खोजें...'
                  : 'Search by district, department, or cluster (e.g., Bhopal, Energy, RC-101)...'
              }
              aria-label="Search grievances and clusters"
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: 14,
                outline: 'none',
                fontFamily: 'inherit',
              }}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="sample-chip"
                onClick={() => setSearchQuery('')}
              >
                {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
              </button>
            )}
          </div>
        )}

        {menuOpen && (
          <>
            <div
              className="side-drawer-backdrop"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="side-drawer" aria-label="Quick Navigation Menu">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px 12px', borderBottom: '1px solid var(--card-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="brand-badge" style={{ width: 32, height: 32, minWidth: 32, minHeight: 32, fontSize: 11 }}>181</div>
                  <strong style={{ fontSize: 14 }}>CM Helpline 181</strong>
                </div>
                <button
                  type="button"
                  className="liquid-circle-btn"
                  style={{ width: 32, height: 32, minWidth: 32, minHeight: 32 }}
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                >
                  ✕
                </button>
              </div>

              <a
                href="#mp-map-dedicated-section"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <MapPin size={16} />
                <span>{lang === 'hi' ? 'म.प्र. जिला मानचित्र' : 'MP District Map'}</span>
              </a>

              <a
                href="#clusters-section"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <BarChart3 size={16} />
                <span>{lang === 'hi' ? 'निवारक प्रभाव' : 'Preventive Impact'}</span>
              </a>

              <div style={{ height: 1, background: 'var(--card-border)', margin: '6px 0' }} />

              <a
                href="https://mp.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <ExternalLink size={16} />
                <span>{lang === 'hi' ? 'म.प्र. शासन होमपेज' : 'MP Govt. Home Page'}</span>
              </a>

              <a
                href="https://services.mp.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <ExternalLink size={16} />
                <span>{lang === 'hi' ? 'म.प्र. ई-सेवाएं' : 'MP e-Services'}</span>
              </a>

              <a
                href="https://diary.mp.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <Calendar size={16} />
                <span>{lang === 'hi' ? 'म.प्र. शासन कैलेंडर' : 'MP Govt. Calendar'}</span>
              </a>

              <div style={{ height: 1, background: 'var(--card-border)', margin: '6px 0' }} />

              <a
                href="https://cmhelpline.mp.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="side-drawer-item"
                onClick={() => setMenuOpen(false)}
              >
                <ExternalLink size={16} />
                <span>{lang === 'hi' ? 'सीएम हेल्पलाइन 181 पोर्टल' : 'CM Helpline 181 Portal'}</span>
              </a>

              <button
                type="button"
                className="side-drawer-item"
                aria-expanded={contactOpen}
                onClick={() => setContactOpen((o) => !o)}
              >
                <MapPin size={16} />
                <span>{lang === 'hi' ? 'संपर्क करें (Contact Us)' : 'Contact Us'}</span>
              </button>

              {contactOpen && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--card-inner)',
                    border: '1px solid var(--card-border)',
                    fontSize: 12,
                    lineHeight: 1.55,
                    color: 'var(--text)',
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    Directorate of Public Relations
                  </div>
                  <div style={{ color: 'var(--muted)' }}>
                    Tagore Marg, Banganga<br />
                    Bhopal, Madhya Pradesh - 462003
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <div><strong>Phone:</strong> 0755-4096301</div>
                    <div><strong>Fax:</strong> 0755-2583313</div>
                    <div><strong>Email:</strong> cprnews09@gmail.com</div>
                  </div>
                </div>
              )}
            </aside>
          </>
        )}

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
          {[
            {
              id: 'kpi1',
              label: t.kpi1,
              value: totalRepeats,
              sub: t.kpi1Sub(filteredClusters.length),
              ratio: Math.min(0.92, Math.max(0.2, totalRepeats / 240)),
            },
            {
              id: 'kpi2',
              label: t.kpi2,
              value: `${projectedReduction}%`,
              sub: t.kpi2Sub,
              ratio: Math.min(0.92, Math.max(0.2, projectedReduction / 100)),
            },
            {
              id: 'kpi3',
              label: t.kpi3,
              value: `${avgDetectionHrs} ${lang === 'hi' ? 'घंटे' : 'hrs'}`,
              sub: t.kpi3Sub,
              ratio: Math.min(0.92, Math.max(0.2, 1 - Number(avgDetectionHrs) / 10)),
            },
            {
              id: 'kpi4',
              label: t.kpi4,
              value: `${
                filteredClusters.length > 0
                  ? Math.round((verifiedCount / filteredClusters.length) * 100)
                  : 0
              }%`,
              sub: t.kpi4Sub(verifiedCount, filteredClusters.length),
              ratio:
                filteredClusters.length > 0
                  ? Math.min(0.92, Math.max(0.18, verifiedCount / filteredClusters.length))
                  : 0.18,
            },
          ].map((item) => {
            const peakY = Math.round(78 - item.ratio * 54)
            const peakX = Math.round(135 + item.ratio * 40)
            return (
              <div key={item.id} className="kpi-card">
                <svg
                  viewBox="0 0 240 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 0,
                    opacity: 0.45,
                  }}
                >
                  <defs>
                    <linearGradient id={`grad-${item.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
                      <stop offset="35%" stopColor="var(--accent)" stopOpacity="0.65" />
                      <stop offset="68%" stopColor="var(--accent)" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`M 0,84 C 45,74 75,92 105,76 C ${peakX - 24},${peakY + 12} ${peakX - 12},${peakY} ${peakX},${peakY} C ${peakX + 18},${peakY} ${peakX + 28},80 240,76`}
                    fill="none"
                    stroke={`url(#grad-${item.id})`}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    style={{ transition: 'd 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <circle
                    cx={peakX}
                    cy={peakY}
                    r="4.2"
                    fill="var(--accent)"
                    style={{
                      filter: 'drop-shadow(0 0 6px var(--accent))',
                      transition: 'cx 0.45s cubic-bezier(0.22, 1, 0.36, 1), cy 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </svg>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div className="kpi-label">{item.label}</div>
                  <div className="kpi-value">{item.value}</div>
                  <div className="kpi-sub">{item.sub}</div>
                </div>
              </div>
            )
          })}
        </section>

        <section className="main-grid">
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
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

            <div style={{ position: 'relative', marginBottom: 12 }}>
              <textarea
                className="grievance-input"
                style={{ marginBottom: 0, paddingRight: grievanceText ? 64 : 14 }}
                maxLength={1000}
                aria-label={t.analyzerTitle}
                placeholder={t.analyzerPlaceholder}
                value={grievanceText}
                onChange={(e) => setGrievanceText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleAnalyze()
                  }
                }}
              />
              {grievanceText && (
                <button
                  type="button"
                  className="sample-chip"
                  aria-label={lang === 'hi' ? 'संदेश साफ़ करें' : 'Clear message'}
                  onClick={() => setGrievanceText('')}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    padding: '4px 10px',
                    fontSize: 11.5,
                  }}
                >
                  {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
                </button>
              )}
            </div>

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
                  <strong>{t.rootCauseLabel}</strong>{' '}
                  {lang === 'hi' ? (analysis.rootCauseHi || analysis.rootCause) : analysis.rootCause}
                </div>
                <div style={{ fontSize: 13, color: '#000000' }}>
                  <strong>{t.preventiveLabel}</strong>{' '}
                  {lang === 'hi' ? (analysis.preventiveActionHi || analysis.preventiveAction) : analysis.preventiveAction}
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
              {liveDistricts.map((d) => (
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

        <section className="panel" style={{ marginBottom: 30, padding: '18px 22px' }}>
          <div style={{ marginBottom: 12 }}>
            <div className="panel-title" style={{ marginBottom: 4 }}>
              <span>
                {lang === 'hi'
                  ? 'शिकायत श्रेणी फ़िल्टर'
                  : 'Grievance Category Filter'}
                {selectedDistrict !== 'All' ? ` — ${selectedDistrict}` : ''}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              {lang === 'hi'
                ? 'किसी भी समस्या श्रेणी को चुनें — उससे जुड़ा सभी डेटा नीचे और डैशबोर्ड में तुरंत फ़िल्टर हो जाएगा।'
                : 'Pick any problem type to inspect recurring issues across all districts or the selected district.'}
            </div>
          </div>

          <div className="chip-row" style={{ marginBottom: 0 }}>
            {PROBLEM_CATEGORIES.map((p) => {
              const active = selectedProblem === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  className="sample-chip"
                  aria-pressed={active}
                  onClick={() => setSelectedProblem(p.id)}
                  style={
                    active
                      ? {
                          background: 'var(--text)',
                          color: 'var(--bg)',
                          borderColor: 'var(--text)',
                          fontWeight: 700,
                        }
                      : undefined
                  }
                >
                  {lang === 'hi' ? p.labelHi : p.label} ({problemCounts[p.id] ?? 0})
                </button>
              )
            })}
          </div>
        </section>

        {/* DEDICATED SEPARATE MP MAP INTELLIGENCE SECTION */}
        <Suspense fallback={<div className="panel" style={{ marginBottom: 30, padding: 24, textAlign: 'center', color: 'var(--muted)' }}>Loading MP Map...</div>}>
          <MPInteractiveMap
            districts={liveDistricts}
            clusters={clusters}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            lang={lang}
          />
        </Suspense>

        <section id="clusters-section" className="panel" style={{ marginBottom: 30 }}>
          <div className="panel-header">
            <div className="panel-title">
              <BarChart3 size={18} color="#000000" />
              <span>
                {lang === 'hi'
                  ? 'निवारक कार्रवाई का प्रभाव (पहले बनाम बाद में)'
                  : 'Preventive Impact: Repeat Complaints (Before vs After)'}
                {selectedDistrict !== 'All' ? ` — ${selectedDistrict}` : ''}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {(showAllImpact ? filteredClusters : filteredClusters.slice(0, 6)).map((c) => {
              const before = c.repeatCount
              const after =
                c.status === 'Verified'
                  ? Math.max(1, Math.round(before * 0.18))
                  : Math.max(2, Math.round(before * 0.28))
              const maxVal = Math.max(50, before)
              const barStyle = (pct, tone = 'slate') => ({
                width: `${pct}%`,
                height: '100%',
                borderRadius: 999,
                background:
                  tone === 'gray'
                    ? 'linear-gradient(90deg, #94a3b8 0%, rgba(148, 163, 184, 0.72) 60%, rgba(203, 213, 225, 0.35) 92%, rgba(255, 255, 255, 0.9) 100%)'
                    : 'linear-gradient(90deg, #475569 0%, rgba(100, 116, 139, 0.85) 60%, rgba(148, 163, 184, 0.4) 92%, rgba(255, 255, 255, 0.9) 100%)',
                boxShadow:
                  tone === 'gray'
                    ? 'inset 0 2px 3px rgba(255, 255, 255, 0.35), inset 0 -2px 4px rgba(51, 65, 85, 0.35), 0 0 8px rgba(148, 163, 184, 0.35)'
                    : 'inset 0 2px 3px rgba(255, 255, 255, 0.3), inset 0 -2px 4px rgba(15, 23, 42, 0.45), 0 0 10px rgba(100, 116, 139, 0.4)',
                transition: 'width 0.4s ease',
              })
              return (
                <div key={c.id} className="detail-box" style={{ padding: '14px 16px' }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>
                    {lang === 'hi' ? c.districtHi : c.district} · {c.id}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                    <span style={{ width: 46, color: 'var(--muted)' }}>{lang === 'hi' ? 'पहले' : 'Before'}</span>
                    <div style={{ flex: 1, maxWidth: 160, height: 12, background: 'rgba(148, 163, 184, 0.16)', borderRadius: 999, overflow: 'hidden', padding: 1 }}>
                      <div style={barStyle((before / maxVal) * 100, 'slate')} />
                    </div>
                    <strong style={{ color: 'var(--text)' }}>{before}</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 46, color: 'var(--muted)' }}>{lang === 'hi' ? 'बाद में' : 'After'}</span>
                    <div style={{ flex: 1, maxWidth: 160, height: 12, background: 'rgba(148, 163, 184, 0.16)', borderRadius: 999, overflow: 'hidden', padding: 1 }}>
                      <div style={barStyle((after / maxVal) * 100, 'gray')} />
                    </div>
                    <strong style={{ color: 'var(--muted)' }}>{after}</strong>
                  </div>
                </div>
              )
            })}
          </div>

          {filteredClusters.length > 6 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <LiquidGlassButton
                style={{ padding: '10px 24px', fontSize: 13 }}
                onClick={() => setShowAllImpact((v) => !v)}
              >
                <span>
                  {showAllImpact
                    ? lang === 'hi'
                      ? 'कम दिखाएं'
                      : 'Show Less'
                    : lang === 'hi'
                      ? `सभी दिखाएं (${filteredClusters.length - 6} और)`
                      : `Show All (${filteredClusters.length - 6} more)`}
                </span>
              </LiquidGlassButton>
            </div>
          )}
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

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'var(--input-bg)',
                  border: '1px solid var(--card-border)',
                }}
              >
                <Search size={13} color="var(--muted)" />
                <input
                  type="text"
                  value={clusterIdQuery}
                  onChange={(e) => setClusterIdQuery(e.target.value)}
                  placeholder={lang === 'hi' ? 'ID खोजें (जैसे 101 या RC-101)' : 'Search ID (e.g. 101 or RC-101)'}
                  aria-label="Search cluster by ID"
                  style={{
                    width: 175,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text)',
                    fontSize: 12.5,
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
                {clusterIdQuery && (
                  <button
                    type="button"
                    aria-label="Clear ID search"
                    onClick={() => setClusterIdQuery('')}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--muted)',
                      cursor: 'pointer',
                      fontSize: 12,
                      padding: 0,
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              <LiquidGlassButton
                style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
                onClick={exportCSV}
              >
                <Download size={14} />
                <span>{lang === 'hi' ? 'CSV रिपोर्ट डाउनलोड' : 'Export CSV'}</span>
              </LiquidGlassButton>
            </div>
          </div>

          <div className="cluster-list">
            {(showAllClusters ? filteredClusters : filteredClusters.slice(0, 4)).map((c) => (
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
                        <AlertTriangle size={15} color="currentColor" />
                      )}
                      <span>{lang === 'hi' ? STATUS_HI[c.status] : c.status}</span>
                    </LiquidGlassButton>
                  </div>
                </div>

                <div className="cluster-detail-grid">
                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: 'var(--text)', fontWeight: 800 }}>
                      <MapPin size={13} color="currentColor" />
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
                    <div className="detail-box-label" style={{ color: 'var(--text)', fontWeight: 800 }}>
                      <AlertTriangle size={13} color="currentColor" />
                      <span>{lang === 'hi' ? 'समस्या (Problem - Root Cause)' : 'Problem (Root Cause)'}</span>
                    </div>
                    <div>{lang === 'hi' ? c.rootCauseHi : c.rootCause}</div>
                  </div>

                  <div className="detail-box">
                    <div className="detail-box-label" style={{ color: 'var(--text)', fontWeight: 800 }}>
                      <CheckCircle2 size={13} color="currentColor" />
                      <span>{lang === 'hi' ? 'समाधान (Solution - Preventive Action)' : 'Solution (Preventive Action)'}</span>
                    </div>
                    <div style={{ marginBottom: 6 }}>
                      {lang === 'hi' ? c.preventiveActionHi : c.preventiveAction}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 700 }}>
                      {lang === 'hi' ? c.expectedImpactHi : c.expectedImpact}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    {c.sampleComplaints && c.sampleComplaints.length > 0 ? (
                      <button
                        type="button"
                        className="sample-chip"
                        aria-expanded={expandedClusterId === c.id}
                        onClick={() =>
                          setExpandedClusterId((prev) => (prev === c.id ? null : c.id))
                        }
                      >
                        {expandedClusterId === c.id
                          ? lang === 'hi'
                            ? 'दोहराव शिकायतें छुपाएं'
                            : 'Hide Repeat Complaints'
                          : lang === 'hi'
                            ? `दोहराव शिकायतें देखें (${c.sampleComplaints.length}/${c.repeatCount})`
                            : `View Repeat Complaints (${c.sampleComplaints.length}/${c.repeatCount})`}
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      className="sample-chip"
                      aria-expanded={trendClusterId === c.id}
                      onClick={() =>
                        setTrendClusterId((prev) => (prev === c.id ? null : c.id))
                      }
                    >
                      {trendClusterId === c.id
                        ? lang === 'hi'
                          ? 'कम दिखाएं'
                          : 'Show Less'
                        : lang === 'hi'
                          ? 'अधिक देखें (12-सप्ताह ग्राफ)'
                          : 'Show More (12-Week Trend)'}
                    </button>
                  </div>

                  {expandedClusterId === c.id && c.sampleComplaints && c.sampleComplaints.length > 0 && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: 'var(--card)',
                        border: '1px solid var(--card-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                        fontSize: 12.5,
                        color: 'var(--muted)',
                      }}
                    >
                      {c.sampleComplaints.map((msg, i) => (
                        <div key={i} style={{ paddingLeft: 8, borderLeft: '2px solid var(--accent)' }}>
                          {msg}
                        </div>
                      ))}
                    </div>
                  )}

                  {trendClusterId === c.id && (
                    <Suspense fallback={<div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 10 }}>Loading chart...</div>}>
                      <ClusterTrendChart cluster={c} lang={lang} />
                    </Suspense>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredClusters.length > 4 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <LiquidGlassButton
                style={{ padding: '10px 24px', fontSize: 13 }}
                onClick={() => setShowAllClusters((v) => !v)}
              >
                <span>
                  {showAllClusters
                    ? lang === 'hi'
                      ? 'कम दिखाएं'
                      : 'Show Less'
                    : lang === 'hi'
                      ? `सभी दिखाएं (${filteredClusters.length - 4} और)`
                      : `Show All (${filteredClusters.length - 4} more)`}
                </span>
              </LiquidGlassButton>
            </div>
          )}
        </section>

      </main>
    </>
  )
}
