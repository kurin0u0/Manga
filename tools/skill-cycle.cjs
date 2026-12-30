// Single-run, offline comparison. Keep the private directory outside version control.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { budget, eligible, sha, lock, mark, votes } = require('./turns-select.cjs')

const file = (d, name) => path.join(d, name)
const read = (d, name) => fs.readFileSync(file(d, name), 'utf8')
const json = (d, name) => JSON.parse(read(d, name + '.json'))
const digest = (d, name) => sha(fs.readFileSync(file(d, name)))
const fingerprint = x => sha(JSON.stringify(x))
const text = s => typeof s === 'string' && !!s.trim()
const validHash = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
const int = x => Number.isSafeInteger(x) && x >= 0
const canonical = s => s.normalize('NFKC').trim().toLowerCase()
const fields = (x, names) => assert.deepEqual(Object.keys(x).sort(), names.split(' ').sort())
const unique = xs => assert.equal(new Set(xs).size, xs.length, '重复标识或摘要')
const rows = a => assert(Array.isArray(a) && a.length > 0)
const ids = a => a.map(x => x.id)
const versions = ['base', 'trial']
const contract = ['train.json', 'cases.json', 'criteria.json', 'rubric.md', 'task.txt', 'art.json', 'base.json', 'seal.json']
const evidence = ['base-pages.json', 'trial-pages.json', 'trial.json', 'judges.json', 'images.json', 'artifacts.json']
const privateFiles = ['result.json', 'judge1.json', 'judge2.json']

function checkLabels(a) {
  rows(a)
  assert(ids(a).every(text))
  unique(ids(a).map(canonical))
}
function five(a) {
  assert(Array.isArray(a) && a.length === 5 && a.every(text))
  unique(a.map(canonical))
}
function families(a) {
  return a.map(x => {
    assert(text(x.family))
    return sha(canonical(x.family))
  })
}
function tasks(dir) {
  const qs = json(dir, 'cases'), criteria = json(dir, 'criteria')
  checkLabels(qs)
  assert(Array.isArray(criteria))
  assert.deepEqual(ids(qs), ids(criteria))
  for (const x of qs) {
    fields(x, 'id pages turn brief')
    assert(text(x.brief) && [4, 5, 6].includes(x.pages) && [3, 4].includes(x.turn) && x.turn < x.pages)
  }
  unique(qs.map(x => canonical(x.brief)))
  for (const x of criteria) {
    fields(x, 'id family tests')
    five(x.tests)
  }
  const keys = families(criteria)
  unique(keys)
  return { qs, keys }
}
function seal(dir) {
  const { qs, keys } = tasks(dir)
  return { count: qs.length, families: keys.sort(), cases: digest(dir, 'cases.json'), criteria: digest(dir, 'criteria.json') }
}
function manifest(x) {
  fields(x, 'entry sequence total pass sha256')
  assert([x.entry, x.sequence, x.total].every(int) && x.entry && x.sequence && x.total >= x.entry + x.sequence)
  assert(validHash(x.sha256) && x.pass === eligible(x))
  return x
}
function inspect(dir) {
  const { qs, keys } = tasks(dir)
  const train = json(dir, 'train'), art = json(dir, 'art'), exam = json(dir, 'seal')
  checkLabels(train)
  checkLabels(art)
  for (const x of train) {
    fields(x, 'id family lesson')
    assert(text(x.lesson))
  }
  for (const x of art) {
    fields(x, 'id pages tests')
    assert(ids(train).includes(x.id) && [4, 5, 6].includes(x.pages))
    five(x.tests)
  }
  fields(exam, 'count families cases criteria')
  assert(int(exam.count) && exam.count > 0 && (qs.length + train.length) * 3 === exam.count * 7)
  assert(Array.isArray(exam.families) && exam.families.length === exam.count)
  assert([exam.cases, exam.criteria, ...exam.families].every(validHash))
  unique([...families(train), ...keys, ...exam.families])
  unique([...ids(train), ...ids(qs)].map(canonical))
  assert(text(read(dir, 'task.txt')) && text(read(dir, 'rubric.md')))
  const base = manifest(json(dir, 'base'))
  assert(base.pass)
  let plan = null
  if (fs.existsSync(file(dir,'layout-plan.json'))) {
    plan = json(dir,'layout-plan')
    checkLabels(plan)
    assert.deepEqual(ids(plan),ids(art))
    plan.forEach((x,i) => {
      fields(x,'id counts')
      assert(Array.isArray(x.counts) && x.counts.length===art[i].pages)
      assert(x.counts.every(n=>int(n) && n>0))
    })
  }
  const inputs = plan ? [...contract, 'layout-plan.json'] : contract
  const frozen = fingerprint(inputs.map(n => [n, digest(dir, n)]))
  return { qs, art, exam, base, frozen, plan }
}

