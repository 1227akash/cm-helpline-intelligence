export const PROBLEM_CATEGORIES = [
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

export const SAMPLE_INPUTS = [
  'कोलार रोड वार्ड 14 भोपाल में 4 दिन से ट्रांसफार्मर ओवरलोड होकर बार-बार ट्रिप हो रहा है। मेरा नंबर 9826012345 है।',
  'Water pipeline leak near Vijay Nagar Square Indore, very low pressure for 5 days.',
  'लश्कर वार्ड 22 ग्वालियर में नाली जाम होने से सड़क पर पानी भर रहा है।',
]

export const STATUS_HI = {
  Recommended: 'अनुशंसित',
  'In Progress': 'प्रगति पर',
  Verified: 'सत्यापित',
}

export const SEVERITY_HI = {
  critical: 'अति गंभीर',
  high: 'उच्च',
  medium: 'मध्यम',
  low: 'सामान्य',
}

export const UI_TEXT = {
  en: {
    brandTitle: 'CM Helpline 181 · Root-Cause Intelligence',
    brandSub: 'Madhya Pradesh Public Service Innovation · Repeat-Complaint Prevention',
    heroTag: 'AI Root-Cause & Prevention Engine',
    heroTitle: 'Fix the Root Cause, Not Just the Ticket.',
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
    kpi3Sub: '14 दिनों के मैनुअल ऑडिट से घटकर',
    kpi4: 'कार्रवाई पूर्णता दर',
    kpi4Sub: (v, total) => `${total} में से ${v} सत्यापित`,
    analyzerTitle: 'लाइव हिंदी / अंग्रेजी शिकायत विश्लेषक',
    analyzerPlaceholder:
      'हिंदी या अंग्रेजी में सीएम हेल्पलाइन 181 की शिकायत लिखें (PII सुरक्षा जांचने के लिए फ़ोन नंबर भी लिख सकते हैं)...',
    analyzeBtn: 'विश्लेषण और मूल-कारण पहचानें',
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
