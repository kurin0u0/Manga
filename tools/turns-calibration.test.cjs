const test = require('node:test')
const assert = require('node:assert/strict')
const { counts, diagnostic } = require('./turns-calibration.cjs')
const load = name => require('../eval/turns/diagnostic/' + name + '.json')
const fresh = () => structuredClone([load('key'), [load('packet1'), load('packet2')], [load('result1'), load('result2')]])

test('calibration only scores the predeclared axis, with error as positive', () => {
  const [k, p, m] = fresh()
  const original = diagnostic(k, p, m)
  assert.equal(original.tp + original.fn, 10)
  assert.equal(original.tn + original.fp, 10)
  const a = k.find(x => x.flaw)
  const b = k.find(x => !x.flaw)
  for (const item of [a, b]) {
    const ballot = m[item.packet - 1].find(y => y.id === item.id)
    ballot.binary = String(item.flaw ? 1 : 0).repeat(5)
  }
  const r = diagnostic(k, p, m)
  assert.ok(r.fn > 0 && r.fp > 0)
  assert.equal(r.misses.length, r.fn + r.fp)
  assert.equal(counts([]).recall, null)
  assert.equal(counts([{ flaw: false, flagged: false }]).precision, null)
})
test('calibration cannot silently swap pairs or accept two changed pages', () => {
  const [k, p, m] = fresh()
  assert.throws(() => diagnostic(k, p, [m[1], m[0]]))
  p[0][0].pages = ['a','b','c','d']
  assert.throws(() => diagnostic(k, p, m))
})
