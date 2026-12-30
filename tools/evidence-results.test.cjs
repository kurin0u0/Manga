const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { cycle } = require('./skill-cycle.cjs')
const { probe, validatePrompts } = require('./evidence.cjs')
const { lab, patch, points, steps } = require('./evidence-palette.cjs')
const { sha, budget } = require('./turns-select.cjs')
const root = path.resolve(__dirname, '../eval/evidence')
const load = name => JSON.parse(fs.readFileSync(path.join(root, name + '.json'), 'utf8'))
const hash = obj => sha(JSON.stringify(obj))
const versions = ['base', 'trial']
const item = (rows, id) => rows.find(x=>x.id === id)

test('rebuild the two blinded ballot orders and compare against the anonymous transcripts', () => {
  const order = load('order'), sessions = load('sessions')
  assert.equal(sessions.length, 2)
  for (const [key, label, file] of [['scripts','paper','judges'], ['images','screen','images']]) {
    const list = order[key]
    assert.equal(new Set(list.map(x=>x.name)).size, list.length)
    const qs = load(label==='paper'?'cases':'commissions')
    const tests = load(label==='paper'?'criteria':'art')
    const judges = load(file)
    for (const v of versions) assert.deepEqual(list.filter(r=>r.v===v).map(r=>r.id).sort(), qs.map(r=>r.id).sort())
    for (let i=0;i<2;i++){
      const sequence = i===0 ? list : [...list].reverse()
      const input = sequence.map(({id,v,name}) => {
        const {brief, pages, turn} = item(qs,id)
        const q = {id:name, brief, pages, turn, tests:item(tests,id).tests}
        if (label==='paper') q.draft = item(load(v+'-pages'), id).pages
        return q
      })
      const output = sequence.map(({id,v,name})=>{
        const {binary, reasons} = item(judges[i][v],id)
        return {id:name,binary,reasons}
      })
      assert.deepEqual({input:hash(input),output:hash(output)}, sessions[i][label])
    }
  }
})

test('both readers locked an opening, turn and end for every story, in reverse order', () => {
  const order = load('order').images, notes=load('cold')
  assert.equal(notes.length,2)
  for(const [i,reader] of notes.entries()){
    assert.equal(reader.id,load('images')[i].id)
    let prior=sha('first-read')
    const ids=(i===0 ? order : [...order].reverse()).map(x=>x.name)
    assert.equal(reader.rows.length,12)
    reader.rows.forEach((r,j)=>{
      assert.equal(r.id,ids[Math.floor(j/3)])
      assert.equal(r.phase,['opening','turn','end'][j%3])
      assert.equal(r.previous,prior)
      assert(r.text.trim())
      assert.equal(r.digest,hash([r.id,r.phase,prior,r.text]))
      prior=r.digest
    })
  }
})

test('the single final reaches the total floor but misses two independent floors', () => {
  const exam=cycle('verify',root)
  assert.equal(exam.skill,load('base').sha256)
  assert.deepEqual([exam.tasks,exam.pages,exam.hardErrors],[9,45,0])
  assert.deepEqual(exam.axes,[12,12,16,14,18])
  assert.deepEqual([exam.sum,exam.agree,exam.comparisons],[72,39,45])
  assert.equal(exam.passed,false)
})

test('first drawings, later proof and boxing diagnostic remain separate', () => {
  const pages=load('pages'), digest=load('artifacts'), proof=load('gesture')
  assert.equal(pages.length,16)
  assert.equal(new Set(pages.map(x=>x.id)).size,16)
  const all=new Set()
  for (const v of versions) {
    const prompts=validatePrompts(load(v+'-prompts'))
    for(const {id,prompts:rows} of prompts){
      for(const [j,p] of rows.entries()){
        assert.equal(p.split('署名位置').length,2)
        const {width,height,format,bytes}=item(pages,[id,v,j+1].join(':'))
        assert.deepEqual([width,height,format],[1024,1536,'png'])
        assert(bytes>0)
        all.add(item(digest,id)[v][j])
      }
    }
  }
  assert.equal(all.size,16)
  const previous=item(load('base-prompts'),proof.id).prompts[proof.page-1]
  assert.equal(previous.split(proof.before).length,2)
  assert(!previous.replace(proof.before,proof.after).includes('三把剪刀'))
  assert.equal(proof.usedForScoring,false)
  const extra=load('action-observations')
  const first=item(load('trial-pages'),'V1').pages[0]
  for(const p of first.panels) assert(load('action-probe').prompt.includes(p))
  assert.deepEqual(extra.map(x=>x.stage),['first','extra'])
  for (const x of [...extra,proof]) {
    assert.match(x.sha256,/^[a-f0-9]{64}$/)
    assert(!all.has(x.sha256))
    all.add(x.sha256)
  }
})

