const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const { cycle } = require('./skill-cycle.cjs')
const { budget } = require('./turns-select.cjs')

const root = path.resolve(__dirname, '..')
const benchDir = path.join(root, 'eval', 'benchmark-v3')
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex')
const canonical = s => s.normalize('NFKC').trim().toLowerCase()
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'))

test('A2: benchmark-v3 satisfies skill-cycle 7:3 contract (28 train + 21 val + 6 art + 21 sealed exam) and frozen digest', () => {
  const required = [
    'train.json', 'cases.json', 'criteria.json', 'art.json',
    'task.txt', 'rubric.md', 'base.json', 'seal.json', 'freeze.sha256', 'README.md'
  ]
  for (const name of required) {
    assert(fs.existsSync(path.join(benchDir, name)), `missing required file: ${name}`)
  }

  const train = readJson(path.join(benchDir, 'train.json'))
  const cases = readJson(path.join(benchDir, 'cases.json'))
  const criteria = readJson(path.join(benchDir, 'criteria.json'))
  const art = readJson(path.join(benchDir, 'art.json'))
  const base = readJson(path.join(benchDir, 'base.json'))
  const seal = readJson(path.join(benchDir, 'seal.json'))

  assert.equal(train.length, 28, 'expected 28 training story families')
  assert.equal(cases.length, 21, 'expected 21 validation stories')
  assert.equal(criteria.length, 21, 'expected 21 validation criteria')
  assert.equal(art.length, 6, 'expected 6 real-art tasks')
  assert.equal(seal.count, 21, 'expected 21 sealed exam stories')
  assert.equal((train.length + cases.length) * 3, seal.count * 7, 'exact 7:3 split violated')

  // Verify base.json matches current main skills/fujimoto-color budget
  const actualBase = budget(path.join(root, 'skills', 'fujimoto-color'))
  assert.deepEqual(base, actualBase, 'base.json does not match current skills/fujimoto-color budget')

  // Verify freeze.sha256 matches skill-cycle.cjs contract fingerprint
  const contract = ['train.json', 'cases.json', 'criteria.json', 'rubric.md', 'task.txt', 'art.json', 'base.json', 'seal.json']
  const expectedFrozen = sha(JSON.stringify(contract.map(n => [n, sha(fs.readFileSync(path.join(benchDir, n)))])))
  const recordedFrozen = fs.readFileSync(path.join(benchDir, 'freeze.sha256'), 'utf8').trim()
  assert.equal(recordedFrozen, expectedFrozen, 'freeze.sha256 mismatch with frozen contract files')

  // Verify skill-cycle freeze fails on already-frozen directory (wx guard) & structure checks pass
  assert.throws(() => cycle('freeze', benchDir), /EEXIST/)
})

test('A3: validation covers 4/5/6 pages balanced, distinct criteria, and zero cross-family overlap with seal and historical rounds', () => {
  const train = readJson(path.join(benchDir, 'train.json'))
  const cases = readJson(path.join(benchDir, 'cases.json'))
  const criteria = readJson(path.join(benchDir, 'criteria.json'))
  const seal = readJson(path.join(benchDir, 'seal.json'))

  const pageCounts = { 4: 0, 5: 0, 6: 0 }
  for (const c of cases) {
    assert([4, 5, 6].includes(c.pages))
    assert([3, 4].includes(c.turn) && c.turn < c.pages)
    assert(c.brief.length >= 60, `brief too short for ${c.id}`)
    pageCounts[c.pages]++
  }
  assert.deepEqual(pageCounts, { 4: 7, 5: 7, 6: 7 }, 'expected 7 each of 4/5/6 page validation stories')

  // Zero overlap among train, validation, and sealed exam hashed families
  const trainFam = train.map(x => sha(canonical(x.family)))
  const valFam = criteria.map(x => sha(canonical(x.family)))
  const allHashes = [...trainFam, ...valFam, ...seal.families]
  assert.equal(new Set(allHashes).size, 70, 'expected 70 unique story family hashes across train/val/exam')

  // Zero overlap of validation families against historical round families
  const histFamilies = [
    '听见撕纸', '修表交付', '末班车的手', '餐桌第四人',
    '拳台接力', '旧合影的空位', '雨棚的校音', '早班厨房', '末班缆车的手', '玻璃墙排练', '夜班钥匙',
    '海边收线', '新门剪彩',
    '球道解围', '雪地假蹄迹', '蒙眼闻香作弊', '楼际坠影', '搬家转角', '误会的单膝跪地', '花市追车', '碎瓷成鱼'
  ].map(x => sha(canonical(x)))
  const histSet = new Set(histFamilies)
  for (const h of [...valFam, ...seal.families]) {
    assert(!histSet.has(h), 'validation or sealed exam collides with a historical story family')
  }
})

