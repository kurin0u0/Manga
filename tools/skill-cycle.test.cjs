const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')
const { budget, sha } = require('./turns-select.cjs')
const { cycle } = require('./skill-cycle.cjs')

const put = (d, f, v) => fs.writeFileSync(path.join(d, f), typeof v === 'string' ? v : JSON.stringify(v))
const get = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f)))
const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1))
function build(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'story-cycle-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const dir = path.join(root, 'dev'), vault = path.join(root, 'locked')
  const pack = path.join(vault, 'skill')
  fs.mkdirSync(dir)
  fs.mkdirSync(path.join(pack, 'references'), { recursive: true })
  put(pack, 'SKILL.md', 'A')
  put(pack, 'references/sequence.md', 'S')
  put(dir, 'base.json', budget(pack))
  put(pack, 'SKILL.md', 'B')
  put(dir, 'trial.json', budget(pack))
  const train = list(5, i => ({ id: 'T' + i, family: 'topic' + i, lesson: '练习' }))
  put(dir, 'train.json', train)
  put(dir, 'rubric.md', 'rules')
  const tests = list(5, i => '依据' + i)
  put(dir, 'art.json', [{ id: 'T1', pages: 4, tests }])
  put(dir, 'artifacts.json', [{ id: 'T1', base: list(4, i => sha('b'+i)), trial: list(4, i => sha('t'+i)) }])
  const vote = (id, binary) => ({ id, binary, reasons: tests })
  for (const [d, k, n] of [[dir, 'V', 2], [vault, 'H', 3]]) {
    const qs = list(n, i => ({ id: k + i, brief: k + 'scene' + i, pages: 4, turn: 3 }))
    put(d, 'task.txt', 'task')
    put(d, 'cases.json', qs)
    put(d, 'criteria.json', qs.map(({ id }) => ({ id, family: id, tests })))
    const pages = list(4, page => ({ page, panels: ['景', '人'], color: '红' }))
    if (d === dir) {
      for (const v of ['base', 'trial']) put(d, v + '-pages.json', qs.map(({ id }) => ({ id, pages })))
      for (const [file, items] of [['judges', qs], ['images', train.slice(0, 1)]]) {
        put(d, file + '.json', list(2, i => ({ id: file + i,
          base: items.map(({ id }) => vote(id, '11100')), trial: items.map(({ id }) => vote(id, '11110')) })))
      }
    }
  }
  const run = op => cycle(op, dir, vault)
  const fill = () => {
    put(vault, 'result.json', get(dir, 'trial-pages.json').slice(0, 1).flatMap(a => list(3, i => ({ ...a, id: 'H' + i }))))
    for (const i of [1, 2]) put(vault, 'judge' + i + '.json', { id: 'reader' + i, rows: list(3, j => vote('H' + j, '11110')) })
  }
  put(dir, 'seal.json', cycle('seal', vault))
  const edit = (f, fn, d = dir) => {
    const x = get(d, f)
    fn(x)
    put(d, f, x)
  }
  return { dir, vault, run, edit, pack, fill }
}

test('7:3, separate families, unique ids, authentic manifest size and frozen files', t => {
  for (const [file, change] of [
    ['train.json', a => a.pop()], ['train.json', a => { a[0].family = ' Ｈ１ ' }],
    ['cases.json', a => { a[0].id = 'T1' }], ['criteria.json', a => a[0].tests.pop()],
    ['seal.json', a => { a.count = 4 }], ['base.json', a => { a.total = 50000 }]
  ]) {
    const { edit, run } = build(t)
    edit(file, change)
    assert.throws(() => run('freeze'))
  }
  const { dir, run } = build(t)
  run('freeze')
  assert.throws(() => run('freeze'))
  put(dir, 'task.txt', 'new task')
  assert.throws(() => run('score'))
})

test('binary votes require different readers, concrete evidence and one full set of first images', t => {
  for (const [file, change] of [
    ['judges.json', a => { a[1].id = a[0].id }],
    ['judges.json', a => { a[0].base[0].binary = '12111' }],
    ['images.json', a => { a[1].base[0].reasons[1] = ' ' }],
    ['images.json', a => { a[1].trial = [] }],
    ['images.json', a => { a[1].id = ' Judges1 ' }],
    ['artifacts.json', a => a[0].base.pop()],
    ['artifacts.json', a => { a[0].trial = a[0].base }],
    ['trial.json', a => { a.entry = -1 }]
  ]) {
    const { edit, run } = build(t)
    run('freeze')
    edit(file, change)
    assert.throws(() => run('score'))
  }
})

