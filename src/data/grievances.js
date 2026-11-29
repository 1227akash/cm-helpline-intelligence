export const INITIAL_CLUSTERS = [
  {
    id: 'RC-101',
    title: 'Substation Transformer Overload & Frequent Tripping',
    titleHi: 'सबस्टेशन ट्रांसफार्मर ओवरलोड और बार-बार ट्रिपिंग',
    department: 'Energy (MPMKVVCL)',
    departmentHi: 'ऊर्जा विभाग (MPMKVVCL)',
    district: 'Bhopal',
    districtHi: 'भोपाल',
    ward: 'Ward 14 · Kolar Road',
    wardHi: 'वार्ड 14 · कोलार रोड',
    repeatCount: 48,
    uniqueCitizens: 39,
    trend: '+34%',
    severity: 'critical',
    languages: ['Hindi', 'English'],
    rootCause:
      '11kV feeder transformer at Kolar Sector-B is operating at 128% peak load during evening hours, causing repeated fuse blowouts and 4–6 hour outages.',
    rootCauseHi:
      'कोलार सेक्टर-B में 11kV फीडर ट्रांसफार्मर शाम के समय 128% पीक लोड पर चल रहा है, जिससे बार-बार फ्यूज उड़ रहे हैं और 4–6 घंटे बिजली कटौती हो रही है।',
    preventiveAction:
      'Deploy 250 kVA augmentation transformer + load-balancing across Feeder-3 before peak summer load.',
    preventiveActionHi:
      'गर्मी के पीक लोड से पहले 250 kVA का अतिरिक्त ट्रांसफार्मर लगाएं और फीडर-3 पर लोड संतुलित करें।',
    expectedImpact: 'Eliminates ~82% of repeat outages in Ward 14',
    expectedImpactHi: 'वार्ड 14 की ~82% दोहराव बिजली शिकायतें समाप्त होंगी',
    status: 'Recommended',
    sampleComplaints: [
      'कोलार रोड वार्ड 14 में रोज शाम 7 बजे बिजली चली जाती है, 3 बार शिकायत कर चुके हैं।',
      'Frequent voltage fluctuation and transformer tripping in Kolar Sector B for 5 days.',
    ],
  },
  {
    id: 'RC-102',
    title: 'Main Distribution Pipeline Leakage & Low Pressure',
    titleHi: 'मुख्य वितरण पाइपलाइन रिसाव और कम पानी का दबाव',
    department: 'Public Health Engineering (PHE)',
    departmentHi: 'लोक स्वास्थ्य यांत्रिकी (PHE)',
    district: 'Indore',
    districtHi: 'इंदौर',
    ward: 'Zone 8 · Vijay Nagar',
    wardHi: 'ज़ोन 8 · विजय नगर',
    repeatCount: 36,
    uniqueCitizens: 29,
    trend: '+21%',
    severity: 'high',
    languages: ['Hindi', 'English'],
    rootCause:
      'Aging CI-joint valve near Vijay Nagar Square has developed a subsurface leak, dropping morning supply pressure by 45% across 4 colonies.',
    rootCauseHi:
      'विजय नगर चौराहे के पास पुराने CI-जॉइंट वाल्व में भूमिगत रिसाव है, जिससे 4 कॉलोनियों में सुबह पानी का दबाव 45% कम हो गया है।',
    preventiveAction:
      'Replace 150mm sluice valve + schedule acoustic leak-detection sweep for adjacent 2 km stretch.',
    preventiveActionHi:
      '150mm स्लुइस वाल्व बदलें और आसपास के 2 किमी क्षेत्र में ध्वनिक रिसाव जांच अभियान चलाएं।',
    expectedImpact: 'Restores normal pressure & stops ~75% repeat tickets',
    expectedImpactHi: 'सामान्य दबाव बहाल होगा और ~75% दोहराव शिकायतें रुकेंगी',
    status: 'In Progress',
    sampleComplaints: [
      'विजय नगर में पिछले 4 दिन से नल में बहुत कम प्रेशर आ रहा है और पानी गंदा है।',
      'Low water pressure in Scheme 54 Vijay Nagar, complaint closed without fixing.',
    ],
  },
  {
    id: 'RC-103',
    title: 'e-KYC Biometric Mismatch in Ration Distribution',
    titleHi: 'राशन वितरण में ई-केवाईसी बायोमेट्रिक मिलान विफलता',
    department: 'Food & Civil Supplies',
    departmentHi: 'खाद्य एवं नागरिक आपूर्ति',
    district: 'Jabalpur',
    districtHi: 'जबलपुर',
    ward: 'Block · Patan',
    wardHi: 'ब्लॉक · पाटन',
    repeatCount: 29,
    uniqueCitizens: 24,
    trend: '+18%',
    severity: 'high',
    languages: ['Hindi'],
    rootCause:
      'PoS fingerprint scanner firmware v2.1 at 3 FPS shops fails for senior citizens & manual laborers, triggering wrongful denial.',
    rootCauseHi:
      '3 राशन दुकानों पर PoS फिंगरप्रिंट स्कैनर फर्मवेयर v2.1 वरिष्ठ नागरिकों और श्रमिकों के लिए विफल हो रहा है, जिससे राशन नहीं मिल पा रहा।',
    preventiveAction:
      'Enable IRIS/OTP fallback authentication + push PoS firmware patch v2.4 across Patan block.',
    preventiveActionHi:
      'पाटन ब्लॉक में IRIS/OTP वैकल्पिक सत्यापन चालू करें और PoS फर्मवेयर पैच v2.4 अपडेट करें।',
    expectedImpact: 'Prevents ~90% wrongful ration denial repeats',
    expectedImpactHi: 'गलत राशन अस्वीकृति की ~90% दोहराव शिकायतें रुकेंगी',
    status: 'Recommended',
    sampleComplaints: [
      'राशन दुकान पर अंगूठा मैच नहीं हो रहा है, बुजुर्गों को बिना राशन लौटाया जा रहा है।',
      'FPS shop Patan mein 2 mahine se biometric fail ho raha hai.',
    ],
  },
  {
    id: 'RC-104',
    title: 'Stormwater Drain Siltation & Road Waterlogging',
    titleHi: 'नाले में गाद जमाव और सड़क पर जलभराव',
    department: 'Urban Administration (UADD)',
    departmentHi: 'नगरीय प्रशासन एवं विकास (UADD)',
    district: 'Gwalior',
    districtHi: 'ग्वालियर',
    ward: 'Ward 22 · Lashkar',
    wardHi: 'वार्ड 22 · लश्कर',
    repeatCount: 22,
    uniqueCitizens: 19,
    trend: '+12%',
    severity: 'medium',
    languages: ['Hindi', 'English'],
    rootCause:
      'Unattended construction debris blocking culvert #12 near Lashkar Main Market causes waterlogging even after light rain.',
    rootCauseHi:
      'लश्कर मुख्य बाजार के पास पुलिया #12 में निर्माण मलबा फंसने से हल्की बारिश में भी जलभराव हो जाता है।',
    preventiveAction:
      'Desilt culvert #12 + install grated silt-trap and weekly pre-monsoon inspection checklist.',
    preventiveActionHi:
      'पुलिया #12 की गाद साफ करें, जालीदार सिल्ट-ट्रैप लगाएं और साप्ताहिक निरीक्षण सूची लागू करें।',
    expectedImpact: 'Reduces repeat drainage complaints by ~70%',
    expectedImpactHi: 'जलभराव की दोहराव शिकायतों में ~70% की कमी आएगी',
    status: 'Verified',
    sampleComplaints: [
      'लश्कर मार्केट में थोड़ी सी बारिश में पानी भर जाता है, नाली की सफाई नहीं हुई।',
      'Blocked drain near Lashkar Chowk causing waterlogging and traffic jam.',
    ],
  },
  {
    id: 'RC-105',
    title: 'Primary Health Centre (PHC) Doctor Roster Gap',
    titleHi: 'प्राथमिक स्वास्थ्य केंद्र (PHC) में डॉक्टर रोस्टर की कमी',
    department: 'Public Health & Family Welfare',
    departmentHi: 'लोक स्वास्थ्य एवं परिवार कल्याण',
    district: 'Rewa',
    districtHi: 'रीवा',
    ward: 'Tehsil · Mauganj',
    wardHi: 'तहसील · मऊगंज',
    repeatCount: 17,
    uniqueCitizens: 15,
    trend: '+9%',
    severity: 'medium',
    languages: ['Hindi'],
    rootCause:
      'Morning OPD doctor deputed to district camp 3 days/week without substitute roster, leaving 60+ patients unattended.',
    rootCauseHi:
      'सुबह के OPD डॉक्टर की सप्ताह में 3 दिन जिला शिविर में ड्यूटी लगने और वैकल्पिक रोस्टर न होने से 60+ मरीज बिना इलाज लौट जाते हैं।',
    preventiveAction:
      'Implement rotating tele-consultation + backup AYUSH/MO roster on camp days.',
    preventiveActionHi:
      'शिविर के दिनों में रोटेटिंग टेली-परामर्श और वैकल्पिक आयुष/चिकित्सा अधिकारी रोस्टर लागू करें।',
    expectedImpact: 'Cuts OPD absence complaints by ~85%',
    expectedImpactHi: 'OPD अनुपस्थिति की ~85% शिकायतें कम होंगी',
    status: 'Recommended',
    sampleComplaints: [
      'मऊगंज स्वास्थ्य केंद्र में डॉक्टर नहीं मिलते, मरीज परेशान होकर लौट जाते हैं।',
    ],
  },
  {
    id: 'RC-106',
    title: 'damaged Streetlights & Potholes on Temple Corridor',
    titleHi: 'मंदिर मार्ग पर खराब स्ट्रीट लाइट और गड्ढे',
    department: 'Public Works Department (PWD)',
    departmentHi: 'लोक निर्माण विभाग (PWD)',
    district: 'Ujjain',
    districtHi: 'उज्जैन',
    ward: 'Ward 9 · Freeganj',
    wardHi: 'वार्ड 9 · फ्रीगंज',
    repeatCount: 14,
    uniqueCitizens: 12,
    trend: '+8%',
    severity: 'low',
    languages: ['Hindi', 'English'],
    rootCause:
      'Heavy pilgrim bus traffic has damaged asphalt patching near Freeganj overbridge, and timer relay failure keeps 18 LED poles off.',
    rootCauseHi:
      'फ्रीगंज ओवरब्रिज के पास भारी बस यातायात से सड़क पर गड्ढे हो गए हैं और टाइमर रिले खराब होने से 18 स्ट्रीट लाइट बंद हैं।',
    preventiveAction:
      'Resurface with M40 paver blocks + replace automated astronomical timer relay.',
    preventiveActionHi:
      'M40 पेवर ब्लॉक से मरम्मत करें और स्वचालित टाइमर रिले बदलें।',
    expectedImpact: 'Cuts night-safety & road complaints by ~78%',
    expectedImpactHi: 'सड़क और स्ट्रीट लाइट की ~78% शिकायतें कम होंगी',
    status: 'Verified',
    sampleComplaints: [
      'फ्रीगंज ब्रिज के पास सड़क पर बड़े गड्ढे हैं और रात में स्ट्रीट लाइट बंद रहती है।',
    ],
  },
  {
    id: 'RC-107',
    title: 'Irregular Handpump & Borewell Maintenance',
    titleHi: 'हैंडपंप और बोरवेल की अनियमित मरम्मत',
    department: 'Public Health Engineering (PHE)',
    departmentHi: 'लोक स्वास्थ्य यांत्रिकी (PHE)',
    district: 'Sagar',
    districtHi: 'सागर',
    ward: 'Block · Bina',
    wardHi: 'ब्लॉक · बीना',
    repeatCount: 16,
    uniqueCitizens: 14,
    trend: '+11%',
    severity: 'low',
    languages: ['Hindi'],
    rootCause:
      'Groundwater table drop of 12 ft in Bina block left 9 handpumps dry due to missing riser-pipe extensions.',
    rootCauseHi:
      'बीना ब्लॉक में भूजल स्तर 12 फीट नीचे जाने और अतिरिक्त राइज़र पाइप न होने से 9 हैंडपंप सूख गए हैं।',
    preventiveAction:
      'Add 20-ft GI riser-pipe extensions + pre-summer mobile handpump repair van.',
    preventiveActionHi:
      '20 फीट GI राइज़र पाइप जोड़ें और मोबाइल हैंडपंप मरम्मत वैन तैनात करें।',
    expectedImpact: 'Restores drinking water & stops ~80% repeat calls',
    expectedImpactHi: 'पेयजल बहाल होगा और ~80% दोहराव कॉल रुकेंगी',
    status: 'In Progress',
    sampleComplaints: [
      'बीना ब्लॉक में हैंडपंप से पानी नहीं आ रहा है, 2 बार शिकायत के बाद भी सुधार नहीं हुआ।',
    ],
  },
  {
    id: 'RC-108',
    title: 'Rural Feeder Voltage Drop & Irrigation Motor Burnout',
    titleHi: 'ग्रामीण फीडर वोल्टेज गिरावट और मोटर जलने की समस्या',
    department: 'Energy (MPPKVVCL)',
    departmentHi: 'ऊर्जा विभाग (MPPKVVCL)',
    district: 'Satna',
    districtHi: 'सतना',
    ward: 'Tehsil · Maihar',
    wardHi: 'तहसील · मैहर',
    repeatCount: 21,
    uniqueCitizens: 18,
    trend: '+15%',
    severity: 'medium',
    languages: ['Hindi'],
    rootCause:
      'Single-phase capacitor bank failure on Maihar rural feeder causes voltage to dip below 160V during irrigation hours.',
    rootCauseHi:
      'मैहर ग्रामीण फीडर पर कैपेसिटर बैंक खराब होने से सिंचाई के समय वोल्टेज 160V से नीचे गिर जाता है।',
    preventiveAction:
      'Install 600 kVAR automatic capacitor bank + schedule feeder-level voltage audit.',
    preventiveActionHi:
      '600 kVAR स्वचालित कैपेसिटर बैंक लगाएं और फीडर वोल्टेज ऑडिट करें।',
    expectedImpact: 'Prevents ~84% low-voltage repeat grievances',
    expectedImpactHi: 'कम वोल्टेज की ~84% दोहराव शिकायतें रुकेंगी',
    status: 'Recommended',
    sampleComplaints: [
      'मैहर क्षेत्र में वोल्टेज बहुत कम आ रहा है, किसानों की मोटर जल रही है।',
    ],
  },
]

