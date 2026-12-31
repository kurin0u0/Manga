'use strict'
// Public evidence stays in D. The frozen v3 directory remains byte-identical.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { mark, sha, votes, lock, budget } = require('./turns-select.cjs')
const { cycle } = require('./skill-cycle.cjs')
const { checkNotes } = require('./director-read.cjs')
const { validateOpen,seal,inspect,contract,versions,groups,size,text,valid,fields,unique,count,
  ids,labels,fingerprint,read,json,digest,manifest,upstream } = require('./director-contract.cjs')
const opposite = v => v==='base'?'trial':'base'
const sum = a => a.reduce((s,n)=>s+n,0)
const sameIds = (a,b) => assert.deepEqual(ids(a),ids(b))
const positive = x => Number.isSafeInteger(x) && x>0
const nneg = x => Number.isSafeInteger(x) && x>=0
const evidence = ['trial','base-pages','trial-pages','fixed-base-pages','fixed-trial-pages','judges',
  'fixed-judges','images','artifacts','prompts','preferences','absolute']
const local = (d,files)=>manifest(d,files.map(s=>s+'.json'))
const total = (numbers,tasks) => ({...numbers, tasks, max:tasks*10, cinematic:sum(numbers.axes.slice(2))})

function checkVote(v) {
  assert(typeof v.binary==='string' && /^[01]{5}$/.test(v.binary))
  count(v.reasons,5)
  labels(v.reasons)
}
function preference(p,questions,names) {
  count(p,2)
  assert.deepEqual(ids(p),names)
  labels(names)
  p.forEach(j=>{
    fields(j,'id rows')
    count(j.rows,questions.length)
    assert.deepEqual(ids(j.rows).sort(),ids(questions).sort())
  })
  const oppositeOrder=p[1].rows.slice().reverse()
  sameIds(oppositeOrder,p[0].rows)
  function choices(r) {
    fields(r,'id left choice reasons')
    assert(versions.includes(r.left) && typeof r.choice==='string' && /^[LR=]{3}$/.test(r.choice))
    count(r.reasons,3)
    labels(r.reasons)
    return [...r.choice].map(v=>v==='='?0:(v==='L')===(r.left==='trial')?1:-1)
  }
  const per = p[0].rows.map((x,i)=>{
    const y=oppositeOrder[i]
    assert.equal(x.left,opposite(y.left))
    return [choices(x),choices(y)]
  })
  return [0,1,2].map(k=>{
    const byStory=per.map(t=>t.map(a=>a[k])),flat=byStory.flat(),net=sum(flat)
    const rem=byStory.map(v=>net-sum(v))
    return {win:flat.filter(v=>v===1).length,loss:flat.filter(v=>v===-1).length,
      tie:flat.filter(v=>v===0).length,net,agree:byStory.filter(([a,b])=>a===b).length,
      leaveOne:[Math.min(...rem),Math.max(...rem)]}
  })
}

