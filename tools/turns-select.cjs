// Shared mechanical checks for the visible validation split and the private final exam.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { compare } = require('./turns.cjs')
const folder = path.resolve(__dirname, '../eval/turns')
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const data = name => read(path.join(folder, name + '.json'))
const sha = x => createHash('sha256').update(x).digest('hex')
const lock = (f, digest) => fs.writeFileSync(f, digest + '\n', { flag: 'wx', mode: 0o600 })
const length = s => Array.from(s).length
const text = x => typeof x === 'string' && x.trim().length > 0
const sum = xs => xs.reduce((a, b) => a + b, 0)
const fields = (x, keys) => x && Object.keys(x).sort().join(' ') === keys
const unique = xs => new Set(xs).size === xs.length
const eligible = ({ entry, sequence, total }) => entry > 0 && sequence > 0 && total >= entry + sequence &&
  entry <= 2500 && sequence <= 1500 && total <= 33000

function budget(dir) {
  const files = fs.readdirSync(dir, { recursive: true }).sort()
  const manifest = [], md = {}
  for (const file of files) {
    const abs = path.join(dir, file)
    const info = fs.lstatSync(abs)
    if (info.isDirectory()) continue
    assert(info.isFile(), '包内不得使用外部链接')
    const bytes = fs.readFileSync(abs)
    const name = file.split(path.sep).join('/')
    manifest.push([name, sha(bytes)])
    if (name.endsWith('.md')) md[name] = length(bytes.toString('utf8'))
  }
  const sizes = { entry: md['SKILL.md'], sequence: md['references/sequence.md'], total: sum(Object.values(md)) }
  return { ...sizes, pass: eligible(sizes), sha256: sha(JSON.stringify(manifest)) }
}

function checkCases(q, open) {
  assert(Array.isArray(q) && q.length && unique(q.map(x => x.id)))
  for (const c of q) {
    assert(fields(c, 'brief id pages turn') && text(c.id) && text(c.brief))
    if (open) assert(c.pages === 6 && c.turn === null)
    else assert([4, 5, 6].includes(c.pages) && [3, 4].includes(c.turn) && c.turn < c.pages)
  }
}
function mark(questions, answers, { open = false } = {}) {
  checkCases(questions, open)
  const problems = []
  if (!Array.isArray(answers) || answers.length !== questions.length) return ['题数']
  questions.forEach((q, i) => {
    const a = answers[i]
    if (!fields(a, 'id pages') || a.id !== q.id || !Array.isArray(a.pages) || a.pages.length !== q.pages) {
      problems.push(q.id + ' 题目或页数')
      return
    }
    a.pages.forEach((p, j) => {
      const key = q.id + ' p' + (j + 1)
      if (!fields(p, 'color page panels') || p.page !== j + 1 || !text(p.color) || !Array.isArray(p.panels) ||
        p.panels.length < 2 || p.panels.length > 5 || !p.panels.every(text)) {
        problems.push(key + ' 格数或字段')
        return
      }
      const s = p.color + p.panels.join('')
      if (length(s) > 300) problems.push(key + ' 字数')
      if (/https?:\/\/|data:image|@kurin0u0/.test(s)) problems.push(key + ' 非剧情内容')
    })
  })
  return problems
}

function points(axes) {
  return { axes, sum: sum(axes) }
}
function validated(x, n) {
  assert(Array.isArray(x.axes) && x.axes.length === 5 && x.axes.every(a => Number.isInteger(a) && a >= 0 && a <= n))
  assert.equal(sum(x.axes), x.sum)
  return x
}
function votes(pairs, questions) {
  assert.equal(pairs.length, 2)
  const ids = questions.map(q => q.id)
  assert(ids.length && unique(ids))
  const counts = [0, 0, 0, 0, 0]
  const mapped = pairs.map(rows => {
    assert.equal(rows.length, ids.length)
    const map = new Map(rows.map(x => [x.id, x]))
    for (const k of ids) {
      const x = map.get(k)
      assert(x && typeof x.binary === 'string' && /^[01]{5}$/.test(x.binary))
      assert(Array.isArray(x.reasons) && x.reasons.length === 5 && x.reasons.every(text))
      counts.forEach((_, i) => { counts[i] += +x.binary[i] })
    }
    return map
  })
  let agree = 0
  for (const id of ids) {
    const [l, r] = mapped.map(m => m.get(id).binary)
    agree += [...l].filter((v, j) => v === r[j]).length
  }
  return { ...points(counts), agree, comparisons: ids.length * 5 }
}

