'use strict'
// Read-only pixel diagnostics. No images, local file names or private locations
// are emitted. Neither the pixel summaries nor the notes enter the vote.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {versions, text, read, json, ids, count, unique} = require('./director-contract.cjs')
const {sha} = require('./turns-select.cjs')

function analyse(rgb,w,h) {
  assert(Number.isSafeInteger(w) && Number.isSafeInteger(h) && w>1 && h>1)
  const size=w*h
  assert.equal(rgb.length,3*size)
  const hist=Array(64).fill(0), row=new Uint8Array(w)
  let colored=0, edges=0
  for(let k=0,y=0;y<h;y++){
    for(let x=0;x<w;x++,k+=3){
      const r=rgb[k],g=rgb[k+1],b=rgb[k+2]
      hist[((r>>6)<<4)|((g>>6)<<2)|(b>>6)]++
      colored+=Number(Math.max(r,g,b)-Math.min(r,g,b)>=32)
      const l=(54*r+183*g+19*b+128)>>8
      if(x>0 && Math.abs(l-row[x-1])>=24)edges++
      if(y>0 && Math.abs(l-row[x])>=24)edges++
      row[x]=l
    }
  }
  return {hist:hist.map(n=>n/size),colorFraction:colored/size,edgeFraction:edges/(2*size-w-h)}
}
const delta=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/2
const round=x=>Math.round(x*1e5)/1e5
const links=seq=>seq.length<2?seq.map(x=>x.sha256):[seq.at(-1).sha256,seq[0].sha256]
async function gather(d,root) {
  const sharp=require('sharp')
  const files=json(root,'paths'),visits=json(root,'visits'),brief=json(d,'art'),spec=json(d,'prompts')
  const header=read(d,'header.txt').trim()
  assert.deepEqual(ids(brief),ids(spec))
  const hashes=[],artifacts=[],visual=[]
  for(const [i,{id,pages}] of brief.entries()){
    const facts={id},details={id}
    for(const v of versions) {
      const list=files[v][id], obs=visits[v+'-'+id], plan=spec[i][v]
      for(const a of [list,obs,plan.counts,plan.prompts])count(a,pages)
      const seq=[],comment=[]
      let prev
      for(const [k,f] of list.entries()) {
        const [panels,note]=obs[k]
        assert(Number.isSafeInteger(panels) && panels>=0 && text(note))
        const buf=fs.readFileSync(f),sha256=sha(buf)
        const {data,info}=await sharp(buf).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
        const {width,height}=info, input=sha(header+'\n\n'+plan.prompts[k].trim())
        const x=analyse(data,width,height)
        comment.push({page:k+1,planned:plan.counts[k],panels,note,colorFraction:round(x.colorFraction),
          edgeFraction:round(x.edgeFraction),paletteDelta:prev?round(delta(prev,x.hist)):null})
        prev=x.hist
        seq.push({sha256,width,height,panels,input,references:links(seq)})
        hashes.push(sha256)
      }
      facts[v]=seq
      details[v]=comment
    }
    artifacts.push(facts)
    visual.push(details)
  }
  count(hashes,64)
  unique(hashes)
  return {artifacts,visual}
}

async function main([op,d,root]){
  assert(['collect','verify'].includes(op))
  const outputs=await gather(d,root)
  for(const [name,rows] of Object.entries(outputs)){
    if(op==='verify')assert.deepEqual(json(d,name),rows)
    else fs.writeFileSync(path.join(d,name+'.json'),JSON.stringify(rows,null,2)+'\n',{flag:'wx'})
  }
  console.log('已核对 14 篇次、64 张不同原图和逐页记录。')
}
if(require.main===module)main(process.argv.slice(2)).catch(()=>{
  console.error('请核对库外原件、手记、sharp 依赖、摘要或写入位置。')
  process.exitCode=1
})
module.exports={analyse,delta,links,gather}
