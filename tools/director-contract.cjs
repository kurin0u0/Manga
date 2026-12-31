'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { cycle } = require('./skill-cycle.cjs')
const { sha, eligible } = require('./turns-select.cjs')
const { scoreCalibration } = require('./benchmark-v3-cal.cjs')

const original = '64fd7527291a17aa04da688f5a7d405d03224375af205c89ae99b6f119046060'
const contract = ['train.json','cases.json','criteria.json','rubric.md','task.txt','art.json','base.json','seal.json']
const hidden = ['cases.json','criteria.json','strata.json','overlap.json']
const inputs = ['train.json','art.json','task.txt','art-task.txt','header.txt','rubric.md','pairs.md',
  'roles.json','seal.json','calibration.json','order.json']
const versions = ['base','trial']
const groups = ['动作','荒诞','关系','群像','时间跨度']
const text = s => typeof s === 'string' && !!s.trim()
const valid = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
const canonical = s => s.normalize('NFKC').trim().toLowerCase()
const fields = (v,keys) => assert.deepEqual(Object.keys(v).sort(),keys.split(' ').sort())
const unique = a => assert.equal(new Set(a).size,a.length,'标识、内容或指纹重复')
const count = (xs,n) => assert(Array.isArray(xs) && xs.length === n)
const ids = a => a.map(x=>x.id)
const labels = a => { assert(a.every(text)); unique(a.map(canonical)) }
const family = a => a.map(x=>sha(canonical(x.family)))
const fingerprint = v => sha(JSON.stringify(v))
const read = (d,f) => fs.readFileSync(path.join(d,f),'utf8')
const json = (d,f) => JSON.parse(read(d,f+'.json'))
const digest = (d,f) => sha(fs.readFileSync(path.join(d,f)))
const manifest = (d,files) => files.map(f=>[f,digest(d,f)])
const upstream = d => path.resolve(d,'../benchmark-v3')

function validateOpen(qs,cs,n) {
  count(qs,n)
  count(cs,n)
  labels(ids(qs))
  assert.deepEqual(ids(cs),ids(qs))
  labels(qs.map(q=>q.brief))
  labels(cs.map(c=>c.family))
  for (const q of qs) {
    fields(q,'id brief pages turn')
    assert(q.pages === 6 && q.turn === null)
  }
  for (const c of cs) {
    fields(c,'id family tests')
    count(c.tests,5)
    labels(c.tests)
  }
}

function seal(v) {
  const old = path.join(v,'upstream'), add = path.join(v,'open')
  const fixed = cycle('seal',old)
  const q = json(add,'cases'), c = json(add,'criteria')
  validateOpen(q,c,9)
  const orig = json(old,'cases')
  assert.equal(fixed.count,21)
  for (const pages of [4,5,6]) count(orig.filter(x=>x.pages===pages),7)
  const questions = orig.concat(q)
  labels(ids(questions))
  labels(questions.map(x=>x.brief))
  const open = {count:9,families:family(c).sort(),cases:digest(add,'cases.json'),criteria:digest(add,'criteria.json')}
  unique([...fixed.families,...open.families])
  return {fixed,open}
}

function size(x) {
  fields(x,'entry sequence total pass sha256')
  assert([x.entry,x.sequence,x.total].every(n=>Number.isSafeInteger(n) && n>0))
  assert(x.total>=x.entry+x.sequence && valid(x.sha256) && x.pass===eligible(x))
  return x
}

function calibration(d,roles) {
  fields(roles,'open fixed pair art exam')
  for (const [key,list] of Object.entries(roles)) count(list,key==='art'?4:2)
  const assigned = Object.values(roles).flat()
  labels(assigned)
  const b = upstream(d), items = json(b,'calibration'), key = json(b,'calibration-key')
  count(items,40)
  const candidates = json(d,'calibration')
  labels(ids(candidates))
  const records = candidates.map(x=>{
    fields(x,'id predictions')
    const {byAxis,...result} = scoreCalibration(items,key,x.predictions)
    return {id:x.id,...result}
  })
  for (const reader of assigned) assert(records.find(x=>x.id===reader)?.pass,'评审未通过资格核验')
  return records
}