test('rectangular gutters expose two deviations invisible to prompt checks', () => {
  const {layout,requests}=require('./evidence-layout.cjs')
  const page=Buffer.alloc(240*240*3,60)
  page.fill(245,240*3*110,240*3*113)
  for(let y=113;y<240;y++) page.fill(245,(240*y+101)*3,(240*y+105)*3)
  assert.deepEqual(layout(page,240,240),[[0,0,240,110],[0,113,101,240],[105,113,240,240]])
  assert.equal(layout(Buffer.alloc(160*160*3,255),160,160).length,1)
  const panels=load('layout')
  assert.deepEqual(panels.map(x=>x.id),load('pages').map(x=>x.id))
  for(const p of panels){
    const [id,v,i]=p.id.split(':')
    assert.equal(p.expected,requests[id][v][+i-1])
    for(const [x,y,r,b] of p.boxes) assert(x>=0 && x<r && r<=1024 && y>=0 && y<b && b<=1536)
  }
  assert.deepEqual(panels.filter(p=>p.expected!==p.boxes.length).map(p=>[p.id,p.expected,p.boxes.length]),
    [['T2:trial:4',2,3],['T4:trial:2',4,6]])
})

test('same-frame retries restore the requested counts outside the decision', () => {
  const changes=load('layout-probe'), followup=load('layout-followup'), previous=load('artifacts')
  assert.equal(followup.length,2)
  assert.equal(changes.length,2)
  const firstPrints=new Set(previous.flatMap(x=>[...x.base,...x.trial]))
  followup.forEach((q,i)=>{
    const r=changes[i]
    assert.deepEqual([q.id,q.page],[r.id,r.page])
    assert.equal(q.source,item(previous,q.id).trial[q.page-1])
    const before=item(load('layout'),q.id+':trial:'+q.page)
    assert.notEqual(before.boxes.length,r.requested)
    assert.equal(q.boxes.length,r.requested)
    assert.equal(q.usedForScoring,false)
    assert.match(q.sha256,/^[a-f0-9]{64}$/)
    assert(!firstPrints.has(q.sha256))
    firstPrints.add(q.sha256)
  })
})

test('the palette diagnostic uses 9x9 medians and reproducible OKLab distances', () => {
  const plane=Buffer.alloc(9*9*3,148)
  plane.fill(255,0,9)
  assert.deepEqual(patch(plane,9,4,4),[148,148,148])
  assert.throws(()=>patch(plane,9,5,4))
  assert.deepEqual(lab([0,0,0]),[0,0,0])
  assert(Math.abs(lab([255,255,255])[0]-1)<1e-6)
  const samples=load('palette')
  assert.equal(new Set(samples.map(x=>x.id+x.v)).size,4)
  for (const x of samples) {
    assert.deepEqual(x.samples.map(s=>s.at),points[x.id][x.v])
    assert(x.samples.every(s=>s.rgb.length===3 && s.rgb.every(c=>Number.isInteger(c)&&c>=0&&c<=255)))
    assert.deepEqual(x.steps,steps(x.samples))
  }
})

test('the visible diagnostic reaches its ceiling, a loss on page turns still forces a rollback', () => {
  for (const v of versions) {
    const { pooled, each }=probe(v)
    assert.deepEqual([pooled.tp,pooled.fp,pooled.tn,pooled.fn],[28,0,28,0])
    assert.equal(pooled.agreement,28)
    assert(each.every(x=>x.correctPairs===14))
  }
  const score=cycle('score',root)
  assert.deepEqual(load('decision'),score)
  assert.deepEqual(score.base.validation.axes,[11,12,14,11,14])
  assert.deepEqual(score.trial.validation.axes,[13,14,12,14,14])
  assert.deepEqual(score.base.images.axes,[2,2,4,4,4])
  assert.deepEqual(score.trial.images.axes,[4,3,4,4,4])
  assert.deepEqual(Object.keys(score.checks).filter(k=>!score.checks[k]), ['validationCore'])
  assert.equal(score.selected,'base')
  assert.equal(score.keep,false)
  assert.equal(score.skill,load('base').sha256)
  // Check archived snapshots if the offline reproduction bundle has them.
  for (const v of versions) {
    const snapshot=path.resolve(root,'../../snapshots',v)
    if (fs.existsSync(snapshot)) assert.deepEqual(budget(snapshot),load(v))
  }
})
