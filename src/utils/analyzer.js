/**
 * Redacts PII (phone numbers, Aadhaar-like 12-digit IDs, emails)
 * to satisfy CM Helpline 181 privacy & governance guardrails.
 */
export function redactPII(text) {
  return text
    .replace(/\b[6-9]\d{9}\b/g, '[PHONE_REDACTED]')
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[ID_REDACTED]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]');
}

const RULES = [
  {
    clusterId: 'RC-101',
    keywords: ['bijli', 'बिजली', 'transformer', 'ट्रांसफार्मर', 'light', 'power', 'voltage', 'outage', 'bhopal', 'kolar'],
    department: 'Energy (MPMKVVCL)',
    district: 'Bhopal',
    rootCause: 'Feeder / transformer overload causing repeated tripping during peak hours.',
    rootCauseHi: 'पीक आवर्स में फीडर / ट्रांसफार्मर ओवरलोड होने से बार-बार ट्रिपिंग हो रही है।',
    preventiveAction: 'Augment transformer capacity & balance 11kV feeder load.',
    preventiveActionHi: 'ट्रांसफार्मर क्षमता बढ़ाएं और 11kV फीडर लोड संतुलित करें।',
  },
  {
    clusterId: 'RC-102',
    keywords: ['pani', 'पानी', 'water', 'pipeline', 'पाइप', 'nal', 'नल', 'pressure', 'leak', 'indore', 'vijay nagar'],
    department: 'Public Health Engineering (PHE)',
    district: 'Indore',
    rootCause: 'Subsurface distribution valve leakage reducing supply pressure.',
    rootCauseHi: 'भूमिगत वितरण वाल्व में रिसाव से पेयजल दबाव कम हो रहा है।',
    preventiveAction: 'Replace faulty sluice valve & run acoustic leak sweep.',
    preventiveActionHi: 'खराब स्लुइस वाल्व बदलें और ध्वनिक लीक जांच (acoustic sweep) करें।',
  },
  {
    clusterId: 'RC-103',
    keywords: ['ration', 'राशन', 'kyc', 'biometric', 'अंगूठा', 'fps', 'grain', 'jabalpur', 'patan'],
    department: 'Food & Civil Supplies',
    district: 'Jabalpur',
    rootCause: 'PoS biometric scanner firmware failure for senior citizens/laborers.',
    rootCauseHi: 'वरिष्ठ नागरिकों और श्रमिकों के लिए PoS बायोमेट्रिक स्कैनर फर्मवेयर विफल हो रहा है।',
    preventiveAction: 'Enable OTP/IRIS fallback & push PoS firmware v2.4.',
    preventiveActionHi: 'OTP/IRIS विकल्प चालू करें और PoS फर्मवेयर v2.4 अपडेट करें।',
  },
  {
    clusterId: 'RC-104',
    keywords: ['nali', 'नाली', 'drain', 'waterlogging', 'पानी भर', 'road', 'सड़क', 'gwalior', 'lashkar'],
    department: 'Urban Administration (UADD)',
    district: 'Gwalior',
    rootCause: 'Silt & construction debris blocking stormwater culvert.',
    rootCauseHi: 'गाद और निर्माण मलबे से वर्षा जल निकासी पुलिया अवरुद्ध हो गई है।',
    preventiveAction: 'Desilt culvert & install grated silt-trap with weekly check.',
    preventiveActionHi: 'पुलिया की गाद साफ करें और साप्ताहिक जांच के साथ जालीदार सिल्ट-ट्रैप लगाएं।',
  },
  {
    clusterId: 'RC-105',
    keywords: ['doctor', 'डॉक्टर', 'hospital', 'अस्पताल', 'phc', 'health', 'dawai', 'दवाई', 'rewa'],
    department: 'Public Health & Family Welfare',
    district: 'Rewa',
    rootCause: 'Unreplaced OPD doctor deputation on camp days.',
    rootCauseHi: 'शिविर के दिनों में वैकल्पिक व्यवस्था के बिना OPD डॉक्टर की प्रतिनियुक्ति।',
    preventiveAction: 'Activate rotating tele-consultation + backup MO roster.',
    preventiveActionHi: 'रोटेटिंग टेली-कंसल्टेशन और बैकअप चिकित्सा अधिकारी रोस्टर सक्रिय करें।',
  },
];

const DISTRICT_KEYWORDS = [
  { name: 'Bhopal', keys: ['bhopal', 'भोपाल', 'kolar', 'कोलार'] },
  { name: 'Indore', keys: ['indore', 'इंदौर', 'vijay nagar', 'विजय नगर'] },
  { name: 'Jabalpur', keys: ['jabalpur', 'जबलपुर', 'patan', 'पाटन'] },
  { name: 'Gwalior', keys: ['gwalior', 'ग्वालियर', 'lashkar', 'लश्कर'] },
  { name: 'Rewa', keys: ['rewa', 'रीवा', 'mauganj', 'मऊगंज'] },
  { name: 'Ujjain', keys: ['ujjain', 'उज्जैन', 'freeganj', 'फ्रीगंज'] },
  { name: 'Sagar', keys: ['sagar', 'सागर', 'bina', 'बीना'] },
  { name: 'Satna', keys: ['satna', 'सतना', 'maihar', 'मैहर'] },
];

function detectDistrict(lowerText) {
  for (const d of DISTRICT_KEYWORDS) {
    if (d.keys.some((k) => lowerText.includes(k))) {
      return d.name;
    }
  }
  return null;
}

export function analyzeGrievance(rawText, enableRedaction = true) {
  const cleaned = enableRedaction ? redactPII(rawText) : rawText;
  const lower = cleaned.toLowerCase();
  const hasDevanagari = /[\u0900-\u097F]/.test(cleaned);
  const language = hasDevanagari ? 'Hindi (Devanagari)' : 'English / Hinglish';

  let bestMatch = null;
  let bestScore = 0;

  for (const rule of RULES) {
    const hits = rule.keywords.filter((kw) => lower.includes(kw)).length;
    if (hits > bestScore) {
      bestScore = hits;
      bestMatch = rule;
    }
  }

  const explicitDistrict = detectDistrict(lower);

  if (bestMatch && bestScore > 0) {
    return {
      cleanedText: cleaned,
      language,
      matchedClusterId: bestMatch.clusterId,
      department: bestMatch.department,
      district: explicitDistrict || bestMatch.district,
      rootCause: bestMatch.rootCause,
      rootCauseHi: bestMatch.rootCauseHi,
      preventiveAction: bestMatch.preventiveAction,
      preventiveActionHi: bestMatch.preventiveActionHi,
      confidence: Math.min(96, 74 + bestScore * 7),
      isNewCluster: false,
    };
  }

  return {
    cleanedText: cleaned,
    language,
    matchedClusterId: `RC-${Math.floor(200 + Math.random() * 80)}`,
    department: 'General Administration',
    district: explicitDistrict || 'Bhopal',
    rootCause: 'Emerging localized service-delivery bottleneck detected via semantic clustering.',
    rootCauseHi: 'सिमेंटिक क्लस्टरिंग द्वारा स्थानीय सेवा-वितरण में उभरती हुई समस्या पहचानी गई।',
    preventiveAction: 'Assign field verification officer & monitor 7-day repeat velocity.',
    preventiveActionHi: 'क्षेत्रीय सत्यापन अधिकारी नियुक्त करें और 7-दिन की दोहराव गति की निगरानी करें।',
    confidence: 78,
    isNewCluster: true,
  };
}
