'use strict'
// Descriptive audit only. The selection code never reads this report.
const assert=require('node:assert/strict')
const {director}=require('./director.cjs')
const {versions,groups,json,upstream}=require('./director-contract.cjs')
const sum=a=>a.reduce((n,x)=>n+x,0)
const signed=n=>n>0?'+'+n:String(n)
const range=pair=>pair.map(signed).join(' 至 ')
const axis=['导演','分镜','电影感']
const book=(rows,id)=>{const row=rows.find(x=>x.id===id);assert(row);return row}
const split=votes=>{
  assert.equal(votes.length,2)
  const counts=Array.from({length:5},(_,i)=>sum(votes.map(x=>Number(x.binary[i]))))
  return {vector:counts.join(''),sum:sum(counts)}
}
const which=(left,v)=>v==='='?0:(left==='trial')===(v==='L')?1:-1
function briefSeries(data) {
  const net=sum(data),rest=data.map(x=>net-x)
  const count=sign=>data.filter(x=>Math.sign(x)===sign).length
  return {win:count(1),loss:count(-1),tie:count(0),net,leaveOne:[Math.min(...rest),Math.max(...rest)]}
}
// Flip together all votes for each story. Count both tails exactly.
// This is a fragility check under exchangeability, not a new gate.
function signCheck(data) {
  const active=data.filter(n=>n!==0),observed=Math.abs(sum(data))
  let ways=new Map([[0,1]])
  for(const d of active) {
    const next=new Map()
    for(const [value,n] of ways)for(const t of [value+d,value-d])next.set(t,(next.get(t)||0)+n)
    ways=next
  }
  const atLeast=sum([...ways].filter(([v])=>Math.abs(v)>=observed).map(([,n])=>n))
  return {nonzero:active.length,atLeast,possible:2**active.length}
}