function checkArt(d,ctx) {
  const {art,roles,order} = ctx
  const prompts=json(d,'prompts'), proofs=json(d,'artifacts'), readers=json(d,'images')
  sameIds(proofs,art)
  sameIds(prompts,art)
  assert.deepEqual(ids(readers),roles.art)
  const allHashes=[], headers=read(d,'header.txt').trim()
  const sets = {base:[[],[]],trial:[[],[]]}, detail={}
  for (const [i,q] of art.entries()) {
    const log=proofs[i], plan=prompts[i]
    for (const z of [log,plan]) fields(z,'id base trial')
    for (const v of versions) {
      const x=plan[v], pages=log[v]
      fields(x,'counts prompts')
      count(pages,q.pages)
      count(x.counts,q.pages)
      count(x.prompts,q.pages)
      assert(x.counts.every(n=>positive(n) && n>=2 && n<=5))
      for (const [k,page] of pages.entries()) {
        fields(page,'sha256 width height panels input references')
        assert(valid(page.sha256) && positive(page.width) && positive(page.height) && nneg(page.panels))
        assert(text(x.prompts[k]) && [...x.prompts[k]].length<=900)
        assert.equal(page.input,sha(headers+'\n\n'+x.prompts[k].trim()))
        const refs = k===0?[]:k===1?[pages[0].sha256]:[pages[k-1].sha256,pages[0].sha256]
        assert.deepEqual(page.references,refs)
        allHashes.push(page.sha256)
      }
    }
  }
  count(allHashes,64)
  unique(allHashes)
  for(const [r,j] of readers.entries()){
    fields(j,'id rows')
    count(j.rows,7)
    const route = r<2?order.art.slice(0,7):order.art.slice(7)
    if (r%2) route.reverse()
    for(const [idx,row] of j.rows.entries()){
      fields(row,'id version alias notes counts binary reasons')
      const {id,version:v,alias}=route[idx]
      assert(row.id===id && row.version===v && row.alias===alias)
      const i = art.findIndex(x=>x.id===id)
      checkNotes(row.notes,alias,proofs[i][v].map(x=>x.sha256),art[i].turn)
      checkVote(row)
      count(row.counts,art[i].pages)
      assert(row.counts.every(nneg))
      assert(!sets[v][r%2][i])
      sets[v][r%2][i]={id,binary:row.binary,reasons:row.reasons}
    }
  }
  for(const v of versions){
    const planned = prompts.flatMap(x=>x[v].counts), made=proofs.flatMap(x=>x[v].map(y=>y.panels))
    const same=made.map((x,i)=>x===planned[i])
    const observations=proofs.flatMap((p,i)=>{
      const rows=readers.flatMap(j=>j.rows.filter(x=>x.id===p.id && x.version===v))
      count(rows,2)
      return p[v].map((y,k)=>[y.panels,rows[0].counts[k],rows[1].counts[k]])
    })
    detail[v]={planned:sum(planned),made:sum(made),matched:same.filter(Boolean).length,
      universal:observations.filter(([a,b,c])=>a===b && a===c).length,
      portrait:proofs.flatMap(x=>x[v]).filter(x=>x.width*3===x.height*2).length}
  }
  return {sets,proofs,detail}
}

