const test = require('node:test')
const assert = require('node:assert/strict')
const { budget, choice, exam, mark, votes, eligible, sha, combined, lock } = require('./turns-select.cjs')
const questions = require('../eval/turns/validation.json')
const fs = require('node:fs'), os = require('node:os'), path = require('node:path')
const plan = () => questions.map(t => ({ id: t.id, pages: Array.from({ length: t.pages }, (_, i) =>
  ({ page: i + 1, color: '蓝色工装', panels: ['鞋尖触地', '影子拉长'] })) }))
const points = a => ({ axes: a, sum: a.reduce((s, x) => s + x, 0) })
const pack = (val, art, good = true) => ({ validation: points(val), images: points(art), hard: good })
function pair() {
  return [pack([4, 6, 6, 5, 5], [2, 3, 4, 4, 4]), pack([5, 6, 6, 5, 5], [3, 3, 4, 4, 4]), true]
}
test('validation requires strict improvement even when a repair improves the developer images', () => {
  assert.equal(choice(...pair()).keep, true)
  for (const [v, art] of [
    [[4, 6, 6, 5, 5], [4, 4, 4, 4, 4]],
    [[3, 8, 8, 8, 8], [4, 4, 4, 4, 4]],
    [[5, 8, 8, 8, 8], [4, 2, 4, 4, 4]],
    [[5, 8, 8, 8, 8], [2, 3, 4, 2, 4]]
  ]) assert.equal(choice(pair()[0], pack(v, art), true).keep, false)
  assert.equal(choice(pair()[0], pair()[1], false).keep, false)
  assert.equal(choice(pair()[0], { ...pair()[1], hard: false }, true).keep, false)
})
test('hard checks recognise missing pages, speech fields and oversized scripts', () => {
  assert.deepEqual(mark(questions, plan()), [])
  for (const change of [
    p => p.reverse(), p => p[0].pages.pop(), p => { p[0].pages[0].page = 2 },
    p => { p[1].pages[0].dialog = '不该出现' }, p => { p[0].pages[1].panels = ['一'] },
    p => { p[0].pages[1].color = '大'.repeat(300) }, p => { p[0].pages[0].color = '' }
  ]) {
    const p = plan()
    change(p)
    assert.ok(mark(questions, p).length)
  }
  assert.throws(() => mark([{ ...questions[0], turn: 9 }], [plan()[0]]))
  const b = budget(path.resolve(__dirname, '../skills/fujimoto-color'))
  assert.equal(b.pass, true)
  assert.equal(eligible({ entry: 2501, sequence: 1500, total: 33000 }), false)
  assert.equal(eligible({ entry: 2500, sequence: 1501, total: 33000 }), false)
  assert.equal(eligible({ entry: 2500, sequence: 1500, total: 33001 }), false)
})
test('no perfect score from a missing reader or duplicate ballot', () => {
  const a = questions.map(q => ({ id: q.id, binary: '11111', reasons: ['1a','2b','3c','4d','5e'] }))
  const b = structuredClone(a)
  b[0].binary = '10011'
  assert.equal(votes([a, b], questions).sum, 38)
  assert.throws(() => votes([a], questions))
  b[1].reasons.pop()
  assert.throws(() => votes([a, b], questions))
  b[1] = b[0]
  assert.throws(() => votes([a, b], questions))
})
test('closed exam reports refuse repeated runs and core failures', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sealed-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'stamp')
  lock(file, sha('x'))
  assert.throws(() => lock(file, sha('y')))
  assert.equal(exam(points([9, 9, 9, 10, 11]), true), true)
  assert.equal(exam(points([8, 12, 12, 12, 12]), true), false)
  assert.equal(exam(points([9, 9, 9, 10, 10]), true), false)
  assert.equal(exam(points([12, 12, 12, 12, 12]), false), false)
  assert.throws(() => exam(points([13, 12, 12, 12, 12]), true))
})
