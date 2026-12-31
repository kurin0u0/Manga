'use strict'
// Optional local debrief. No imports, writes or references to the official vote files.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const names=['导演','分镜','电影感']
const sides=['甲','乙','平局']
function summarize(records){
  assert(records.length>0)
  const files=new Set()
  const axes=names.map(name=>({name,trial:0,base:0,tie:0,skipped:0,missing:records.length*20}))
  for(const file of records){
    assert(file.round===7&&file.format===1&&Array.isArray(file.judgments))
    const id=createHash('sha256').update(JSON.stringify(file)).digest('hex')
    assert(!files.has(id))
    files.add(id)
    const done=new Set()
    for(const row of file.judgments){
      if(row.group!=='open')continue
      assert(typeof row.id==='string'&&/^D(0[1-9]|1[0-9]|20)$/.test(row.id)&&!done.has(row.id))
      done.add(row.id)
      assert.deepEqual(row.order.slice().sort(),['base','trial'])
      for(const [name,choice] of Object.entries(row.decisions)){
        const axis=axes.find(a=>a.name===name),state=row.atVote[name]
        assert(axis&&sides.includes(choice))
        for(const k of ['complete','afterReveal','edited'])assert.equal(typeof state[k],'boolean')
        axis.missing--
        if(!state.complete||state.afterReveal||state.edited){axis.skipped++;continue}
        const direction=choice==='平局'?'tie':row.order[sides.indexOf(choice)]
        axis[direction]++
      }
    }
  }
  return {files:records.length,axes}
}
if(require.main===module)try{
  const records=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,'utf8')))
  console.log(JSON.stringify(summarize(records),null,2))
}catch{
  console.error('请给出本轮试读导出的文件，检查格式和重复。')
  process.exitCode=1
}
module.exports={summarize}
