import test from 'node:test'
import assert from 'node:assert/strict'
import { INITIAL_CLUSTERS, MP_DISTRICTS } from '../src/data/grievances.js'

test('all 8 MP districts have 4 clusters each (32 total)', () => {
  assert.equal(MP_DISTRICTS.length, 8)
  assert.equal(INITIAL_CLUSTERS.length, 32)
  for (const d of MP_DISTRICTS) {
    const count = INITIAL_CLUSTERS.filter((c) => c.district === d.name).length
    assert.equal(count, 4, `Expected 4 clusters for ${d.name}, got ${count}`)
  }
})

test('all cluster IDs are unique and follow RC-XXX format', () => {
  const ids = INITIAL_CLUSTERS.map((c) => c.id)
  const unique = new Set(ids)
  assert.equal(unique.size, ids.length)
  for (const id of ids) {
    assert.match(id, /^RC-\d{3}$/)
  }
})

test('all clusters have valid severity, status, and non-empty sampleComplaints', () => {
  const validSeverities = new Set(['critical', 'high', 'medium', 'low'])
  const validStatuses = new Set(['Recommended', 'In Progress', 'Verified'])
  for (const c of INITIAL_CLUSTERS) {
    assert.ok(validSeverities.has(c.severity), `Invalid severity on ${c.id}`)
    assert.ok(validStatuses.has(c.status), `Invalid status on ${c.id}`)
    assert.ok(Array.isArray(c.sampleComplaints) && c.sampleComplaints.length >= 1)
    assert.ok(c.repeatCount >= 1)
  }
})