function breakdown(d){
  const score=director('score',d)
  assert.deepEqual(json(d,'decision'),score)
  const q=json(d,'criteria'),fixed=json(upstream(d),'criteria'),art=json(d,'art'),roles=json(d,'roles')
  const groupsById=json(d,'strata'),pairs=json(d,'preferences'),pic=json(d,'images')
  const table=(questions,readers)=>questions.map(({id,family})=>{
    const data=versions.map(v=>split(readers?readers.map(j=>book(j[v],id)):
      pic.flatMap(j=>j.rows.filter(r=>r.id===id&&r.version===v))))
    const [base,trial]=data
    const row={id,family,base,trial,diff:trial.sum-base.sum}
    if(questions===q){
      row.group=book(groupsById,id).group
      row.pair=axis.map((_,k)=>pairs.map(j=>{
        const r=book(j.rows,id)
        return which(r.left,r.choice[k])
      }))
      row.net=row.pair.map(sum)
    }
    return row
  })
  const open=table(q,json(d,'judges')),stress=table(fixed,json(d,'fixed-judges')),images=table(art)
  const rows=[open,stress,images]
  for(const v of versions)for(const [i,total] of [score[v].open,score.prior[v].validation,score[v].images].entries()){
    assert.equal(sum(rows[i].map(x=>x[v].sum)),total.sum)
    assert.deepEqual(total.axes,Array.from({length:5},(_,k)=>sum(rows[i].map(x=>Number(x[v].vector[k])))))
  }
  const results=axis.map((_,k)=>{
    const values=open.map(x=>x.net[k]), individual=open.flatMap(x=>x.pair[k])
    const s=briefSeries(values),a=briefSeries(individual),rep=score.preferences[k]
    for(const key of ['win','loss','tie','net'])assert.equal(a[key],rep[key])
    assert.deepEqual(s.leaveOne,rep.leaveOne)
    return {...s,...signCheck(values)}
  })
  const articles=groups.map(g=>{
    const cards=open.filter(x=>x.group===g)
    return [g,...axis.map((_,k)=>sum(cards.map(x=>x.net[k])))]
  })
  const readerTotals=roles.pair.map((name,i)=>[name,...axis.map((_,k)=>sum(open.map(x=>x.pair[k][i])))])
  return {rows,articles,readerTotals,results}
}
// This is a post-hoc question about ceiling effects. The gate has already run.
// Net 1 could be one win and a draw. Only ±2 means both readers chose a side.
function diagnose(rows) {
  const tied=rows.filter(x=>x.diff===0), clear=n=>Math.abs(n)===2
  const all=tied.filter(x=>x.net.every(clear))
  const axes=axis.map((_,i)=>{
    const count=n=>tied.filter(x=>x.net[i]===n).length
    return [count(2),count(-2),tied.length-count(2)-count(-2)]
  })
  return {tied:tied.length,distinguished:tied.filter(x=>x.net.some(clear)).length,
    all:all.length,tradeoffs:all.filter(x=>new Set(x.net).size>1).length,axes,
    opposed:[-2,2].map(n=>tied.filter(x=>x.net[1]===n&&x.net[2]===-n).map(x=>x.id))}
}
function render(d){
  const {rows,results,articles,readerTotals}=breakdown(d)
  const out=['# 从一篇追到一票','',
    '[原票](../../eval/director/judges.json) · [指定组票](../../eval/director/fixed-judges.json) · [实图记录](../../eval/director/images.json) · [换边比较](../../eval/director/preferences.json) · [复算工具](../../tools/director-breakdown.cjs)','',
    '五位数按因果、动作、切口、表演、色光排列。0 表示两人否决，1 为分歧，2 为两人通过。差值为候选总票减主线，单篇满分 10。偏好每格依次记两位读者，候表示偏好候选，主表示偏好主线，平为平局。','']
  const table=(names,list)=>{
    for(const a of [names,names.map(()=>'---'),...list])out.push('| '+a.join(' | ')+' |')
    out.push('')
  }
  const word=n=>n===0?'平':n>0?'候':'主'
  const names=['开放委托','指定委托','实图复用']
  rows.forEach((data,i)=>{
    out.push('## '+names[i],'')
    table(['编号',i===2?'题面':'故事','主线','候选','差',...(i?[]:axis)],data.map(x=>[
      x.id,x.family||book(json(d,'art'),x.id).brief,'`'+x.base.vector+'`','`'+x.trial.vector+'`',signed(x.diff),
      ...(i?[]:x.pair.map(a=>a.map(word).join(' / ')))]))
  })
  out.push('## 哪些结果依赖少数故事','',
    '下表把两张偏好票合在每篇里。同一篇里一人选主线、一人选候选，净票为零。胜负平按篇计。删一篇给出余下的净票区间。','')
  const counts=s=>[s.win,s.loss,s.tie,signed(s.net),range(s.leaveOne)]
  table(['偏好','胜篇','负篇','平篇','净票','删一篇','极端排列 / 总排列'],
    results.map((x,i)=>[axis[i],...counts(x),x.atLeast+' / '+x.possible]))
  out.push('补充检查只假设零差时可以在每篇内把主线和候选整组换标。忽略净票零的故事，在剩余篇内将两人的方向一起翻转，穷举正负号。统计净票绝对值不小于观测值的排列。各轴共用故事，试用者按批创作，也可能有相关性。这是敏感性描述，不改变保留门槛，不外推到读者人群。','')
  table(['二元票差','胜篇','负篇','平篇','净票','删一篇'],rows.map((a,i)=>[names[i],...counts(briefSeries(a.map(x=>x.diff)))]))
  out.push('## 在哪些委托和读者处改变方向','','各类四篇八票。正数为候选净胜。每位读者每轴各有二十票。','')
  const sign=([name,...ns])=>[name,...ns.map(signed)]
  table(['类型',...axis],articles.map(sign))
  table(['对读者',...axis],readerTotals.map(sign))
  const z=diagnose(rows[0])
  out.push('## 五问打平之后，两位读者还选得出来吗','',
    '选版完成后才做这项分析，不改变判法。只取开放组两版二元总票相同的 '+z.tied+' 篇。两人都指向同一稿才算同选。','')
  table(['维度','同选候选','同选主线','未同选'],z.axes.map((a,i)=>[axis[i],...a]))
  out.push('有 '+z.distinguished+' 篇至少一项同选。三项各自都能形成共同偏好的 '+z.all+' 篇里，有 '+z.tradeoffs+' 篇在不同维度选中了不同版本。','',
    '- 分镜同选主线、电影感同选候选的篇目有 '+(z.opposed[0].join('、')||'零篇')+'。',
    '- 分镜同选候选、电影感同选主线的篇目有 '+(z.opposed[1].join('、')||'零篇')+'。','',
    '对照要求给出删格或换序后的具体损失，仍可能鼓励读者把微小差别说得过重。以上只描述这两位对话读者，未校准偏好强度。','')
  return out.join('\n')
}
if(require.main===module)process.stdout.write(render(process.argv[2]))
module.exports={split,briefSeries,which,signCheck,breakdown,diagnose,render}