// A page-by-page plan is optional. Unplanned diagnostics cannot change older decisions.
function compareLayouts(dir, plan, prints) {
  if (!plan) {
    assert(!fs.existsSync(file(dir,'layouts.json')), '格数表没有预先登记的契约')
    return null
  }
  const actual=json(dir,'layouts')
  checkLabels(actual)
  assert.deepEqual(ids(actual),ids(plan))
  const totals={pages:0,base:0,trial:0}
  actual.forEach((x,i)=>{
    fields(x,'id base trial')
    const requested=plan[i].counts
    totals.pages+=requested.length
    for (const v of versions) {
      assert(Array.isArray(x[v]) && x[v].length===requested.length)
      x[v].forEach((page,j)=>{
        fields(page,'sha256 count')
        assert.equal(page.sha256,prints[i][v][j])
        assert(int(page.count) && page.count>0)
        if (page.count===requested[j]) totals[v]++
      })
    }
  })
  return totals
}

function assess(dir, fixed) {
  const { qs, art, base, frozen } = fixed
  assert.equal(read(dir, 'freeze.sha256').trim(), frozen)
  const scripts = json(dir, 'judges'), images = json(dir, 'images')
  for (const pair of [scripts, images]) {
    checkLabels(pair)
    assert.equal(pair.length, 2)
    for (const r of pair) fields(r, 'id base trial')
  }
  unique([...ids(scripts), ...ids(images)].map(canonical))
  const prints = json(dir, 'artifacts'), seen = []
  assert.deepEqual(ids(prints), ids(art))
  prints.forEach((r, i) => {
    fields(r, 'id base trial')
    for (const v of versions) {
      assert(Array.isArray(r[v]) && r[v].length === art[i].pages && r[v].every(validHash))
      seen.push(...r[v])
    }
  })
  unique(seen)
  function score(v, size) {
    const problems = mark(qs, json(dir, v + '-pages'))
    const validation = votes(scripts.map(r => r[v]), qs)
    const imagesRead = votes(images.map(r => r[v]), art)
    return { size, problems, hard: !problems.length && size.pass, validation, images: imagesRead }
  }
  const a = score('base', base), b = score('trial', manifest(json(dir, 'trial')))
  assert(a.hard, '基线不完整，停止比较')
  assert.notEqual(a.size.sha256, b.size.sha256)
  const core = k => [0, 1, 2].every(i => b[k].axes[i] >= a[k].axes[i])
  const checks = {
    hard: b.hard, strictGain: b.validation.sum > a.validation.sum,
    validationCore: core('validation'), imageCore: core('images'), imageVotes: b.images.sum >= a.images.sum
  }
  const layout = compareLayouts(dir, fixed.plan, prints)
  if (layout) checks.layout = layout.trial === layout.pages
  const keep = Object.values(checks).every(Boolean)
  const selected = keep ? 'trial' : 'base', skill = (keep ? b : a).size.sha256
  const records = layout ? [...evidence,'layouts.json'] : evidence
  const binding = fingerprint([frozen, records.map(n => [n, digest(dir, n)]), selected, skill])
  return { base: a, trial: b, ...(layout ? {layout} : {}), checks, keep, selected, skill, binding }
}

