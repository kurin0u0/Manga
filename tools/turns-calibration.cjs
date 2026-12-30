const assert = require('node:assert/strict')
const path = require('node:path')
const { ratio } = require('./turns.cjs')
const load = f => require(path.join(__dirname, '../eval/turns/diagnostic', f + '.json'))

function counts(rows) {
  let tp = 0, fp = 0, fn = 0, tn = 0
  for (const { flaw, flagged } of rows) {
    if (flaw) flagged ? tp++ : fn++
    else flagged ? fp++ : tn++
  }
  return { tp, fp, fn, tn, accuracy: ratio(tp + tn, rows.length), precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn), f1: ratio(2 * tp, 2 * tp + fp + fn) }
}
function diagnostic(key, packets, ballots) {
  assert.equal(key.length, 20)
  const groups = new Map(), used = new Set(), rows = []
  for (let i = 0; i < 2; i++) {
    const cases = packets[i], marks = ballots[i]
    assert.equal(cases.length, 10)
    assert.equal(marks.length, 10)
    cases.forEach((c, j) => {
      assert(!used.has(c.id))
      used.add(c.id)
      const label = key.find(k => k.id === c.id && k.packet === i + 1)
      const m = marks[j]
      assert(label && label.group && typeof label.flaw === 'boolean')
      assert.equal(m.id, label.id)
      assert(typeof m.binary === 'string' && /^[01]{5}$/.test(m.binary))
      assert.equal(m.reasons.length, 5)
      assert(m.reasons.every(x => typeof x === 'string' && x.trim()))
      assert(Number.isInteger(label.axis) && label.axis >= 0 && label.axis < 5)
      assert.equal(c.pages.length, 4)
      const pair = groups.get(label.group) || []
      pair.push({ ...c, ...label })
      groups.set(label.group, pair)
      rows.push({ ...label, flagged: m.binary[label.axis] === '0' })
    })
  }
  assert.equal(groups.size, 10)
  for (const pair of groups.values()) {
    assert.equal(pair.length, 2)
    const [a, b] = pair
    assert(a.axis === b.axis && a.flaw !== b.flaw && a.brief === b.brief && a.packet !== b.packet)
    assert.equal(a.pages.filter((p, i) => p !== b.pages[i]).length, 1)
  }
  const byAxis = Array.from({ length: 5 }, (_, i) => {
    const items = rows.filter(x => x.axis === i)
    assert.equal(items.length, 4)
    return counts(items)
  })
  return { ...counts(rows), byAxis, misses: rows.filter(x => x.flaw !== x.flagged) }
}
if (require.main === module) {
  console.log(JSON.stringify(diagnostic(load('key'), [load('packet1'), load('packet2')],
    [load('result1'), load('result2')]), null, 2))
}
module.exports = { counts, diagnostic }
