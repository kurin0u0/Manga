'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')
const { sha, mark } = require('./turns-select.cjs')
const { walk, steps, checkNotes } = require('./director-read.cjs')
const { validateOpen, preference, choose, verifyExam, batch, checkArt } = require('./director.cjs')
const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const copy = structuredClone
const id = i => 'D' + String(i + 1).padStart(2, '0')
const qs = list(20, i => ({ id:id(i), brief:'委托'+i, pages:6, turn:null }))
const cs = qs.map((q,i) => ({ id:q.id, family:'故事'+i, tests:list(5,j=>'问题'+j) }))
const page = i => ({page:i+1, panels:['门','人'], color:'红'})
const tmp = t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'director-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return dir
}

test('A1/A3 开放不补假翻页，早期的固定题格式仍然严格', () => {
  validateOpen(qs,cs,20)
  for (const f of [a=>a[0].turn=3, a=>a[0].pages=4, a=>a.pop(),
    a=>a[0].brief=' 委托１ ', a=>a[1].tests=[]]) {
    const a=copy(qs)
    f(a)
    assert.throws(()=>validateOpen(a,cs,20))
  }
  const c=copy(cs)
  c[1].family=c[0].family
  assert.throws(()=>validateOpen(qs,c,20))
  const result=qs.map(q=>({id:q.id,pages:list(6,page)}))
  assert.throws(()=>mark(qs,result))
  assert.deepEqual(mark(qs,result,{open:true}),[])
  result[0].pages[0].panels[1]='画'.repeat(299)
  assert.equal(mark(qs,result,{open:true}).length,1)
})

test('A5 两人倒序换边，平局不是胜，缺稿、边序相同、空证据均拒绝', () => {
  const pair = ['n','m'].map((reader,r)=>({id:reader,rows:qs.map((q,i)=>({
    id:q.id,left:(i+r)%2?'trial':'base',choice:i%2===r?'R=L':'L=R',
    reasons:['L1与R1人物','L2与R2空间','L3与R3停顿']
  }))}))
  pair[1].rows.reverse()
  const p=preference(pair,qs,['n','m'])
  assert.deepEqual(p.map(a=>a.net),[40,0,-40])
  assert.equal(p[1].tie,40)
  assert.deepEqual(p[0].leaveOne,[38,38])
  for (const change of [a=>a[0].rows.pop(), a=>a[0].rows.reverse(),
    a=>a[0].rows[0].choice='LOL',a=>a[0].rows[0].reasons[1]=' ',
    a=>a[1].id='n', a=>a[1].rows.at(-1).left='base']) {
    const v=copy(pair)
    change(v)
    assert.throws(()=>preference(v,qs,['n','m']))
  }
})

test('A7 总分、核心、两组图和净胜均为独立门槛，追平就回退', () => {
  const score=(x=0)=>({axes:[1,2,2,1+x,1],sum:7+x})
  const a={hard:true,open:score(),images:score()}, b={hard:true,open:score(1),images:score()}
  const pref=[{net:1},{net:0},{net:0}]
  assert(choose(a,b,true,pref).keep)
  assert(!choose(a,a,true,pref).keep)
  assert(!choose(a,b,false,pref).keep)
  for(const change of [v=>v.hard=false,v=>v.open.axes[0]--,v=>v.images.axes[1]--,v=>v.images.sum--]){
    const v=copy(b)
    change(v)
    assert(!choose(a,v,true,pref).keep)
  }
  for(const [k,n] of [[0,0],[1,-1],[2,-1]]){
    const p=copy(pref)
    p[k].net=n
    assert(!choose(a,b,true,p).keep)
  }
})

test('A6 分段记录只解锁接下来一段，勾连页摘要，空白和改签失败', t => {
  const d=tmp(t)
  const route=[{alias:'G01',turn:3,files:list(4,i=>path.join(d,'image-'+i))},
    {alias:'G02',turn:null,files:list(6,i=>path.join(d,'other-'+i))}]
  for (const f of route.flatMap(r=>r.files)) fs.writeFileSync(f,path.basename(f))
  fs.writeFileSync(path.join(d,'route.json'),JSON.stringify(route))
  assert.deepEqual(steps(5,4).map(x=>x.length),[3,1,1])
  assert.deepEqual(steps(6,null).map(x=>x.length),[2,3,1])
  assert.equal(walk(d).current.files.length,2)
  assert.throws(()=>walk(d,'  '))
  for(const [i,n] of [1,1,2,3,1,0].entries()){
    const {current} = walk(d,'看见动作'+i)
    assert.equal(current.files?.length||0,n)
  }
  assert.throws(()=>walk(d,'再来'))
  const notes=walk(d).rows.slice(0,3)
  const hashes=route[0].files.map(x=>sha(fs.readFileSync(x)))
  checkNotes(notes,'G01',hashes,3)
  hashes.reverse()
  assert.throws(()=>checkNotes(notes,'G01',hashes,3))
  fs.writeFileSync(route[0].files[0],'改')
  assert.throws(()=>walk(d))
})

test('A7 验收分组下限、票数可行性、错包和多余字段', () => {
  const make=(tasks,pages,axes,agree)=>({tasks,pages,hardErrors:0,axes,sum:axes.reduce((a,b)=>a+b),agree,comparisons:tasks*5})
  const fixed=make(21,105,[32,32,32,36,36],105)
  const open=make(9,54,[14,14,14,14,16],45)
  const total=make(30,159,[46,46,46,50,52],150)
  const s={selected:'base',binding:sha('e'),skill:sha('s')}
  const x={version:s.selected,digest:s.binding,skill:s.skill,fixed,open,total,
    passed:true,artifactDigests:['a','b','c'].map(sha)}
  assert(verifyExam(x,s).passed)
  for(const change of [v=>v.open.agree--,v=>v.open.sum++,v=>v.total.pages--,
    v=>v.fixed.hardErrors++, v=>v.total.axes[3]--, v=>v.open.brief='隐私',
    v=>v.version='trial',v=>v.skill=sha('t'),v=>v.artifactDigests.reverse().fill(sha('x'))]){
    const v=copy(x)
    change(v)
    assert.throws(()=>verifyExam(v,s))
  }
  const fail=copy(x)
  fail.open.axes=[12,14,14,16,16]
  fail.total.axes=[44,46,46,52,52]
  assert.throws(()=>verifyExam(fail,s))
  fail.passed=false
  assert.equal(verifyExam(fail,s).passed,false)
  const high=make(21,105,[42,42,42,42,42],105)
  fail.fixed=high
  fail.total=make(30,159,[54,56,56,58,58],150)
  assert.equal(verifyExam(fail,s).passed,false)
})

test('A7 私有报错不吐路径、试题或调用栈',t=>{
  const d=tmp(t)
  for(const op of ['seal','start','finish']){
    const p=spawnSync(process.execPath,[path.join(__dirname,'director.cjs'),op,d,d],{encoding:'utf8'})
    assert.notEqual(p.status,0)
    assert.equal(p.stdout,'')
    assert(!p.stderr.includes(d))
    assert.match(p.stderr,/保管人/)
  }
})
