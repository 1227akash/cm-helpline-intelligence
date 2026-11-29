export const INITIAL_CLUSTERS = [
  {
    id: 'RC-101',
    title: 'Substation Transformer Overload & Frequent Tripping',
    department: 'Energy (MPMKVVCL)',
    district: 'Bhopal',
    ward: 'Ward 14 · Kolar Road',
    repeatCount: 48,
    uniqueCitizens: 39,
    trend: '+34%',
    severity: 'critical',
    languages: ['Hindi', 'English'],
    rootCause:
      '11kV feeder transformer at Kolar Sector-B is operating at 128% peak load during evening hours, causing repeated fuse blowouts and 4–6 hour outages.',
    preventiveAction:
      'Deploy 250 kVA augmentation transformer + load-balancing across Feeder-3 before peak summer load.',
    expectedImpact: 'Eliminates ~82% of repeat outages in Ward 14',
    status: 'Recommended',
    sampleComplaints: [
      'कोलार रोड वार्ड 14 में रोज शाम 7 बजे बिजली चली जाती है, 3 बार शिकायत कर चुके हैं।',
      'Frequent voltage fluctuation and transformer tripping in Kolar Sector B for 5 days.',
    ],
  },
  {
    id: 'RC-102',
    title: 'Main Distribution Pipeline Leakage & Low Pressure',
    department: 'Public Health Engineering (PHE)',
    district: 'Indore',
    ward: 'Zone 8 · Vijay Nagar',
    repeatCount: 36,
    uniqueCitizens: 29,
    trend: '+21%',
    severity: 'high',
    languages: ['Hindi', 'English'],
    rootCause:
      'Aging CI-joint valve near Vijay Nagar Square has developed a subsurface leak, dropping morning supply pressure by 45% across 4 colonies.',
    preventiveAction:
      'Replace 150mm sluice valve + schedule acoustic leak-detection sweep for adjacent 2 km stretch.',
    expectedImpact: 'Restores normal pressure & stops ~75% repeat tickets',
    status: 'In Progress',
    sampleComplaints: [
      'विजय नगर में पिछले 4 दिन से नल में बहुत कम प्रेशर आ रहा है और पानी गंदा है।',
      'Low water pressure in Scheme 54 Vijay Nagar, complaint closed without fixing.',
    ],
  },
  {
    id: 'RC-103',
    title: 'e-KYC Biometric Mismatch in Ration Distribution',
    department: 'Food & Civil Supplies',
    district: 'Jabalpur',
    ward: 'Block · Patan',
    repeatCount: 29,
    uniqueCitizens: 24,
    trend: '+18%',
    severity: 'high',
    languages: ['Hindi'],
    rootCause:
      'PoS fingerprint scanner firmware v2.1 at 3 FPS shops fails for senior citizens & manual laborers, triggering wrongful denial.',
    preventiveAction:
      'Enable IRIS/OTP fallback authentication + push PoS firmware patch v2.4 across Patan block.',
    expectedImpact: 'Prevents ~90% wrongful ration denial repeats',
    status: 'Recommended',
    sampleComplaints: [
      'राशन दुकान पर अंगूठा मैच नहीं हो रहा है, बुजुर्गों को बिना राशन लौटाया जा रहा है।',
      'FPS shop Patan mein 2 mahine se biometric fail ho raha hai.',
    ],
  },
  {
    id: 'RC-104',
    title: 'Stormwater Drain Siltation & Road Waterlogging',
    department: 'Urban Administration (UADD)',
    district: 'Gwalior',
    ward: 'Ward 22 · Lashkar',
    repeatCount: 22,
    uniqueCitizens: 19,
    trend: '+12%',
    severity: 'medium',
    languages: ['Hindi', 'English'],
    rootCause:
      'Unattended construction debris blocking culvert #12 near Lashkar Main Market causes waterlogging even after light rain.',
    preventiveAction:
      'Desilt culvert #12 + install grated silt-trap and weekly pre-monsoon inspection checklist.',
    expectedImpact: 'Reduces repeat drainage complaints by ~70%',
    status: 'Verified',
    sampleComplaints: [
      'लश्कर मार्केट में थोड़ी सी बारिश में पानी भर जाता है, नाली की सफाई नहीं हुई।',
      'Blocked drain near Lashkar Chowk causing waterlogging and traffic jam.',
    ],
  },
  {
    id: 'RC-105',
    title: 'Primary Health Centre (PHC) Doctor Roster Gap',
    department: 'Public Health & Family Welfare',
    district: 'Rewa',
    ward: 'Tehsil · Mauganj',
    repeatCount: 17,
    uniqueCitizens: 15,
    trend: '+9%',
    severity: 'medium',
    languages: ['Hindi'],
    rootCause:
      'Morning OPD doctor deputed to district camp 3 days/week without substitute roster, leaving 60+ patients unattended.',
    preventiveAction:
      'Implement rotating tele-consultation + backup AYUSH/MO roster on camp days.',
    expectedImpact: 'Cuts OPD absence complaints by ~85%',
    status: 'Recommended',
    sampleComplaints: [
      'मऊगंज स्वास्थ्य केंद्र में डॉक्टर नहीं मिलते, मरीज परेशान होकर लौट जाते हैं।',
    ],
  },
];

export const MP_DISTRICTS = [
  { name: 'Bhopal', repeatRate: 38, clusters: 4, topDept: 'Energy', risk: 'critical' },
  { name: 'Indore', repeatRate: 31, clusters: 3, topDept: 'Water (PHE)', risk: 'high' },
  { name: 'Jabalpur', repeatRate: 27, clusters: 3, topDept: 'Food & Ration', risk: 'high' },
  { name: 'Gwalior', repeatRate: 19, clusters: 2, topDept: 'Urban Drain', risk: 'medium' },
  { name: 'Rewa', repeatRate: 22, clusters: 2, topDept: 'Health', risk: 'medium' },
  { name: 'Ujjain', repeatRate: 14, clusters: 1, topDept: 'Roads', risk: 'low' },
  { name: 'Sagar', repeatRate: 16, clusters: 2, topDept: 'Water (PHE)', risk: 'low' },
  { name: 'Satna', repeatRate: 21, clusters: 2, topDept: 'Energy', risk: 'medium' },
];