function choice(a, b, artGate) {
  for (const x of [a, b]) {
    validated(x.images, 4)
    validated(x.validation, 8)
    assert.equal(typeof x.hard, 'boolean')
  }
  assert.equal(typeof artGate, 'boolean')
  const core = type => [0, 1, 2].every(i => b[type].axes[i] >= a[type].axes[i])
  const checks = { hard: b.hard, frozenArt: artGate, imageVotes: b.images.sum >= a.images.sum,
    imageCore: core('images'), validationCore: core('validation'), strictGain: b.validation.sum > a.validation.sum }
  const keep = Object.values(checks).every(Boolean)
  return { checks, keep, selected: keep ? 'v2' : 'v1' }
}
function exam(points, hard) {
  validated(points, 12)
  return hard === true && points.sum >= 48 && points.axes.slice(0, 3).every(x => x >= 9)
}

function combined() {
  const cases = data('validation')
  const training = data('train')
  const seal = data('seal')
  assert.equal(cases.length, 4)
  assert.equal(training.length, 10)
  assert.equal(seal.count, 6)
  assert(unique([...training, ...cases].map(q => q.id)))
  const judges = data('validation-judges')
  assert.equal(judges.length, 2)
  assert(judges.every(j => text(j.id)) && unique(judges.map(j => j.id)))
  const art = compare(data('v1'), data('v2'))
  const sizes = data('budgets')
  function stats(version) {
    const answers = data('validation-' + version)
    const problems = mark(cases, answers)
    const size = sizes[version]
    const images = votes(data(version).readers.map(r => Object.entries(r.stories).map(([id, s]) =>
      ({ id, binary: s.binary, reasons: s.reasons }))), [{ id: 'A' }, { id: 'B' }])
    const validation = votes(judges.map(j => j[version]), cases)
    return { validation, images, problems, hard: problems.length === 0 && eligible(size), size }
  }
  const v1 = stats('v1'), v2 = stats('v2')
  const result = choice(v1, v2, art.promote)
  return { v1, v2, ...result, chosenHash: sizes[result.selected].sha256 }
}

// This guard records each run once in a trusted custodian's directory.
// It is not an access-control boundary. No prompts or individual marks go to stdout.
function sealed(dir, command) {
  const file = name => path.join(dir, name)
  const stamp = file('started.sha256'), done = file('completed.sha256')
  const seal = data('seal')
  const selection = combined()
  const hashAt = name => sha(fs.readFileSync(file(name)))
  assert.equal(hashAt('cases.json'), seal.casesSha256)
  assert.equal(hashAt('provenance.json'), seal.provenanceSha256)
  const questions = read(file('cases.json'))
  checkCases(questions)
  assert.deepEqual(questions.map(q => q.id).sort(), ['T1','T2','T3','T4','T5','T6'])
  assert.equal(questions.length, seal.count)
  const pkg = budget(file('skill'))
  assert.equal(pkg.sha256, selection.chosenHash)
  assert.equal(hashAt('task.txt'), sha(fs.readFileSync(path.join(folder, 'task.txt'))))
  const digest = sha([seal.casesSha256, seal.provenanceSha256, pkg.sha256, hashAt('task.txt')].join('\n'))
  if (command === 'start') {
    assert(!['completed.sha256', 'result.json', 'judge1.json', 'judge2.json'].some(n => fs.existsSync(file(n))))
    lock(stamp, digest)
    return { started: true, digest }
  }
  assert(command === 'finish' && fs.readFileSync(stamp, 'utf8').trim() === digest)
  const hardErrors = mark(questions, read(file('result.json'))).length
  const result = votes(['judge1.json', 'judge2.json'].map(n => read(file(n))), questions)
  const record = { version: selection.selected, digest, skill: pkg.sha256, tasks: questions.length,
    pages: sum(questions.map(q => q.pages)), hardErrors, ...result,
    passed: exam(result, hardErrors === 0 && pkg.pass), artifactDigests: ['result.json','judge1.json','judge2.json'].map(hashAt) }
  lock(done, sha(JSON.stringify(record)))
  return record
}
if (require.main === module) {
  const [command, dir] = process.argv.slice(2)
  try {
    if (!command) console.log(JSON.stringify(combined(), null, 2))
    else if (command === 'budget' && dir) console.log(JSON.stringify(budget(dir)))
    else if (['start', 'finish'].includes(command) && dir) console.log(JSON.stringify(sealed(dir, command), null, 2))
    else throw Error('用法 node tools/turns-select.cjs [budget|start|finish 目录]')
  } catch (e) {
    console.error(['start', 'finish'].includes(command) ? '验收未执行。请保管人核查摘要、格式和一次性记录。' : e.message)
    process.exitCode = 1
  }
}
module.exports = { budget, choice, exam, mark, votes, eligible, sha, combined, lock, sealed }
