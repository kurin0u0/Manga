'use strict'
// Regression fixtures from the already selected round. None define selection criteria.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const test=require('node:test')
const {sha}=require('./turns-select.cjs')
const {director,checkArt}=require('./director.cjs')
const {read,json,ids,inspect,versions,upstream}=require('./director-contract.cjs')
const {render}=require('./director-breakdown.cjs')
const d=path.resolve(__dirname,'../eval/director')
const data=name=>json(d,name)
const copy=t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'director-record-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  for(const src of [d,upstream(d)])fs.cpSync(src,path.join(tmp,path.basename(src)),{recursive:true})
  return path.join(tmp,'director')
}
function change(dir,file,mutate,run){
  const target=path.join(dir,file+'.json')
  const original=fs.readFileSync(target)
  try {
    const x=JSON.parse(original)
    mutate(x)
    fs.writeFileSync(target,JSON.stringify(x,null,2)+'\n')
    assert.throws(run)
  } finally {fs.writeFileSync(target,original)}
}

test('A1–A5 从公开盲稿和判读复算选版，逐篇报告能逐字重建',()=>{
  const result=director('score',d)
  assert.deepEqual(result,data('decision'))
  assert.equal(result.keep,false)
  assert.equal(result.selected,'base')
  assert.deepEqual(result.preferences.map(x=>x.net),[10,-6,-8])
  assert.equal(render(d),read(path.join(__dirname,'../docs/director'),'by-story-astra.md'))
  const train=data('train'),attempts=data('rehearsal')
  assert.deepEqual(ids(attempts),ids(train))
  for(const session of [1,2]){
    const subset=attempts.filter(x=>x.session===session)
    assert.deepEqual(subset.map(x=>x.order).sort((a,b)=>a-b),Array.from({length:25},(_,i)=>i+1))
  }
  for(const row of attempts)assert(row.risk.trim()&&row.cut.trim()&&['L','R'].includes(row.source))
  for(const v of versions){
    const answers=['','fixed-'].flatMap(k=>data(k+v+'-pages'))
    assert.equal(answers.length,41)
    const pages=answers.flatMap(x=>x.pages)
    assert.equal(pages.length,225)
    assert.equal(pages.flatMap(x=>x.panels).length,v==='base'?789:803)
  }
})

test('A6 逐页笔记、页格数和图像目录一一对应，三段冷读完整且互异',()=>{
  const sources=data('artifacts'),records=data('visual'),prompts=data('prompts')
  assert.deepEqual(ids(records),ids(sources))
  const notes=data('images').flatMap(j=>j.rows.flatMap(x=>x.notes))
  assert.equal(new Set(notes.map(x=>x.digest)).size,84)
  for (const [i,c] of sources.entries()) for(const v of versions){
    const facts=records[i][v]
    assert.equal(facts.length,c[v].length)
    for(const [k,p] of facts.entries()){
      assert.equal(p.page,k+1)
      assert.equal(p.planned,prompts[i][v].counts[k])
      assert.equal(p.panels,c[v][k].panels)
      assert.deepEqual([c[v][k].width,c[v][k].height],[1024,1536])
      assert(p.note.trim())
      const ratio=x=>Number.isFinite(x)&&x>=0&&x<=1
      assert(ratio(p.colorFraction)&&ratio(p.edgeFraction))
      assert(k===0?p.paletteDelta===null:ratio(p.paletteDelta))
    }
  }
})

test('A6 改别名、段落、参照顺序、逐页提示或同图两投时，图证独立失败',t=>{
  const dir=copy(t),ctx=inspect(dir),run=()=>checkArt(dir,ctx)
  run()
  for(const [file,edit] of [
    ['images',v=>v[0].rows[0].alias='Z00'],
    ['images',v=>v[0].rows[0].notes[0].text+='改'],
    ['images',v=>v[0].rows[0].counts.pop()],
    ['artifacts',v=>v[1].trial[2].references.reverse()],
    ['artifacts',v=>v[1].trial.at(-1).sha256=v[1].base.at(-1).sha256],
    ['prompts',v=>v[2].base.prompts[1]+='改']
  ]) change(dir,file,edit,run)
})

test('A7 绝对票锁先于对照票，单改任一份原稿或票据都不能冒用原决定',t=>{
  const dir=copy(t),run=()=>director('score',dir)
  for(const [file,edit] of [
    ['base-pages',v=>v[0].pages[0].panels[0]+='改'],
    ['judges',v=>v[0].trial[0].binary='00000'],
    ['absolute',v=>v.commitment=sha('改')],
    ['fixed-judges',v=>v[0].base[0].reasons[0]+='改'],
    ['preferences',v=>v[0].rows[0].left=v[1].rows.at(-1).left],
    ['trial',v=>v.sha256=sha('另一个候选')]
  ]) change(dir,file,edit,run)
  assert.deepEqual(run(),data('decision'))
})

test('A7 公开终验与封卷摘要一致，编辑绑定、分母、过线结论、个人字段都不能通过',t=>{
  const {fingerprint}=require('./director-contract.cjs')
  const dir=copy(t),run=()=>director('verify',dir)
  const result=run()
  assert.deepEqual(result,data('exam'))
  assert.equal(fingerprint(result),'5cbf41ae4332c0f9d48e8a08ab5d83680556cbf11085e4edc34a22ebf8c7a271')
  assert.equal(result.version,data('decision').selected)
  for(const [file,edit] of [
    ['exam',v=>v.total.comparisons--],
    ['exam',v=>v.passed=!v.passed],
    ['exam',v=>v.open.id='无关字段'],
    ['exam',v=>v.skill=sha('其他包')],
    ['exam',v=>v.total.sum--],
    ['decision',v=>v.binding=sha('重做')],
    ['preferences',v=>v[0].rows[0].reasons[0]+='后来改动']
  ]) change(dir,file,edit,run)
  assert.deepEqual(run(),result)
})

test('离线文字试读只带公开稿件、判读和验收汇总，不得覆盖旧输出',t=>{
  const {build}=require('./director-reader.cjs')
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'director-standalone-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  assert.deepEqual(build(d,tmp),{stories:41,practice:50,localPages:0})
  assert.deepEqual(fs.readdirSync(tmp),['第七轮翻页试读.html'])
  const source=read(tmp,'第七轮翻页试读.html')
  const x=JSON.parse(source.split('<script id="book" type="application/json">')[1].split('</script>')[0])
  assert.equal(x.local,false)
  assert.deepEqual(x.report,{decision:data('decision'),exam:data('exam')})
  assert.deepEqual(Object.keys(x.all).sort(),['art','fixed','open','practice'])
  for(const v of versions)for(const s of x.all.art)for(const page of s[v])assert(!('src' in page))
  assert(!source.includes(tmp)&&!source.includes(d))
  assert.throws(()=>build(d,tmp),{code:'EEXIST'})
})
