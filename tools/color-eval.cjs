// Recompute the fixed evaluation from public synthetic labels. No network or image files.
const fs = require('node:fs')
const path = require('node:path')
const base = path.resolve(__dirname, '../eval/color')
const gold = require(path.join(base, 'gold.json'))
const cases = require(path.join(base, 'cases.json'))
const assert = require('node:assert/strict')

function count(expected, observed) {
  for (const bits of [expected, observed]) {
    assert.equal(typeof bits, 'string', 'labels must be bit strings')
    assert.ok(bits.length && !/[^01]/.test(bits), 'empty or invalid label')
  }
  assert.equal(observed.length, expected.length, 'label count mismatch')
  const c = { tp: 0, fp: 0, fn: 0, tn: 0 }
  for (let i = 0; i < expected.length; i++) {
    const hit = observed[i] === expected[i]
    c[(hit ? 't' : 'f') + (observed[i] === '1' ? 'p' : 'n')]++
  }
  return c
}

function rates({ tp, fp, fn, tn }) {
  const div = (n, d) => d ? n/d : null
  return {
    accuracy: div(tp + tn, tp + tn + fp + fn),
    precision: div(tp, tp + fp),
    recall: div(tp, tp + fn),
    f1: div(2*tp, 2*tp + fp + fn)
  }
}

function delta(expected, prev, next) {
  count(expected, prev)
  count(expected, next)
  const fixed = [], lost = []
  for (let i = 0; i < expected.length; i++) {
    if (prev[i] !== next[i]) (next[i] === expected[i] ? fixed : lost).push(i + 1)
  }
  return { fixed, lost }
}

function readRecords(rows) {
  const table = new Map()
  for (const row of rows) {
    const k = row.group + '/' + row.set
    assert.ok(['A','B','C'].includes(row.group), 'unknown group')
    assert.ok(['dev','hold','D1','D2'].includes(row.set), 'unknown set')
    assert.ok(!table.has(k), 'duplicate ' + k)
    count(gold[row.set], row.bits)
    table.set(k, row.bits)
  }
  return table
}

function evaluate(rows, first = false) {
  const table = readRecords(rows)
  const groups = first ? ['A','B'] : ['A','B','C']
  const sets = first ? ['dev','D1','D2'] : ['dev','hold','D1','D2']
  const metrics = {}, changes = {}
  for (const set of sets) {
    const entries = cases[set] || gold.features[set]
    assert.equal(entries.length, gold[set].length)
    for (const group of groups) assert.ok(table.has(group + '/' + set), 'missing ' + group + '/' + set)
  }
  for (const group of groups) {
    const record = metrics[group] = {}
    for (const set of [...sets, 'images']) {
      const keys = set === 'images' ? ['D1','D2'] : [set]
      const observed = keys.map(k => table.get(group + '/' + k)).join('')
      const expected = keys.map(k => gold[k]).join('')
      const c = count(expected, observed)
      const result = record[set] = { ...c, ...rates(c) }
      if (['D1','D2'].includes(set)) result.passed = c.tp >= 7 && c.fp === 0
    }
  }
  for (let i = 1; i < groups.length; i++) {
    const [a, b] = groups.slice(i-1, i+1)
    const diff = changes[a + '->' + b] = {}
    for (const k of sets) diff[k] = delta(gold[k],table.get(a+'/'+k),table.get(b+'/'+k))
  }
  const report = { metrics, changes }
  if (!first) {
    const {B,C} = metrics
    report.upgrade = C.hold.accuracy >= B.hold.accuracy && C.images.accuracy > B.images.accuracy &&
      C.D1.passed && C.D2.passed
  }
  return report
}

function compareReader(rows, reader) {
  const author = readRecords(rows)
  const blind = readRecords(reader)
  assert.equal(blind.size, 6)
  const disagreements = {}
  let total = 0, agree = 0
  for (const g of ['A','B','C']) {
    for (const set of ['D1','D2']) {
      const key = g + '/' + set
      const a = author.get(key), b = blind.get(key)
      const c = count(a, b)
      total += a.length
      agree += c.tp + c.tn
      if (a !== b) disagreements[key] = delta(gold[set], a, b)
    }
  }
  return { agree, total, disagreements }
}

module.exports = { count, rates, delta, readRecords, evaluate, compareReader }
if (require.main === module) {
  const args = process.argv.slice(2)
  assert.ok(args.length === 0 || (args.length === 1 && args[0] === '--first'), 'expected [--first]')
  const first = !!args.length
  const rows = ['first', ...(first ? [] : ['retest'])].flatMap(name =>
    JSON.parse(fs.readFileSync(path.join(base,name+'.json'),'utf8')))
  const report = evaluate(rows, first)
  if (!first) report.reader = compareReader(rows, require(path.join(base, 'reader.json')))
  console.log(JSON.stringify(report, null, 2))
}
