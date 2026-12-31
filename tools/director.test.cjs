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

test('A2/A7 只开考一次，改脚本或换任务、提前交稿、重复封卷均失败',t=>{
  const {seal}=require('./director-contract.cjs')
  const {budget}=require('./turns-select.cjs')
  const root=tmp(t),d=path.join(root,'director'),v=path.join(root,'private')
  const old=path.join(root,'benchmark-v3'), pack=path.join(v,'skill')
  const sub=f=>path.join(v,f)
  for(const p of [d,old,sub('upstream'),sub('open'),path.join(pack,'references')]) fs.mkdirSync(p,{recursive:true})
  const put=(file,x)=>fs.writeFileSync(file,typeof x==='string'?x:JSON.stringify(x))
  put(path.join(pack,'SKILL.md'),'说明')
  put(path.join(pack,'references/sequence.md'),'连续')
  const skill=budget(pack).sha256
  const items=[]
  for(const [name,n] of [['upstream',21],['open',9]]){
    const qs=list(n,i=>({id:name+i,brief:name+'故事'+i,pages:n===21?4+i%3:6,turn:n===21?3:null}))
    put(sub(name+'/cases.json'),qs)
    put(sub(name+'/criteria.json'),qs.map(({id})=>({id,family:id,tests:cs[0].tests})))
    items.push(...qs)
  }
  put(path.join(d,'task.txt'),'A')
  put(path.join(old,'task.txt'),'B')
  put(sub('task.txt'),'B')
  put(sub('open-task.txt'),'C')
  const ctx={exam:seal(v),roles:{exam:['一','二']}}, choice={selected:'trial',binding:sha('ok'),skill}
  const run=op=>batch(op,d,v,ctx,choice)
  assert.throws(()=>run('start'))
  put(sub('open-task.txt'),'A')
  put(path.join(pack,'app.cjs'),'console.log(1)')
  assert.throws(()=>run('start'))
  choice.skill=budget(pack).sha256
  assert.throws(()=>run('finish'))
  assert(run('start').started)
  assert.throws(()=>run('start'))
  put(sub('result.json'),items.map(q=>({id:q.id,pages:list(q.pages,page)})))
  for (const [i,id] of ctx.roles.exam.entries()){
    put(sub('judge'+(i+1)+'.json'),{id,rows:items.map(q=>({id:q.id,binary:'11111',reasons:cs[0].tests}))})
  }
  const report=run('finish')
  assert.equal(report.total.sum,300)
  assert(!JSON.stringify(report).includes('故事'))
  assert.throws(()=>run('finish'))
  assert.throws(()=>run('start'))
})

test('A2/A4 公开原契约不变，判读者实测校准，解答与读者角色不能互换',t=>{
  const {inspect}=require('./director-contract.cjs')
  const root=tmp(t), base=path.resolve(__dirname,'../eval/director'), dir=path.join(root,'director')
  for(const f of ['director','benchmark-v3'])fs.cpSync(path.join(base,'..',f),path.join(root,f),{recursive:true})
  const original=inspect(dir)
  assert.equal(original.frozen,fs.readFileSync(path.join(dir,'freeze.sha256'),'utf8').trim())
  assert.equal(original.readers.filter(x=>x.pass).length,12)
  function mutate(f,fn){
    const file=path.join(dir,f+'.json'), raw=fs.readFileSync(file), data=JSON.parse(raw)
    fn(data)
    fs.writeFileSync(file,JSON.stringify(data))
    assert.throws(()=>inspect(dir))
    fs.writeFileSync(file,raw)
  }
  mutate('roles',r=>r.exam[0]=r.open[0])
  mutate('calibration',a=>a[0].predictions.forEach(x=>x.predictedDefect=true))
  mutate('train',a=>a[1].family=a[2].family)
  mutate('order',a=>a.fixed[1].alias=a.fixed[0].alias)
  mutate('seal',a=>a.fixed.cases=sha('wrong'))
  mutate('art',a=>a[5].turn=3)
  mutate('../benchmark-v3/cases',a=>a.pop())
  fs.appendFileSync(path.join(dir,'task.txt'),' ')
  assert.notEqual(inspect(dir).frozen,original.frozen)
})

test('A5 发卷不带版本或题号，核原稿、批次和顺序，成对票换边倒序',t=>{
  const {inspect,json}=require('./director-contract.cjs')
  const {issue,pack,join}=require('./director-ballot.cjs')
  const d=path.resolve(__dirname,'../eval/director'), ctx=inspect(d), root=tmp(t)
  const writer=(f,obj)=>fs.writeFileSync(f,JSON.stringify(obj))
  const pair=pack(d,ctx,'pair',0),back=pack(d,ctx,'pair',1).reverse()
  const single=pack(d,ctx,'open',0)
  assert.deepEqual(single,pack(d,ctx,'open',1).reverse())
  assert.deepEqual(Object.keys(single[0]).sort(),['alias','brief','pages','tests','turn'])
  for (const [idx,p] of pair.entries()) {
    assert.deepEqual(Object.keys(p).sort(),['L','R','alias','brief'])
    assert.deepEqual(p.L,back[idx].R)
    assert.deepEqual(p.R,back[idx].L)
  }
  assert.throws(()=>issue(d,ctx,d,'open'))
  for(const seat of ctx.roles.open)fs.mkdirSync(path.join(root,seat))
  issue(d,ctx,root,'open')
  assert.throws(()=>issue(d,ctx,root,'open'))
  for (const seat of ctx.roles.open)for(let n=1;n<=5;n++){
    const folder=path.join(root,seat)
    const fake=json(folder,'set-'+n).map(x=>({alias:x.alias,binary:'11110',reasons:x.tests}))
    writer(path.join(folder,'votes-'+n+'.json'),fake)
  }
  const collect=()=>join(d,ctx,root,'open')
  assert.equal(collect()[0].trial.length,20)
  const folder=path.join(root,ctx.roles.open[0])
  const f=path.join(folder,'votes-1.json'),a=json(folder,'votes-1')
  writer(f,a.slice().reverse())
  assert.throws(collect)
  writer(f,a)
  writer(path.join(folder,'set-1.json'),json(folder,'set-1').slice(1))
  assert.throws(collect)
})