export const MP_DISTRICTS = [
  { name: 'Bhopal', nameHi: 'भोपाल', repeatRate: 38, clusters: 4, topDept: 'Energy', topDeptHi: 'ऊर्जा', risk: 'critical' },
  { name: 'Indore', nameHi: 'इंदौर', repeatRate: 31, clusters: 3, topDept: 'Water (PHE)', topDeptHi: 'पेयजल', risk: 'high' },
  { name: 'Jabalpur', nameHi: 'जबलपुर', repeatRate: 27, clusters: 3, topDept: 'Food & Ration', topDeptHi: 'खाद्य एवं राशन', risk: 'high' },
  { name: 'Gwalior', nameHi: 'ग्वालियर', repeatRate: 19, clusters: 2, topDept: 'Urban Drain', topDeptHi: 'नगरीय नाली', risk: 'medium' },
  { name: 'Rewa', nameHi: 'रीवा', repeatRate: 22, clusters: 2, topDept: 'Health', topDeptHi: 'स्वास्थ्य', risk: 'medium' },
  { name: 'Ujjain', nameHi: 'उज्जैन', repeatRate: 14, clusters: 1, topDept: 'Roads', topDeptHi: 'सड़क', risk: 'low' },
  { name: 'Sagar', nameHi: 'सागर', repeatRate: 16, clusters: 2, topDept: 'Water (PHE)', topDeptHi: 'पेयजल', risk: 'low' },
  { name: 'Satna', nameHi: 'सतना', repeatRate: 21, clusters: 2, topDept: 'Energy', topDeptHi: 'ऊर्जा', risk: 'medium' },
]
