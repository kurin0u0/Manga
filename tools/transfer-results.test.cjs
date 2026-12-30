const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { cycle } = require('./skill-cycle.cjs')
const { frame, checkFiles } = require('./transfer.cjs')
const { sha, budget } = require('./turns-select.cjs')
const root = path.resolve(__dirname, '../eval/transfer')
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


test('geometry, counts and byte identities come from a single first draft for each page', () => {
  checkFiles()
  const artifacts=load('artifacts'), geometry=load('geometry'), layouts=load('layouts')
  const all=new Set()
  assert.equal(geometry.length,16)
  for (const v of versions) {
    const prompts=frame(load(v+'-prompts'))
    for (const {id,prompts:pages} of prompts) {
      pages.forEach((p,j) => {
        const print=item(artifacts,id)[v][j]
        assert.equal(p.split('署名位置').length,2)
        assert.match(print,/^[0-9a-f]{64}$/)
        all.add(print)
        const {boxes}=geometry.find(r=>r.id===id && r.v===v && r.page===j+1)
        assert.deepEqual(item(layouts,id)[v][j], {sha256:print, count:boxes.length})
        for (const [k,[x,y,r,b]] of boxes.entries()) {
          assert([x,y,r,b].every(Number.isSafeInteger))
          assert(x>=0 && y>=0 && x<r && y<b && r<=1024 && b<=1536)
          for (const [a,z,c,d] of boxes.slice(0,k)) {
            assert(x>=c || y>=d || r<=a || b<=z)
          }
        }
      })
    }
  }
  assert.equal(all.size,16)
})

test('reproduce a sealed comparison without assuming that today’s installed package is unchanged', () => {
  const score=cycle('score',root)
  assert.deepEqual(score,load('decision'))
  assert.deepEqual(load('cases').map(x=>x.pages),[4,4,4,4,5,5,6,6])
  assert.deepEqual([load('train').length,load('cases').length,load('seal').count],[13,8,9])
  for (const v of versions) {
    const snapshot=path.resolve(root,'../../snapshots',v)
    if (fs.existsSync(snapshot)) assert.deepEqual(budget(snapshot),load(v))
  }
  assert.equal(score.skill,load(score.selected).sha256)
  assert.equal(score.keep,Object.values(score.checks).every(Boolean))
  assert.equal(score.checks.layout,score.layout.trial===8)
})

test('a smooth field and vertical stripes yield different local detail counts, independently of votes', () => {
  const { density, patch, steps, points }=require('./transfer-tone.cjs')
  const w=32, data=Buffer.alloc(3*w*w,120)
  assert.deepEqual(density(data,w,[0,0,w,w]),{changes:0,pairs:450})
  assert.deepEqual(patch(data,w,4,4),[120,120,120])
  assert.throws(()=>patch(data,w,1,4))
  assert.throws(()=>density(data,w,[0,0,w,w+1]))
  for(let j=0;j<w;j++)for(let i=0;i<w;i+=2){
    const p=(j*w+i)*3
    data.fill(140,p,p+3)
  }
  assert.deepEqual(density(data,w,[0,0,w,w]),{changes:225,pairs:450})
  const all=load('tone')
  assert.equal(new Set(all.map(x=>x.id+x.v)).size,4)
  for(const {id,v,samples,steps:distances} of all){
    assert.deepEqual(samples.map(s=>s.at),points[id][v])
    assert.deepEqual(steps(samples),distances)
    for (const [i,sample] of samples.entries()) {
      const {boxes}=load('geometry').find(x=>x.id===id && x.v===v && x.page===i+1)
      assert.deepEqual(sample.panels.map(p=>p.pairs),boxes.map(([a,b,c,d])=>2*(c-a-17)*(d-b-17)))
      assert(sample.panels.every(p=>Number.isSafeInteger(p.changes) && p.changes>=0 && p.changes<=p.pairs))
      assert(sample.rgb.length===3 && sample.rgb.every(v=>Number.isInteger(v) && v>=0 && v<=255))
    }
  }
})

test('a shared loss on physical acting and one missed reveal block selection despite correct counts', () => {
  const score=cycle('score',root)
  assert.deepEqual(score.base.validation,{axes:[16,16,16,16,16],sum:80,agree:40,comparisons:40})
  assert.deepEqual(score.trial.validation,{axes:[16,16,16,14,16],sum:78,agree:40,comparisons:40})
  assert.deepEqual(score.base.images,{axes:[4,2,4,4,4],sum:18,agree:10,comparisons:10})
  assert.deepEqual(score.trial.images,{axes:[4,2,3,4,4],sum:17,agree:9,comparisons:10})
  assert.deepEqual(score.layout,{pages:8,base:8,trial:8})
  assert.deepEqual(Object.keys(score.checks).filter(k=>!score.checks[k]),['strictGain','imageCore','imageVotes'])
  assert.equal(score.keep,false)
  assert.equal(score.selected,'base')
  for (const reader of load('judges')) assert.equal(item(reader.trial,'V4').binary,'11101')
  for (const reader of load('images')) {
    for (const v of versions) assert.equal(item(reader[v],'R12').binary[1],'0')
  }
})

test('both versions account for the same 38 pages per set, with no pooled extra renders', () => {
  const {mark}=require('./turns-select.cjs')
  for (const [i,v] of versions.entries()) {
    const answers=load(v+'-pages'), pages=answers.flatMap(r=>r.pages)
    assert.deepEqual(mark(load('cases'),answers),[])
    assert.equal(pages.length,38)
    assert.equal(pages.reduce((n,p)=>n+p.panels.length,0),[148,143][i])
    assert.equal(load('layouts').flatMap(g=>g[v]).reduce((n,p)=>n+p.count,0),19)
  }
})

test('the selected snapshot is bound to one isolated nine-story aggregate', () => {
  const x=cycle('verify',root)
  assert.equal(x.skill,load('base').sha256)
  assert.equal(x.version,'base')
  assert.deepEqual([x.tasks,x.pages,x.hardErrors],[9,45,0])
  assert.deepEqual(x.axes,[18,18,18,18,18])
  assert.deepEqual([x.sum,x.agree,x.comparisons,x.passed],[90,45,45,true])
})
