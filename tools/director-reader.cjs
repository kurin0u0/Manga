'use strict'
// Creates an offline reading copy. Original art stays in its own directory.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {versions,json,read,upstream,ids,count}=require('./director-contract.cjs')
const {sha}=require('./turns-select.cjs')
const {director}=require('./director.cjs')
const names={TR15:'下坡',TR18:'栅门',TR21:'橱窗',TR24:'雨檐',TR26:'暗房',TR28:'侧幕',TR29:'傍晚'}
const file='第七轮翻页试读.html',index='第七轮逐页索引.md'
const book=(list,id)=>{const row=list.find(x=>x.id===id);assert(row);return row}
const both=fn=>Object.fromEntries(versions.map(v=>[v,fn(v)]))
const escapeData=x=>JSON.stringify(x).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')

function shelves(d){
  const train=json(d,'train'),exercise=json(d,'rehearsal')
  assert.deepEqual(ids(train),ids(exercise))
  const practice=train.map((x,i)=>({...x,risk:exercise[i].risk,cut:exercise[i].cut}))
  const groups=json(d,'strata')
  const scripts=(source,prefix)=>{
    const cases=json(source,'cases'), tests=json(source,'criteria')
    const pages=both(v=>json(d,prefix+v+'-pages'))
    return cases.map(({id,brief},i)=>{
      for(const v of versions)assert.equal(id,pages[v][i].id)
      return {id,brief,label:prefix?'指定翻页':book(groups,id).group,
        tests:book(tests,id).tests,...both(v=>pages[v][i].pages)}
    })
  }
  const art=json(d,'art'),prompt=json(d,'prompts'),obs=json(d,'visual')
  const a=art.map(({id,brief,tests})=>({
    id,brief,label:names[id],tests,...both(v=>book(obs,id)[v].map(({note,panels,planned,page})=>({
      note,panels,planned,prompt:book(prompt,id)[v].prompts[page-1]
    })))
  }))
  return {art:[a.at(-1),...a.slice(0,-1)],open:scripts(d,''),fixed:scripts(upstream(d),'fixed-'),practice}
}

function evidence(d,all){
  const exam=director('verify',d)
  for(const group of ['open','fixed']) {
    const judges=json(d,group==='fixed'?'fixed-judges':'judges')
    for(const story of all[group])story.ballots=both(v=>judges.map(j=>{
      const {binary,reasons}=book(j[v],story.id)
      return {binary,reasons}
    }))
  }
  const images=json(d,'images')
  for (const story of all.art)story.ballots=both(v=>{
    const rows=images.flatMap(j=>j.rows.filter(r=>r.id===story.id&&r.version===v))
    count(rows,2)
    return rows.map(({binary,reasons,notes})=>({binary,reasons,notes:notes.map(x=>x.text)}))
  })
  const p=json(d,'preferences')
  for(const s of all.open)s.preferences=p.map(j=>{
    const {left,choice,reasons}=book(j.rows,s.id)
    return {left,choice,reasons}
  })
  return {decision:json(d,'decision'),exam}
}

function linkOriginals(d,dir,ops,stories){
  const map=json(ops,'paths'),catalog=json(d,'artifacts')
  const md=['# 第七轮 · 逐页索引','','[离线翻页、切换两个版本和查看判读]('+file+')','',
    '7 个训练故事各画两版。这里直接引用本机的 64 页原图，移动网页或图片会影响阅读。仅供内部试读。','']
  for (const story of stories){
    const {id,label}=story,proof=book(catalog,id)
    md.push('## '+id+' · '+label,'')
    for(const v of versions){
      const links=story[v].map((x,i)=>{
        const f=fs.realpathSync(map[v][id][i])
        assert.equal(sha(fs.readFileSync(f)),proof[v][i].sha256)
        const relative=path.relative(dir,f).split(path.sep)
        assert(!path.isAbsolute(path.relative(dir,f)))
        x.src=relative.map(s=>encodeURIComponent(s).replaceAll('(','%28').replaceAll(')','%29')).join('/')
        return '[第 '+(i+1)+' 页]('+x.src+')'
      })
      md.push((v==='base'?'主线　':'候选　')+links.join(' · '),'')
    }
  }
  return md.join('\n')
}
function outside(dir){
  const rel=path.relative(fs.realpathSync(path.resolve(__dirname,'..')),fs.realpathSync(dir))
  return rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel)
}
function build(d,dir,ops){
  const dest=fs.realpathSync(dir)
  assert(outside(dest),'输出目录须在仓库外')
  const all=shelves(d), report=evidence(d,all)
  const md=ops?linkOriginals(d,dest,ops,all.art):null
  const template=read(__dirname,'director-reader.html')
  assert.equal(template.split('__SHELF__').length,2)
  const data=escapeData({all,report,local:Boolean(ops)})
  const page=template.replace('__SHELF__',()=>data)
  const write=(name,s)=>fs.writeFileSync(path.join(dest,name),s,{flag:'wx',mode:0o600})
  write(file,page)
  if(md)write(index,md)
  return {stories:all.open.length+all.fixed.length,practice:all.practice.length,localPages:md?64:0}
}
if(require.main===module)try{console.log(build(...process.argv.slice(2)))}
catch{console.error('请检查选版和终验、库外空白输出位置或原图摘要。');process.exitCode=1}
module.exports={build,shelves,evidence,linkOriginals,escapeData,outside}
