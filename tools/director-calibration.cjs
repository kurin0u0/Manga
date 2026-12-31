'use strict'
// Retrospective surface-cue audit. Does not grade readers or choose a skill.
const assert=require('node:assert/strict')
const {json,upstream}=require('./director-contract.cjs')
const {scoreCalibration}=require('./benchmark-v3-cal.cjs')

const norm=m=>{
  const magnitude=Math.hypot(...m.values())
  return new Map(Array.from(m,([k,w])=>[k,w/magnitude]))
}
const dot=(a,b)=>Array.from(a,([k,w])=>w*(b.get(k)||0)).reduce((x,y)=>x+y,0)
function vector(chars){
  const counts=new Map()
  for(let i=1;i<chars.length;i++){
    const k=chars[i-1]+chars[i]
    counts.set(k,(counts.get(k)||0)+1)
  }
  return norm(counts)
}
function center(samples){
  assert(samples.length)
  const total=new Map()
  for(const x of samples)for(const [k,w] of x.vec)total.set(k,(total.get(k)||0)+w)
  return {length:samples.reduce((a,x)=>a+x.size,0)/samples.length,vec:norm(total)}
}
function shortcuts(items,key){
  assert(items.length&&items.length===key.length)
  assert.equal(new Set(items.map(t=>t.id)).size,items.length)
  const rows=items.map(({id,axis,draft},i)=>{
    const row=key[i]
    assert(row.id===id&&row.axis===axis&&Number.isSafeInteger(axis)&&typeof row.hasDefect==='boolean')
    const chars=Array.from(draft)
    return {id,axis,size:chars.length,vec:vector(chars),positive:row.hasDefect}
  })
  const length=[],pairs=[]
  for(const {id,axis,size,vec} of rows){
    const fit=rows.filter(t=>t.axis!==axis),train=fit.length
    const p=center(fit.filter(x=>x.positive)),n=center(fit.filter(x=>!x.positive))
    length.push({id,train,guess:Math.abs(size-p.length)<Math.abs(size-n.length)})
    pairs.push({id,train,guess:dot(vec,p.vec)>dot(vec,n.vec)})
  }
  return {length,pairs}
}
function diagnostic(d){
  const b=upstream(d),items=json(b,'calibration'),key=json(b,'calibration-key')
  const out={}
  for(const [method,data] of Object.entries(shortcuts(items,key))){
    assert(data.length===40&&data.every(x=>x.train===32))
    const predictions=data.map(({id,guess})=>({id,predictedDefect:guess,evidence:'诊断程序 '+method}))
    const {pass,byAxis,...confusion}=scoreCalibration(items,key,predictions)
    out[method]=confusion
  }
  return out
}
if(require.main===module)console.log(JSON.stringify(diagnostic(process.argv[2]),null,2))
module.exports={shortcuts,diagnostic}