test('A4: 40-item unpaired calibration set is balanced (4 pos + 4 neg per axis) and scorer handles edge cases', () => {
  const { scoreCalibration } = require('./benchmark-v3-cal.cjs')
  const items = readJson(path.join(benchDir, 'calibration.json'))
  const key = readJson(path.join(benchDir, 'calibration-key.json'))

  assert.equal(items.length, 40, 'expected 40 unpaired calibration items')
  assert.equal(key.length, 40, 'expected 40 calibration key entries')

  const posByAxis = [0, 0, 0, 0, 0]
  const negByAxis = [0, 0, 0, 0, 0]
  const goals = new Set()
  const drafts = new Set()

  items.forEach((it, i) => {
    assert.deepEqual(Object.keys(it).sort(), ['axis', 'draft', 'goal', 'id'], 'calibration item must not leak truth fields')
    const k = key[i]
    assert.equal(it.id, k.id)
    assert.equal(it.axis, k.axis)
    assert([0, 1, 2, 3, 4].includes(it.axis))
    assert.equal(typeof k.hasDefect, 'boolean')
    assert(typeof k.rationale === 'string' && k.rationale.trim().length > 5)
    goals.add(canonical(it.goal))
    drafts.add(canonical(it.draft))
    if (k.hasDefect) posByAxis[it.axis]++
    else negByAxis[it.axis]++
  })

  // Strictly unpaired: every single goal and draft must be unique!
  assert.equal(goals.size, 40, 'calibration goals must all be distinct (strictly unpaired)')
  assert.equal(drafts.size, 40, 'calibration drafts must all be distinct (strictly unpaired)')
  assert.deepEqual(posByAxis, [4, 4, 4, 4, 4], 'expected 4 positive items per axis')
  assert.deepEqual(negByAxis, [4, 4, 4, 4, 4], 'expected 4 hard-negative items per axis')

  // Perfect predictions pass
  const perfect = key.map(k => ({ id: k.id, predictedDefect: k.hasDefect, evidence: 'exact observation' }))
  const resPerfect = scoreCalibration(items, key, perfect)
  assert.equal(resPerfect.tp, 20)
  assert.equal(resPerfect.tn, 20)
  assert.equal(resPerfect.fp, 0)
  assert.equal(resPerfect.fn, 0)
  assert.equal(resPerfect.f1, 1)
  assert.equal(resPerfect.pass, true)

  // All-defect paranoid judge fails on falsePositiveRate
  const paranoid = key.map(k => ({ id: k.id, predictedDefect: true, evidence: 'always reject' }))
  const resParanoid = scoreCalibration(items, key, paranoid)
  assert.equal(resParanoid.fp, 20)
  assert.equal(resParanoid.falsePositiveRate, 1)
  assert.equal(resParanoid.pass, false)

  // All-clean lenient judge safely handles 0 precision denominator without NaN
  const lenient = key.map(k => ({ id: k.id, predictedDefect: false, evidence: 'always accept' }))
  const resLenient = scoreCalibration(items, key, lenient)
  assert.equal(resLenient.tp, 0)
  assert.equal(resLenient.precision, null)
  assert.equal(resLenient.f1, null)
  assert.equal(resLenient.pass, false)

  // Missing or duplicate prediction rejected
  assert.throws(() => scoreCalibration(items, key, perfect.slice(1)))
})

test('A5 & A6: v3 docs and benchmark files contain zero private vault, Drive URL, local path, or email leaks', () => {
  const filesToScan = [
    'docs/dataset-v3/spec-neon.md',
    'docs/dataset-v3/ac-neon.md',
    'docs/dataset-v3/design-neon.md',
    'docs/dataset-v3/review-neon.md',
    'docs/adr/0009-dataset-v3-neon.md',
    'docs/01-requirements/data-reports/fujimoto-manga-study-v3-neon.md',
    'docs/fujimoto-study/readings-v3-motion-neon.md',
    'eval/benchmark-v3/README.md',
    'eval/benchmark-v3/train.json',
    'eval/benchmark-v3/cases.json',
    'eval/benchmark-v3/criteria.json',
    'eval/benchmark-v3/art.json',
    'eval/benchmark-v3/seal.json',
    'eval/benchmark-v3/calibration.json',
    'eval/benchmark-v3/calibration-key.json',
  ]
  const forbidden = [
    /drive\.google\.com/i,
    /docs\.google\.com/i,
    /\/home\/antigravity/i,
    /\.gemini\/jetski/i,
    /\/opt\/antigravity\/tokens/i,
    /[A-Za-z0-9._%+-]+@gmail\.com/i,
    /sealed_exam_v3_vault/i,
  ]
  for (const rel of filesToScan) {
    const full = path.join(root, rel)
    assert(fs.existsSync(full), `missing deliverable: ${rel}`)
    const txt = fs.readFileSync(full, 'utf8')
    for (const pat of forbidden) {
      assert(!pat.test(txt), `forbidden pattern ${pat} found in ${rel}`)
    }
  }
})
