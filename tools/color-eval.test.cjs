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
