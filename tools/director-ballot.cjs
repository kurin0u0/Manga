'use strict'
// Build reader packets without roles, branch names, image file names or labels.
// An output folder holds only one reader's work. Share its contents individually.
const path = require('node:path')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { json,read,inspect,upstream,fields,count,versions } = require('./director-contract.cjs')
const { walk } = require('./director-read.cjs')
const { absolute } = require('./director.cjs')
const outsider = (d,root)=>{
  const rel=path.relative(fs.realpathSync(d),fs.realpathSync(root))
  assert(rel.startsWith('..'+path.sep)||path.isAbsolute(rel))
}
const put=(dir,file,x)=>fs.writeFileSync(path.join(dir,file),JSON.stringify(x,null,2)+'\n',{flag:'wx',mode:0o600})
const side=v=>v==='base'?'trial':'base'
const reader=(root,id)=>path.join(root,id)
const pack = (d,ctx,name,index) => {
  const p=name==='fixed'?'fixed-':''
  const qs=name==='fixed'?ctx.fixed:ctx.qs
  const cs=name==='fixed'?json(upstream(d),'criteria'):ctx.cs
  const answers=Object.fromEntries(versions.map(v=>[v,json(d,p+v+'-pages')]))
  const route=ctx.order[name].slice()
  if(index===1)route.reverse()
  return route.map((x,k)=>{
    const i=qs.findIndex(q=>q.id===x.id)
    for(const v of versions)assert.equal(answers[v][i].id,x.id)
    const {brief,turn}=qs[i]
    if(name==='pair'){
      const left=index?side(x.left):x.left
      return {alias:'B'+(k+10),brief,L:answers[left][i].pages,R:answers[side(left)][i].pages}
    }
    return {alias:x.alias,brief,turn,pages:answers[x.version][i].pages,tests:cs[i].tests}
  })
}
const lengths={open:8,fixed:7,pair:5}
function issue(d,ctx,root,name) {
  outsider(d,root)
  const n=lengths[name]
  assert(n)
  if(name==='pair')assert.deepEqual(json(d,'absolute'),absolute(d))
  for(const [i,id] of ctx.roles[name].entries()){
    const folder=reader(root,id)
    const rubric=name==='fixed'?read(upstream(d),'rubric.md'):read(d,name==='pair'?'pairs.md':'rubric.md')
    fs.writeFileSync(path.join(folder,'read.md'),rubric,{flag:'wx',mode:0o600})
    const packet=pack(d,ctx,name,i)
    for(let k=0;k<packet.length;k+=n)put(folder,'set-'+(k/n+1)+'.json',packet.slice(k,k+n))
  }
}
function join(d,ctx,root,name) {
  outsider(d,root)
  const n=lengths[name]
  assert(n)
  return ctx.roles[name].map((id,r)=>{
    const folder=reader(root,id),packet=pack(d,ctx,name,r)
    const ballots=[]
    for(let k=0;k<packet.length;k+=n){
      const number=k/n+1,set=packet.slice(k,k+n)
      assert.deepEqual(json(folder,'set-'+number),set)
      const mark=json(folder,'votes-'+number)
      count(mark,set.length)
      assert.deepEqual(mark.map(x=>x.alias),set.map(x=>x.alias))
      ballots.push(...mark)
    }
    const route=ctx.order[name].slice()
    if(r)route.reverse()
    if(name==='pair'){
      return {id,rows:ballots.map(({alias,...row},i)=>{
        fields(row,'choice reasons')
        const {id,left}=route[i]
        return {id,left:r?side(left):left,...row}
      })}
    }
    const items=name==='fixed'?ctx.fixed:ctx.qs
    const judge={id}
    for(const v of versions){
      judge[v]=items.map(({id})=>{
        const i=route.findIndex(x=>x.version===v && x.id===id)
        const {alias,...vote}=ballots[i]
        fields(vote,'binary reasons')
        return {id,...vote}
      })
    }
    return judge
  })
}
function cold(d,ctx,root,op,files){
  outsider(d,root)
  const output=[]
  for (const [i,id] of ctx.roles.art.entries()) {
    const folder=reader(root,id),order=i>=2?ctx.order.art.slice(7):ctx.order.art.slice(0,7)
    if(i%2)order.reverse()
    const plans=order.map(x=>ctx.art.find(q=>q.id===x.id))
    if(op==='route'){
      const route=order.map(({alias,id,version},k)=>{
        const images=files[version][id]
        count(images,plans[k].pages)
        images.forEach(f=>assert(fs.statSync(f).isFile()))
        return {alias,turn:plans[k].turn,files:images}
      })
      put(folder,'route.json',route)
      continue
    }
    const {current,rows}=walk(folder)
    assert(current.complete)
    const qs=order.map(({alias},i)=>{
      const {tests,brief,turn}=plans[i]
      return {alias,brief,turn,tests,notes:rows.slice(3*i,3*i+3).map(x=>x.text)}
    })
    if(op==='unseal'){
      put(folder,'review.json',qs)
      fs.writeFileSync(path.join(folder,'read.md'),read(d,'rubric.md'),{flag:'wx',mode:0o600})
      continue
    }
    assert(op==='collect')
    assert.deepEqual(json(folder,'review'),qs)
    const votes=json(folder,'votes')
    count(votes,7)
    const grouped=votes.map((vote,k)=>{
      fields(vote,'alias counts binary reasons')
      assert.equal(vote.alias,qs[k].alias)
      return {...order[k],notes:rows.slice(3*k,3*k+3),counts:vote.counts,binary:vote.binary,reasons:vote.reasons}
    })
    output.push({id,rows:grouped})
  }
  return output
}
function deal(op,d,root,name,map){
  const ctx=inspect(d)
  assert.equal(ctx.frozen,read(d,'freeze.sha256').trim())
  if(name==='art'){
    const records=cold(d,ctx,root,op,op==='route'?JSON.parse(fs.readFileSync(map)):undefined)
    if(op==='collect')put(d,'images.json',records)
  } else if(op==='issue')issue(d,ctx,root,name)
  else {
    assert.equal(op,'collect')
    const output={open:'judges',fixed:'fixed-judges',pair:'preferences'}[name]
    put(d,output+'.json',join(d,ctx,root,name))
  }
}
if (require.main===module) {
  try{deal(...process.argv.slice(2))}
  catch(e){console.error('请检查批次、顺序、锁定状态与目录。');process.exitCode=1}
}
module.exports={pack,issue,join,cold,deal}