function passes(x) {
  return x.hardErrors === 0 && x.sum >= x.tasks * 8 && x.axes.slice(0, 3).every(v => v * 2 >= 3 * x.tasks)
}
function verify(x, exam, result) {
  fields(x, 'version digest skill tasks pages hardErrors axes sum agree comparisons passed artifactDigests')
  assert.equal(x.version, result.selected)
  assert.equal(x.skill, result.skill)
  assert.equal(x.digest, result.binding)
  assert.equal(x.tasks, exam.count)
  assert(int(x.pages) && x.pages >= x.tasks * 4 && x.pages <= x.tasks * 6 && int(x.hardErrors))
  assert(Array.isArray(x.axes) && x.axes.length === 5 && x.axes.every(v => int(v) && v <= 2 * x.tasks))
  const total = a => a.reduce((s, v) => s + v, 0)
  assert.equal(total(x.axes), x.sum)
  assert.equal(x.comparisons, x.tasks * 5)
  const different = x.comparisons - x.agree
  assert(int(x.agree) && different >= total(x.axes.map(v => v % 2)))
  assert(different <= total(x.axes.map(v => Math.min(v, 2 * x.tasks - v))) && (x.sum - different) % 2 === 0)
  assert(Array.isArray(x.artifactDigests) && x.artifactDigests.length === 3 && x.artifactDigests.every(validHash))
  unique(x.artifactDigests)
  assert.equal(x.passed, passes(x))
  return x
}

function cycle(op, dir, vault) {
  if (op === 'seal') return seal(dir)
  const fixed = inspect(dir)
  if (op === 'freeze') {
    lock(file(dir, 'freeze.sha256'), fixed.frozen)
    return { frozen: fixed.frozen }
  }
  const res = assess(dir, fixed)
  if (op === 'score') return res
  if (op === 'verify') return verify(json(dir, 'exam'), fixed.exam, res)
  assert(['start', 'finish'].includes(op) && vault)
  // Never put the vault, a link to it, or its logs in a public directory.
  const relative = path.relative(fs.realpathSync(dir), fs.realpathSync(vault))
  assert(relative.startsWith('..' + path.sep) || path.isAbsolute(relative))
  assert.deepEqual(seal(vault), fixed.exam)
  assert.equal(digest(vault, 'task.txt'), digest(dir, 'task.txt'))
  assert.equal(budget(file(vault, 'skill')).sha256, res.skill)
  const started = file(vault, 'started.sha256'), done = file(vault, 'completed.sha256')
  if (op === 'start') {
    assert(!fs.existsSync(done) && !privateFiles.some(n => fs.existsSync(file(vault, n))))
    lock(started, res.binding)
    return { started: true, digest: res.binding }
  }
  assert.equal(fs.readFileSync(started, 'utf8').trim(), res.binding)
  const questions = json(vault, 'cases')
  const pair = [json(vault, 'judge1'), json(vault, 'judge2')]
  checkLabels(pair)
  for (const r of pair) fields(r, 'id rows')
  unique([...ids(pair), ...ids(json(dir, 'judges')), ...ids(json(dir, 'images'))].map(canonical))
  const hardErrors = mark(questions, json(vault, 'result')).length
  const counts = votes(pair.map(r => r.rows), questions)
  const record = {
    version: res.selected, digest: res.binding, skill: res.skill, tasks: questions.length,
    pages: questions.reduce((s, q) => s + q.pages, 0), hardErrors, ...counts,
    artifactDigests: privateFiles.map(n => digest(vault, n))
  }
  record.passed = passes(record)
  verify(record, fixed.exam, res)
  lock(done, fingerprint(record))
  return record
}

if (require.main === module) {
  const [op, dir, vault] = process.argv.slice(2)
  const privateOperation = ['seal', 'start', 'finish'].includes(op)
  try {
    assert(dir && ['seal', 'freeze', 'score', 'start', 'finish', 'verify'].includes(op), '参见 docs/core/evaluation-astra.md')
    console.log(JSON.stringify(cycle(op, dir, vault), null, 2))
  } catch (err) {
    console.error(privateOperation ? '操作未完成，请保管人核对冻结文件、判票格式和一次性记录。' : err.message)
    process.exitCode = 1
  }
}
module.exports = { cycle }
