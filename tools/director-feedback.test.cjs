'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {summarize}=require('./director-feedback.cjs')
const mark=()=>({complete:true,afterReveal:false,edited:false})
const row=(id,order=['trial','base'])=>({id,order,group:'open',note:'不应出现在汇总里的个人笔记',
  decisions:{导演:'甲',分镜:'乙',电影感:'平局'},
  atVote:{导演:mark(),分镜:mark(),电影感:mark()}})
const one=()=>({round:7,format:1,judgments:[row('D01'),row('D02',['base','trial'])]})
test('本机复读单独汇总两边同读完且未揭晓未试剪的开放篇，换边还原，保留平局',()=>{
  const v=one(),[a,b]=v.judgments
  a.atVote.导演.afterReveal=true
  b.atVote.电影感.edited=true
  a.atVote.分镜.complete=false
  v.judgments.push({group:'art',id:'TR29'})
  const result=summarize([v])
  assert.deepEqual(result.axes,[
    {name:'导演',trial:0,base:1,tie:0,skipped:1,missing:18},
    {name:'分镜',trial:1,base:0,tie:0,skipped:1,missing:18},
    {name:'电影感',trial:0,base:0,tie:1,skipped:1,missing:18}])
  assert(!JSON.stringify(result).includes('个人笔记'))
})
test('拒收重复导出、同一篇两次、错误版本与未记录投票时点的个人票',()=>{
  const data=one()
  assert.throws(()=>summarize([data,structuredClone(data)]))
  for(const edit of [a=>a.round++,a=>a.judgments[0].order[0]='base',a=>a.judgments[0].id='D02',
    a=>delete a.judgments[1].atVote,a=>a.judgments[1].decisions.导演='甲乙',a=>a.judgments[1].id='D21']){
    const v=one()
    edit(v)
    assert.throws(()=>summarize([v]))
  }
})