function orderCheck(o,open,fixed,art) {
  fields(o,'open fixed pair art')
  for (const [name,qs] of [['open',open],['fixed',fixed],['art',art]]) {
    const plan = o[name]
    count(plan,qs.length * 2)
    const keys = plan.map(x=>{
      fields(x,'id version alias')
      assert(/^[A-Z]\d{2}$/.test(x.alias) && versions.includes(x.version))
      return x.id+':'+x.version
    })
    labels(plan.map(x=>x.alias))
    assert.deepEqual(keys.sort(),ids(qs).flatMap(id=>versions.map(v=>id+':'+v)).sort())
    for (let i=0;i<qs.length;i++) {
      assert.equal(plan[i].id,plan[i+qs.length].id)
    }
    if (name==='art') assert.equal(plan.slice(0,7).filter(x=>x.version==='trial').length,3)
  }
  count(o.pair,20)
  assert.deepEqual(ids(o.pair).sort(),ids(open).sort())
  for(const x of o.pair) {
    fields(x,'id left')
    assert(versions.includes(x.left))
  }
  count(o.pair.filter(x=>x.left==='trial'),10)
}

function inspect(d,unseen=d) {
  const b = upstream(d)
  assert.equal(fingerprint(manifest(b,contract)),original)
  assert.equal(read(b,'freeze.sha256').trim(),original)
  const old = json(b,'train'), fixed = json(b,'cases'), origArt=json(b,'art')
  const train = json(d,'train'), qs = json(unseen,'cases'), cs = json(unseen,'criteria')
  const art = json(d,'art'), exam = json(d,'seal'), roles = json(d,'roles')
  const strata = json(unseen,'strata'), overlap = json(unseen,'overlap')
  count(train,50)
  for (const [i,t] of train.entries()) {
    fields(t,'id family brief weak strong lesson')
    assert.equal(t.id,'TR'+String(i+1).padStart(2,'0'))
    assert(Object.values(t).every(text))
    assert.notEqual(canonical(t.weak),canonical(t.strong))
    if (i<28) assert.equal(t.family,old[i].family)
  }
  validateOpen(qs,cs,20)
  assert.deepEqual(ids(qs),qs.map((_,i)=>'D'+String(i+1).padStart(2,'0')))
  assert.deepEqual(ids(strata),ids(qs))
  for (const row of strata) fields(row,'id group')
  for (const g of groups) count(strata.filter(s=>s.group===g),4)
  assert(Array.isArray(overlap))
  for(const row of overlap) {
    fields(row,'train stress level')
    assert(ids(train).includes(row.train) && ids(fixed).includes(row.stress) && row.level==='near')
  }
  fields(exam,'fixed open')
  assert.deepEqual(exam.fixed,json(b,'seal'))
  fields(exam.open,'count families cases criteria')
  assert.equal(exam.open.count,9)
  count(exam.open.families,9)
  assert([exam.open.cases,exam.open.criteria,...exam.open.families].every(valid))
  const all = train.concat(qs,fixed)
  labels(ids(all))
  labels(all.map(x=>x.brief))
  const fam = [...family(train),...family(cs),...family(json(b,'criteria')),...exam.fixed.families,...exam.open.families]
  count(fam,121)
  unique(fam)
  assert.deepEqual(ids(art),[...ids(origArt),'TR29'])
  for (const [i,x] of art.entries()) {
    fields(x,'id brief pages turn tests')
    assert.equal(x.brief,train.find(t=>t.id===x.id).brief)
    count(x.tests,5)
    labels(x.tests)
    if (i<6) {
      assert.equal(x.turn,i===5?4:3)
      assert.deepEqual({id:x.id,pages:x.pages,tests:x.tests},origArt[i])
    } else assert(x.turn===null && x.pages===6)
  }
  const order = json(d,'order')
  orderCheck(order,qs,fixed,art)
  const readers = calibration(d,roles)
  for(const f of inputs) assert(text(read(d,f)))
  const frozen = fingerprint([original,manifest(b,['calibration.json','calibration-key.json']),
    manifest(d,inputs),manifest(unseen,hidden)])
  const base = size(json(b,'base'))
  assert(base.pass)
  return {frozen,base,qs,cs,fixed,art,exam,roles,order,readers,strata,overlap}
}
module.exports = {validateOpen,seal,inspect,contract,versions,groups,size,text,valid,fields,unique,
  count,ids,labels,fingerprint,read,json,digest,manifest,upstream}
