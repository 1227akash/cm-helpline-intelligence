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
    preventiveAction: 'Augment transformer capacity & balance 11kV feeder load.',
  },
  {
    clusterId: 'RC-102',
    keywords: ['pani', 'पानी', 'water', 'pipeline', 'पाइप', 'nal', 'नल', 'pressure', 'leak', 'indore', 'vijay nagar'],
    department: 'Public Health Engineering (PHE)',
    district: 'Indore',
    rootCause: 'Subsurface distribution valve leakage reducing supply pressure.',
    preventiveAction: 'Replace faulty sluice valve & run acoustic leak sweep.',
  },
  {
    clusterId: 'RC-103',
    keywords: ['ration', 'राशन', 'kyc', 'biometric', 'अंगूठा', 'fps', 'grain', 'jabalpur', 'patan'],
    department: 'Food & Civil Supplies',
    district: 'Jabalpur',
    rootCause: 'PoS biometric scanner firmware failure for senior citizens/laborers.',
    preventiveAction: 'Enable OTP/IRIS fallback & push PoS firmware v2.4.',
  },
  {
    clusterId: 'RC-104',
    keywords: ['nali', 'नाली', 'drain', 'waterlogging', 'पानी भर', 'road', 'सड़क', 'gwalior', 'lashkar'],
    department: 'Urban Administration (UADD)',
    district: 'Gwalior',
    rootCause: 'Silt & construction debris blocking stormwater culvert.',
    preventiveAction: 'Desilt culvert & install grated silt-trap with weekly check.',
  },
  {
    clusterId: 'RC-105',
    keywords: ['doctor', 'डॉक्टर', 'hospital', 'अस्पताल', 'phc', 'health', 'dawai', 'दवाई', 'rewa'],
    department: 'Public Health & Family Welfare',
    district: 'Rewa',
    rootCause: 'Unreplaced OPD doctor deputation on camp days.',
    preventiveAction: 'Activate rotating tele-consultation + backup MO roster.',
  },
];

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

  if (bestMatch && bestScore > 0) {
    return {
      cleanedText: cleaned,
      language,
      matchedClusterId: bestMatch.clusterId,
      department: bestMatch.department,
      district: bestMatch.district,
      rootCause: bestMatch.rootCause,
      preventiveAction: bestMatch.preventiveAction,
      confidence: Math.min(96, 74 + bestScore * 7),
      isNewCluster: false,
    };
  }

  return {
    cleanedText: cleaned,
    language,
    matchedClusterId: `RC-${Math.floor(200 + Math.random() * 80)}`,
    department: 'General Administration',
    district: 'Bhopal',
    rootCause: 'Emerging localized service-delivery bottleneck detected via semantic clustering.',
    preventiveAction: 'Assign field verification officer & monitor 7-day repeat velocity.',
    confidence: 78,
    isNewCluster: true,
  };
}