test('strict gain, each core axis, real images and hard limits matter independently', t => {
  for (const [file, change, gate] of [
    ['judges.json', a => a.forEach(r => { r.trial = r.base }), 'strictGain'],
    ['judges.json', a => { a[0].trial[0].binary = '01111' }, 'validationCore'],
    ['images.json', a => { a[0].trial[0].binary = '11011' }, 'imageCore'],
    ['images.json', a => a.forEach(r => { r.trial[0].binary = '00010' }), 'imageVotes'],
    ['trial-pages.json', a => a[0].pages.pop(), 'hard'],
    ['trial.json', a => { a.total = 33001; a.pass = false }, 'hard']
  ]) {
    const { edit, run } = build(t)
    run('freeze')
    edit(file, change)
    const result = run('score')
    assert.equal(result.selected, 'base')
    assert.equal(result.checks[gate], false)
  }
})

test('the optional panel plan is frozen, bound to each actual image and can veto a winner', t => {
  function fixture() {
    const ctx = build(t)
    const {dir,run} = ctx
    const hashes = get(dir,'artifacts.json')[0]
    put(dir,'layout-plan.json',[{id:'T1',counts:[2,3,4,2]}])
    const pages = v => hashes[v].map((sha256,i)=>({sha256,count:[2,3,4,2][i]}))
    put(dir,'layouts.json',[{id:'T1',base:pages('base'),trial:pages('trial')}])
    run('freeze')
    return ctx
  }
  for (const [name,change] of [
    ['layout-plan.json', x=>{x[0].counts[0]=3}],
    ['layouts.json', x=>{x[0].id='other'}],
    ['layouts.json', x=>x[0].base.pop()],
    ['layouts.json', x=>{x[0].base[1].count=1.5}],
    ['layouts.json', x=>{x[0].trial[0].sha256=x[0].trial[1].sha256}]
  ]) {
    const {edit,run}=fixture()
    edit(name,change)
    assert.throws(()=>run('score'))
  }
  const {run,edit}=fixture()
  const good=run('score')
  assert.equal(good.selected,'trial')
  assert.deepEqual(good.layout,{pages:4,base:4,trial:4})
  edit('layouts.json',a=>{a[0].trial[0].count=3})
  const bad=run('score')
  assert.equal(bad.selected,'base')
  assert.equal(bad.checks.layout,false)
  assert.deepEqual(bad.layout,{pages:4,base:4,trial:3})
  assert.notEqual(good.binding,bad.binding)
})
test('a layout file cannot silently appear after a plan-free freeze', t => {
  const {run,dir}=build(t)
  run('freeze')
  assert(!('layout' in run('score')))
  put(dir,'layouts.json',[])
  assert.throws(()=>run('score'))
})

test('the selected package and question hashes bind a single exam, exposing aggregates only', t => {
  const { run, dir, vault, pack, fill, edit } = build(t)
  run('freeze')
  assert.equal(run('score').selected, 'trial')
  put(pack, 'SKILL.md', 'A')
  assert.throws(() => run('start'))
  put(pack, 'SKILL.md', 'B')
  put(vault, 'task.txt', 'oops')
  assert.throws(() => run('start'))
  put(vault, 'task.txt', 'task')
  run('start')
  assert.throws(() => run('start'))
  fill()
  edit('judge2.json', x => { x.id = 'reader1' }, vault)
  assert.throws(() => run('finish'))
  fill()
  const record = run('finish')
  assert.equal(record.passed, true)
  assert.equal(record.sum, 24)
  assert.equal(record.pages, 12)
  assert.doesNotMatch(JSON.stringify(record), /Hscene|依据|reader1|H1/)
  assert.throws(() => run('finish'))
  put(dir, 'exam.json', record)
  assert.equal(run('verify').passed, true)
  for (const patch of [{ axes: [5, 6, 6, 6, 1], agree: 16 }, { tasks: 4 }, { brief: 'Hscene' },
    { skill: sha('other') }, { digest: sha('abc') }, { passed: false }, { axes: [4, 6, 6, 6, 2] }]) {
    put(dir, 'exam.json', { ...record, ...patch })
    assert.throws(() => run('verify'))
  }
})

test('a complete but failing final is recorded and cannot be re-run', t => {
  const { run, dir, vault, fill, edit } = build(t)
  run('freeze')
  run('start')
  fill()
  edit('result.json', r => r[0].pages.pop(), vault)
  const record = run('finish')
  put(dir, 'exam.json', record)
  assert.equal(record.hardErrors, 1)
  assert.equal(run('verify').passed, false)
  assert.throws(() => run('finish'))
})

test('private CLI rejects a changed exam without echoing any private string', t => {
  const { run, dir, vault, edit } = build(t)
  run('freeze')
  edit('cases.json', a => { a[0].brief = 'DO_NOT_PRINT_ME' }, vault)
  const out = spawnSync(process.execPath, [path.join(__dirname, 'skill-cycle.cjs'), 'start', dir, vault], { encoding: 'utf8' })
  assert.equal(out.status, 1)
  assert.equal(out.stdout, '')
  assert.doesNotMatch(out.stderr, /DO_NOT_PRINT_ME|Hscene|story-cycle/)
})
