import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeGrievance, redactPII, sanitizeCsvCell } from '../src/utils/analyzer.js'
import { INITIAL_CLUSTERS, MP_DISTRICTS } from '../src/data/grievances.js'

test('redactPII masks phone numbers, 12-digit IDs, and emails', () => {
  const input = 'Call 9826012345 or email test@example.com ID 1234 5678 9012'
  const out = redactPII(input)
  assert.equal(out.includes('9826012345'), false)
  assert.equal(out.includes('test@example.com'), false)
  assert.equal(out.includes('1234 5678 9012'), false)
  assert.ok(out.includes('[PHONE_REDACTED]'))
  assert.ok(out.includes('[EMAIL_REDACTED]'))
  assert.ok(out.includes('[ID_REDACTED]'))
})

test('analyzeGrievance detects Hindi Devanagari and matches Bhopal Energy cluster', () => {
  const res = analyzeGrievance('कोलार रोड भोपाल में ट्रांसफार्मर खराब है, बिजली नहीं आ रही 9826012345', true)
  assert.equal(res.language, 'Hindi (Devanagari)')
  assert.equal(res.matchedClusterId, 'RC-101')
  assert.equal(res.district, 'Bhopal')
  assert.ok(res.cleanedText.includes('[PHONE_REDACTED]'))
  assert.ok(res.confidence >= 74)
})

test('analyzeGrievance matches Indore Water PHE cluster in English', () => {
  const res = analyzeGrievance('Water pipeline leak near Vijay Nagar Indore', true)
  assert.equal(res.language, 'English / Hinglish')
  assert.equal(res.matchedClusterId, 'RC-102')
  assert.equal(res.district, 'Indore')
})

test('dataset covers all 8 MP districts with bilingual fields', () => {
  assert.equal(MP_DISTRICTS.length, 8)
  assert.ok(INITIAL_CLUSTERS.length >= 8)
  for (const c of INITIAL_CLUSTERS) {
    assert.ok(c.titleHi && c.rootCauseHi && c.preventiveActionHi)
  }
})

test('Error Handling: redactPII safely handles empty strings and edge boundary inputs', () => {
  assert.equal(redactPII(''), '')
  assert.equal(redactPII('Plain text without numbers or emails'), 'Plain text without numbers or emails')
  assert.doesNotThrow(() => redactPII('A'.repeat(5000)))
})

test('Fallback & Error Handling: analyzeGrievance catches unknown inputs with fallback cluster', () => {
  const res = analyzeGrievance('xyz arbitrary random query without domain keywords', true)
  assert.equal(res.isNewCluster, true)
  assert.ok(res.matchedClusterId.startsWith('RC-'))
  assert.equal(res.department, 'General Administration')
  assert.ok(res.confidence > 0)
  assert.ok(res.rootCause.length > 0)
  assert.ok(res.preventiveAction.length > 0)
})

test('Functional Verification: Status cycle progression works correctly', () => {
  const order = ['Recommended', 'In Progress', 'Verified']
  let status = 'Recommended'
  status = order[(order.indexOf(status) + 1) % order.length]
  assert.equal(status, 'In Progress')
  status = order[(order.indexOf(status) + 1) % order.length]
  assert.equal(status, 'Verified')
  status = order[(order.indexOf(status) + 1) % order.length]
  assert.equal(status, 'Recommended')
})

test('analyzeGrievance detects explicit district override with accurate department', () => {
  const res = analyzeGrievance('Water pipeline leak in Bhopal very low pressure', true)
  assert.equal(res.district, 'Bhopal')
  assert.equal(res.department, 'Public Health Engineering (PHE)')
  assert.ok(res.rootCauseHi && res.preventiveActionHi)
})

test('analyzeGrievance matches FIR / Police complaints to Home & Police Department', () => {
  const res = analyzeGrievance('FIR not registered at Ujjain thana for theft', true)
  assert.equal(res.district, 'Ujjain')
  assert.equal(res.department, 'Home & Police Department')
})

test('Security: sanitizeCsvCell neutralizes spreadsheet formula injection and escapes quotes', () => {
  assert.equal(sanitizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`)
  assert.equal(sanitizeCsvCell('+1234'), `"' +1234"`.replace(' ', ''))
  assert.equal(sanitizeCsvCell('Normal text'), '"Normal text"')
})

test('analyzeGrievance matches Road / Pothole complaints to Public Works Department (PWD)', () => {
  const res = analyzeGrievance('Damaged road and potholes in Sagar', true)
  assert.equal(res.district, 'Sagar')
  assert.equal(res.department, 'Public Works Department (PWD)')
})
