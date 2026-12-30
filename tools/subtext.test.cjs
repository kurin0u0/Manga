const test = require('node:test')
const assert = require('node:assert/strict')
const {evaluate,gate,key,vision} = require('./subtext.cjs')

function mock(){
  const observed={old:{},new:{}}, readers=[[],[]]
  for(const [k,alias] of Object.entries(key)){
    const v=k[0]==='O'?'old':'new'
    observed[v][k.slice(1)]='111100'
    for(const r of readers)r.push({alias,first:'人在门口接朋友',hit:1,reason:'认出迎接',marks:[1,1,1,1,1],
      evidence:['镜头','时间','表演','重读','余波'],keep:'末格',diagram:'无'})
  }
  return {observed,readers}
}
test('distinct labels for a scene and independent transfer denominator',()=>{
  const {observed,readers}=mock()
  const first=readers[0].find(x=>x.alias===key.OL18)
  first.hit=0
  first.marks.fill(0)
  observed.new.H='011110'
  const m=evaluate(observed,readers)
  assert.equal(m.old.dev.hits,11)
  assert.equal(m.new.dev.n,12)
  assert.equal(m.new.fresh.hits,4)
  assert.equal(m.old.fresh.mean,5)
  assert.equal(m.new.vision.tp,31)
  assert.equal(m.new.vision.fn,1)
  assert.equal(m.new.vision.fp,1)
  assert.equal(m.new.vision.tn,15)
  assert.equal(m.new.vision.f1,31/32)
  assert.ok(m.disagreements.includes('OL18'))
  assert.deepEqual(m.splitRead,['OL18'])
  assert.equal(m.upgrade,false)
})
test('an apparently clear still can miss the intended subtext',()=>{
  const {observed,readers}=mock()
  readers[1].find(x=>x.alias===key.OS).hit=0
  const out=evaluate(observed,readers)
  assert.equal(out.old.vision.f1,1)
  assert.equal(out.old.dev.mean,out.new.dev.mean)
  assert.equal(out.old.dev.hits+1,out.new.dev.hits)
  assert.equal(out.upgrade,true)
})
test('reject gaps, invalid labels, duplicates and unsupported ratings',()=>{
  const {observed,readers}=mock()
  for(const bad of [{alias:'X'},{first:''},{hit:2},{hit:true},{reason:' '},{evidence:[]},
    {marks:[3,0,1,2,0]},{keep:''},{diagram:null}]){
    const other=structuredClone(readers)
    Object.assign(other[0][0],bad)
    assert.throws(()=>evaluate(observed,other))
  }
  for (const bad of [readers.slice(1),[readers[0],readers[1].slice(1)],
    [readers[0],readers[1].map((r,i)=>i===1?readers[1][0]:r)]])assert.throws(()=>evaluate(observed,bad))
  for(const h of [undefined,'1','1111001','11100?'])assert.throws(()=>vision({...observed.new,H:h}))
  assert.equal(vision(Object.fromEntries(Object.keys(observed.old).map(k=>[k,'000000']))).precision,null)
})
test('all promotion checks must pass on the same run',()=>{
  const a={dev:{hits:8,mean:7},fresh:{hits:3,mean:6},vision:{f1:0.9}}
  const b={...a,dev:{hits:9,mean:7}}
  assert.equal(gate(a,b),true)
  for(const bad of [{dev:{hits:8,mean:8}},{dev:{hits:12,mean:6.9}},
    {fresh:{hits:2,mean:10}},{fresh:{hits:4,mean:5.9}},{vision:{f1:0.89}}])assert.equal(gate(a,{...b,...bad}),false)
  assert.equal(gate({...a,fresh:{hits:4,mean:6}},b),false)
  assert.equal(gate({...a,fresh:{hits:1,mean:6}},{...b,fresh:{hits:2,mean:6}}),false)
})

test('the supplemental image check never overrides the primary record',()=>{
  const {audit}=require('./subtext.cjs')
  const {observed}=mock()
  const check=Object.fromEntries(Object.values(key).map(a=>[a,{bits:'111100',why:'已对照'}]))
  check[key.OF].bits='101000'
  assert.deepEqual(audit(observed,check),{n:96,matches:94,diff:['OF.2','OF.4']})
  assert.equal(observed.old.F,'111100')
  check[key.OF].why=''
  assert.throws(()=>audit(observed,check))
})

test('ambiguous first readings remain inspectable and require a literal excerpt',()=>{
  const {withUncertainty}=require('./subtext.cjs')
  const {readers}=mock()
  const row={reader:1,alias:readers[0][0].alias,quote:'门口',reason:'保留原话'}
  const filtered=withUncertainty(readers,[row])
  assert.equal(filtered[0][0].hit,0)
  assert.equal(readers[0][0].hit,1)
  assert.throws(()=>withUncertainty(readers,[{...row,quote:'不存在'}]))
  assert.throws(()=>withUncertainty(readers,[row,row]))
})

test('offline replay reproduces both the blind labels and the literal ambiguity review',()=>{
  const {execFileSync}=require('node:child_process')
  const out=JSON.parse(execFileSync(process.execPath,[require.resolve('./subtext.cjs')]))
  assert.deepEqual([out.old.dev.mean,out.new.dev.mean,out.old.fresh.mean,out.new.fresh.mean],[8.75,9,9.25,9.5])
  assert.deepEqual([out.old.dev.hits,out.new.dev.hits,out.old.fresh.hits,out.new.fresh.hits],[12,9,4,4])
  assert.equal(out.beforeAmbiguityReview.new,11)
  assert.equal(out.beforeAmbiguityReview.upgrade,false)
  assert.equal(out.upgrade,false)
  assert.deepEqual(out.agreement,{equal:70,items:80})
  assert.deepEqual(out.audit,{n:96,matches:96,diff:[]})
})