// The fixed track is independently recomputed using the original promotion rule.
// Panel seats map to actual readers via order.json and the four image ballots.
function originalScore(d,ctx,pics){
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'director-score-'))
  try {
    const copy=(folder,src,dst=src)=>fs.copyFileSync(path.join(folder,src),path.join(temp,dst))
    for (const f of [...contract,'freeze.sha256']) copy(upstream(d),f)
    for (const f of ['base-pages.json','trial-pages.json','judges.json']) copy(d,'fixed-'+f,f)
    copy(d,'trial.json')
    const put=(f,data)=>fs.writeFileSync(path.join(temp,f+'.json'),JSON.stringify(data))
    const hashes = v=>ctx.art.slice(0,6).map((q,i)=>pics.proofs[i][v].map(y=>y.sha256))
    const a=hashes('base'),b=hashes('trial')
    put('artifacts',ctx.art.slice(0,6).map(({id},i)=>({id,base:a[i],trial:b[i]})))
    put('images',[0,1].map(r=>({id:'panel-'+r,base:pics.sets.base[r].slice(0,6),trial:pics.sets.trial[r].slice(0,6)})))
    return cycle('score',temp)
  } finally { fs.rmSync(temp,{recursive:true,force:true}) }
}
function validateJudges(judges,qs,names) {
  assert.deepEqual(ids(judges),names)
  for (const j of judges) {
    fields(j,'id base trial')
    for(const v of versions) {
      sameIds(j[v],qs)
      for (const vote of j[v]) {
        fields(vote,'id binary reasons')
        checkVote(vote)
      }
    }
  }
}
function choose(a,b,fixedReady,pref) {
  assert(a.hard,'基线不完整')
  const core=k=>[0,1,2].every(i=>b[k].axes[i]>=a[k].axes[i])
  const checks={hard:b.hard,original:fixedReady,openGain:b.open.sum>a.open.sum,openCore:core('open'),
    artCore:core('images'),artSum:b.images.sum>=a.images.sum,
    direction:pref[0].net>0,storyboard:pref[1].net>=0,cinema:pref[2].net>=0}
  const keep=Object.values(checks).every(Boolean)
  return {checks,keep,selected:keep?'trial':'base'}
}
function score(d,ctx) {
  assert.equal(read(d,'freeze.sha256').trim(),ctx.frozen)
  const {qs,roles,order,strata,fixed,art,overlap}=ctx
  const js=json(d,'judges'), fj=json(d,'fixed-judges')
  validateJudges(js,qs,roles.open)
  validateJudges(fj,fixed,roles.fixed)
  assert.deepEqual(json(d,'absolute'),absolute(d))
  const pairs=json(d,'preferences')
  const pref=preference(pairs,qs,roles.pair)
  assert.deepEqual(pairs[0].rows.map(({id,left})=>({id,left})),order.pair)
  const pics=checkArt(d,ctx), prior=originalScore(d,ctx,pics)
  const run=v=>{
    const answers=json(d,v+'-pages')
    const problems=mark(qs,answers,{open:true})
    const sliced=(pair,subset)=>total(votes(pair.map(j=>j[v].filter(x=>ids(subset).includes(x.id))),subset),subset.length)
    const subgroups=Object.fromEntries(groups.map(g=>[g,sliced(js,strata.filter(x=>x.group===g))]))
    const distinct=fixed.filter(q=>!overlap.some(x=>x.stress===q.id))
    return {hard:!problems.length && prior[v].hard,problems,
      open:sliced(js,qs),byGroup:subgroups,distinctFixed:sliced(fj,distinct),
      images:total(votes(pics.sets[v],art),art.length),panels:pics.detail[v]}
  }
  const base=run('base'),trial=run('trial'),decision=choose(base,trial,prior.keep,pref)
  const skill=prior[decision.selected].size.sha256
  const binding=fingerprint([ctx.frozen,local(d,evidence),decision.selected,skill])
  return {base,trial,prior,preferences:pref,...decision,skill,binding}
}
function absolute(d) {
  return {commitment:fingerprint(local(d,evidence.filter(x=>!['absolute','preferences'].includes(x))))}
}

function passes(x) {
  return x.hardErrors===0 && x.sum>=8*x.tasks && x.axes.slice(0,3).every(n=>n*2>=3*x.tasks)
}
function combine(a,b) {
  const out={axes:a.axes.map((x,i)=>x+b.axes[i])}
  for(const k of ['tasks','pages','hardErrors','sum','agree','comparisons']) out[k]=a[k]+b[k]
  return out
}
function verifyExam(x,choice) {
  fields(x,'version digest skill fixed open total passed artifactDigests')
  assert.equal(x.version,choice.selected)
  assert.equal(x.digest,choice.binding)
  assert.equal(x.skill,choice.skill)
  count(x.artifactDigests,3)
  assert(x.artifactDigests.every(valid))
  unique(x.artifactDigests)
  function verifyGroup(z,n,pages) {
    fields(z,'tasks pages hardErrors axes sum agree comparisons')
    assert(z.tasks===n && z.pages===pages && nneg(z.hardErrors) && z.hardErrors<=2*pages+n)
    count(z.axes,5)
    assert(z.axes.every(a=>nneg(a)&&a<=2*n))
    assert.equal(sum(z.axes),z.sum)
    assert(z.comparisons===5*n && nneg(z.agree))
    const different=z.comparisons-z.agree
    assert(different>=sum(z.axes.map(a=>a%2)) && (z.sum-different)%2===0)
    assert(different<=sum(z.axes.map(a=>Math.min(a,2*n-a))))
  }
  verifyGroup(x.fixed,21,105)
  verifyGroup(x.open,9,54)
  verifyGroup(x.total,30,159)
  assert.deepEqual(x.total,combine(x.fixed,x.open))
  assert.equal(x.passed,[x.fixed,x.open,x.total].every(passes))
  return x
}

