const test = require('node:test')
const assert = require('node:assert/strict')
const { count, rates, delta, readRecords, evaluate } = require('./color-eval.cjs')

test('micro counts, denominators and directions are not interchangeable', () => {
  const c = count('111100', '110010')
  assert.deepEqual(c, { tp: 2, fp: 1, fn: 2, tn: 1 })
  assert.deepEqual(rates(c), { accuracy: 3/6, precision: 2/3, recall: 2/4, f1: 4/7 })
  assert.deepEqual(rates(count('00','00')), { accuracy: 1, precision: null, recall: null, f1: null })
  assert.deepEqual(delta('1100','1010','1101'), { fixed: [2,3], lost: [4] })
})
test('missing, malformed or duplicate observations cannot silently improve results', () => {
  for (const p of ['', '0', '000', '0?', '0 ', 10, null]) assert.throws(() => count('10', p))
  assert.throws(() => count('1?', '10'))
  const row = { group: 'B', set: 'D1', bits: '1100' }
  assert.throws(() => readRecords([row, row]))
  assert.throws(() => readRecords([{ ...row, group: 'Z' }]))
  assert.throws(() => evaluate([], false))
})

test('a wrong-side accessory and extra distractor have different effects on the upgrade gate', () => {
  const gold = require('../eval/color/gold.json')
  const rows = ['A','B','C'].flatMap(group =>
    ['dev','hold','D1','D2'].map(set => ({ group, set, bits: gold[set] })))
  const setBits = (g, k, bits) => { rows.find(r => r.group === g && r.set === k).bits = bits }
  assert.equal(evaluate(rows).upgrade, false)
  setBits('B','D1','111110010000')
  assert.equal(evaluate(rows).upgrade, true)
  setBits('C','D2','111111100000')
  assert.equal(evaluate(rows).upgrade, true)
  setBits('C','D2','111111111000')
  const report = evaluate(rows)
  assert.equal(report.metrics.C.images.fp, 1)
  assert.equal(report.upgrade, false)
  setBits('C','D2', gold.D2)
  setBits('C','hold', '00000000')
  assert.equal(evaluate(rows).upgrade, false)
  assert.throws(() => evaluate(rows.slice(0,-1)))
})

test('public fixtures are complete and the first round can be scored on its own', () => {
  const first = require('../eval/color/first.json')
  const retest = require('../eval/color/retest.json')
  assert.equal(first.length, 6)
  assert.equal(retest.length, 6)
  const initial = evaluate(first, true)
  const final = evaluate([...first, ...retest])
  for (const g of ['A','B']) {
    for (const key of ['dev','D1','D2','images']) {
      assert.deepEqual(initial.metrics[g][key], final.metrics[g][key])
    }
  }
  for (const g of ['A','B','C']) {
    const work = require('../eval/color/outputs/' + g + '.json')
    assert.ok(work.D2a.includes('第三格'))
    assert.match(work.D2b, /上下/)
    for (const prompt of [work.D1, work.D2b]) {
      assert.match(prompt, /全彩/)
      assert.doesNotMatch(prompt, /上次|同上|同前|https?:|@kurin0u0|发布叠印/)
    }
  }
})

test('anonymous reading is compared by key and never overwrites author observations', () => {
  const { compareReader } = require('./color-eval.cjs')
  const reader = require('../eval/color/reader.json')
  const copy = reader.map(row => ({ ...row })).reverse()
  assert.equal(compareReader(reader, copy).agree, 72)
  copy[0].bits = '0' + copy[0].bits.slice(1)
  assert.equal(compareReader(reader, copy).agree, 71)
  assert.throws(() => compareReader(reader, copy.slice(1)))
})
