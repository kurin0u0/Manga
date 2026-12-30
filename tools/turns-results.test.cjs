const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { compare, promptFor, contract } = require('./turns.cjs')
const { combined, exam, sha } = require('./turns-select.cjs')
const root = path.resolve(__dirname, '../eval/turns')
const record = name => JSON.parse(fs.readFileSync(path.join(root, name + '.json'), 'utf8'))

test('both frozen boards and their reference graph agree with the first-use log', () => {
  const first = record('v1-pages').pages
  const second = record('v2-pages').pages
  assert.equal(first.length, 8)
  assert.equal(second.length, 8)
  assert.equal(new Set(first.map(x => x.prompt)).size, 8)
  assert.equal(second.filter(x => x.reuse).length, 4)
  for (const p of second) {
    const prior = first.find(q => q.id === p.id)
    assert.equal(promptFor('v2', p.id), p.prompt)
    assert.equal(promptFor('v1', p.id), prior.prompt)
    assert.equal(p.reuse || p.source, 'v1/' + p.id)
    if (p.reuse) {
      assert.equal(p.prompt, prior.prompt)
      assert.deepEqual(p.refs, prior.refs)
    } else assert.notEqual(p.prompt, prior.prompt)
    assert.equal(p.prompt.split('署名位置').length, 2)
    if (p.id[1] < '3') assert.doesNotMatch(p.prompt, /蜜蜂|昆虫|小蜂|仙人球|仙人掌|盆栽/)
  }
  for (const story of Object.values(contract.stories)) {
    assert.equal(story.pages.length, 4)
    assert(story.pages.every(p => p.length === 4))
    assert.equal(story.bridges.length, 3)
    assert(story.bridges.every(b => b.length === 2))
    assert.equal(story.anchors.length, 2)
  }
})

test('independent reading records do not overrule a missing prop in the printed portraits', () => {
  const a = record('v1'), b = record('v2')
  const c = compare(a, b)
  assert.equal(c.v1.bridges, 12)
  assert.equal(c.v2.bridges, 11)
  assert.equal(c.v1.joint, 4)
  assert.equal(c.v2.joint, 4)
  assert.equal(c.promote, false)
  for (const p of record('v2-pages').pages.filter(x => x.reuse)) {
    assert.deepEqual(a.pages.find(x => x.id === p.id).samples, b.pages.find(x => x.id === p.id).samples)
  }
  const checked = combined()
  assert.equal(checked.v1.images.sum, 16)
  assert.equal(checked.v2.images.sum, 18)
  assert.deepEqual([checked.v1.validation.sum, checked.v2.validation.sum], [40, 40])
  assert.equal(checked.keep, false)
  assert.equal(checked.selected, 'v1')
  const [x, y] = record('validation-judges')
  const labels = j => [...j.v1, ...j.v2].map(q => q.alias).sort()
  assert.equal(new Set(labels(x)).size, 8)
  assert.deepEqual(labels(x), [...x.order].sort())
  assert.deepEqual(x.order, [...y.order].reverse())
  assert.deepEqual(labels(x), labels(y))
  for (const v of ['v1','v2']) {
    for (const p of x[v]) assert.equal(y[v].find(t => t.id === p.id).alias, p.alias)
  }
})

test('aggregate final exam is tied to the precommitted test, selected package and task', () => {
  const publicScore = record('exam'), seal = record('seal'), chosen = combined()
  assert.equal(publicScore.tasks, seal.count)
  assert.equal(publicScore.pages, 30)
  assert.equal(publicScore.version, chosen.selected)
  assert.equal(publicScore.skill, chosen.chosenHash)
  const task = sha(fs.readFileSync(path.join(root, 'task.txt')))
  assert.equal(publicScore.digest, sha([seal.casesSha256, seal.provenanceSha256, publicScore.skill, task].join('\n')))
  assert.equal(publicScore.artifactDigests.length, 3)
  assert(publicScore.artifactDigests.every(x => /^[a-f0-9]{64}$/.test(x)))
  assert.equal(publicScore.passed, exam(publicScore, publicScore.hardErrors === 0))
  assert.equal(publicScore.comparisons, publicScore.tasks * 5)
  assert(publicScore.agree >= 0 && publicScore.agree <= publicScore.comparisons)
  assert.equal(publicScore.sum, 57)
  assert.deepEqual(Object.keys(publicScore).sort(), [
    'agree', 'artifactDigests', 'axes', 'comparisons', 'digest', 'hardErrors', 'pages',
    'passed', 'skill', 'sum', 'tasks', 'version'
  ])
})

test('border measurement ignores single specks and stays separate from the color gate', () => {
  const { topWhitespace } = require('./turns-sample.cjs')
  const pixels = Buffer.alloc(3 * 20 * 3, 255)
  assert.equal(topWhitespace(pixels, 20), 3)
  pixels[0] = 0
  pixels[60] = 120
  pixels[64] = 60
  assert.equal(topWhitespace(pixels, 20), 1)
  assert.throws(() => topWhitespace(pixels, 0))
})

test('post-run proof edits point at actual earlier pages and stay outside the score', () => {
  const proof = record('proof-pages').pages
  const polish = record('polish-pages').pages
  assert.equal(proof.length + polish.length, 6)
  for (const p of [...proof, ...polish]) {
    assert.equal(p.source.split('/')[1], p.id)
    assert.match(p.prompt, /全彩/)
    assert.equal(p.prompt.split('署名位置').length, 2)
  }
  assert.equal(new Set([...proof, ...polish].map(p => p.id)).size, 5)
  assert.equal(Object.hasOwn(record('v2'), 'proof'), false)
})