// A custodian's transaction, not an access control system. Only aggregate fields
// may leave the exam folder. An interrupted exam cannot be re-started.
function batch(op,d,v,ctx,choice) {
  assert(['start','finish'].includes(op))
  const rel=path.relative(fs.realpathSync(d),fs.realpathSync(v))
  assert(rel.startsWith('..'+path.sep) || path.isAbsolute(rel))
  assert.deepEqual(seal(v),ctx.exam)
  assert.equal(digest(v,'task.txt'),digest(upstream(d),'task.txt'))
  assert.equal(digest(v,'open-task.txt'),digest(d,'task.txt'))
  assert.equal(budget(path.join(v,'skill')).sha256,choice.skill)
  const start=path.join(v,'started.sha256'),done=path.join(v,'completed.sha256')
  const files=['result.json','judge1.json','judge2.json']
  assert(!fs.existsSync(done))
  if(op==='start'){
    assert(!files.some(f=>fs.existsSync(path.join(v,f))))
    lock(start,choice.binding)
    return {started:true,digest:choice.binding}
  }
  assert.equal(read(v,'started.sha256').trim(),choice.binding)
  const pair=[json(v,'judge1'),json(v,'judge2')]
  assert.deepEqual(ids(pair),ctx.roles.exam)
  for (const j of pair) {
    fields(j,'id rows')
    count(j.rows,30)
    for (const x of j.rows) {
      fields(x,'id binary reasons')
      checkVote(x)
    }
  }
  const result=json(v,'result')
  count(result,30)
  function group(folder,k,n) {
    const qs=json(path.join(v,folder),'cases')
    const answers=result.slice(k,k+n)
    const ballots=pair.map(j=>j.rows.slice(k,k+n))
    ballots.forEach(a=>sameIds(a,qs))
    const hardErrors=mark(qs,answers,{open:folder==='open'}).length
    return {tasks:n,pages:sum(qs.map(x=>x.pages)),hardErrors,...votes(ballots,qs)}
  }
  const fixed=group('upstream',0,21),open=group('open',21,9),total=combine(fixed,open)
  const x={version:choice.selected,digest:choice.binding,skill:choice.skill,fixed,open,total,
    passed:[fixed,open,total].every(passes),artifactDigests:files.map(f=>digest(v,f))}
  verifyExam(x,choice)
  lock(done,fingerprint(x))
  return x
}
function director(op,d,v) {
  if (op==='seal') return seal(d)
  const ctx=inspect(d,op==='freeze'?v:undefined)
  if(op==='freeze'){
    lock(path.join(d,'freeze.sha256'),ctx.frozen)
    return {frozen:ctx.frozen}
  }
  assert.equal(read(d,'freeze.sha256').trim(),ctx.frozen)
  if(op==='check') return {frozen:ctx.frozen,readers:ctx.readers}
  if(op==='absolute') {
    assert(!fs.existsSync(path.join(d,'preferences.json')))
    validateJudges(json(d,'judges'),ctx.qs,ctx.roles.open)
    validateJudges(json(d,'fixed-judges'),ctx.fixed,ctx.roles.fixed)
    originalScore(d,ctx,checkArt(d,ctx))
    const record=absolute(d)
    lock(path.join(d,'absolute.json'),JSON.stringify(record))
    return record
  }
  const result=score(d,ctx)
  if (op==='score') return result
  assert.deepEqual(json(d,'decision'),result)
  if (op==='verify') return verifyExam(json(d,'exam'),result)
  return batch(op,d,v,ctx,result)
}
if(require.main===module){
  const [op,d,v]=process.argv.slice(2)
  try {
    assert(d && ['seal','freeze','check','absolute','score','start','finish','verify'].includes(op))
    console.log(JSON.stringify(director(op,d,v),null,2))
  } catch (e) {
    console.error(['seal','start','finish','freeze'].includes(op)?
      '请保管人核对封印、包指纹、票据和一次性记录。':e.message)
    process.exitCode=1
  }
}
module.exports={director,validateOpen,preference,choose,verifyExam,batch,checkArt,inspect,absolute}
