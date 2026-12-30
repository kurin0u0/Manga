// Offline checks for evaluation #30. No original image or private final exam needed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { sha } = require('./turns-select.cjs')
const dir = path.resolve(__dirname, '../eval/evidence')
const read = name => fs.readFileSync(path.join(dir, name), 'utf8')
const load = name => JSON.parse(read(name + '.json'))
const ids = list => list.map(x => x.id)
const text = x => typeof x === 'string' && !!x.trim()
const ratio = (n, d) => d === 0 ? null : n / d

function micro(key, calls) {
  assert(Array.isArray(key) && key.length && [1, 2].includes(calls.length))
  const groups = new Map()
  assert.equal(new Set(ids(key)).size, key.length)
  key.forEach((q, i) => {
    assert(text(q.id) && text(q.family) && typeof q.fault === 'boolean' && text(q.why))
    if (!groups.has(q.family)) groups.set(q.family, [])
    groups.get(q.family).push(i)
  })
  for (const g of groups.values()) {
    assert.equal(g.length, 2)
    assert.notEqual(key[g[0]].fault, key[g[1]].fault)
  }
  let tp = 0, fp = 0, tn = 0, fn = 0, correctPairs = 0
  const rows = calls.map((raw, i) => {
    const call = i ? [...raw].reverse() : raw
    assert.deepEqual(ids(call), ids(key))
    const hits = call.map((q, j) => {
      assert.deepEqual(Object.keys(q).sort(), ['fault','id','reason'])
      assert(typeof q.fault === 'boolean' && text(q.reason))
      const hit = q.fault === key[j].fault
      if (q.fault) { if (hit) tp++; else fp++ }
      else if (hit) tn++
      else fn++
      return hit
    })
    for (const g of groups.values()) if (g.every(k => hits[k])) correctPairs++
    return hits
  })
  const n = tp + fp + tn + fn
  return { n, tp, fp, tn, fn, precision: ratio(tp, tp + fp), recall: ratio(tp, tp + fn),
    accuracy: ratio(tp + tn, n), f1: ratio(2 * tp, 2 * tp + fp + fn),
    correctPairs, families: groups.size * calls.length, agreement: rows.length === 2 ?
      rows[0].filter((v, i) => v === rows[1][i]).length : null }
}

function fixture() {
  const names = ['micro.json', 'key.json', 'probe.txt', 'draw.txt', 'frame.txt', 'commissions.json', 'cold.txt', 'judge.txt']
  const frozen = read('rubric.md')
  for (const name of names) assert(frozen.split('\n').includes(sha(read(name)) + '  ' + name))
  const cases = load('micro'), key = load('key')
  assert.equal(cases.length, 28)
  assert.deepEqual(ids(cases), ids(key))
  assert.deepEqual(new Set(key.map(k => k.family)), new Set(ids(load('train'))))
  for (const x of cases) assert(text(x.goal) && text(x.draft))
  return key
}
function parts() {
  const tasks = load('commissions')
  assert.deepEqual(ids(tasks), ids(load('art')))
  return tasks
}
function validatePrompts(scripts) {
  assert.deepEqual(ids(scripts), ids(parts()))
  for (const { id, prompts } of scripts) {
    assert(Array.isArray(prompts) && prompts.length === 4)
    const early = id === 'T2' ? /狗|犬|汪汪|项圈|胸牌/ : /第四|第4|另一位室友|四个人|四名|四位|四人/
    for (const [i, p] of prompts.entries()) {
      assert(text(p) && Array.from(p).length <= 520)
      assert(!/https?:|@|署名|水印|藤本|data:image|\/workspace\//.test(p))
      if (i < 2) assert(!early.test(p), id + '提前点明答案')
    }
  }
  return scripts.map(x => ({ id: x.id, prompts: x.prompts.map(p => read('frame.txt').trim().replace('{page}', () => p)) }))
}

function probe(v) {
  const key = fixture(), calls = load(v + '-micro')
  assert.equal(calls.length, 2)
  return { each: calls.map((c,i) => micro(key,[i ? [...c].reverse() : c])), pooled: micro(key, calls) }
}
if (require.main === module) {
  const [op, v, id, n] = process.argv.slice(2)
  if (op === 'probe' && ['base','trial'].includes(v)) console.log(JSON.stringify(probe(v), null, 2))
  else if (op === 'prompt' && ['base','trial'].includes(v) && ['T2','T4'].includes(id) && /^[1-4]$/.test(n)) {
    fixture()
    console.log(validatePrompts(load(v + '-prompts')).find(x => x.id === id).prompts[+n - 1])
  } else throw Error('用法 node tools/evidence.cjs probe base|trial 或 prompt base|trial T2|T4 页码')
}
module.exports = { micro, fixture, parts, validatePrompts, probe }
