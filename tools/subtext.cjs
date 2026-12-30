// Replays recorded blind readings. No image inference and no access to the private originals.
const assert=require('node:assert/strict')
const path=require('node:path')
const {count,rates}=require('./color-eval.cjs')
const load=name=>require(path.join(__dirname,'../eval/subtext',name+'.json'))
const key=load('key'), features=load('features')
const dev=['F','J','G','S','T','L18'], fresh=['H','V']
const ids=[...dev,...fresh], versions={O:'old',N:'new'}
const text=s=>typeof s==='string' && s.trim().length>0
const mean=xs=>xs.reduce((s,x)=>s+x,0)/xs.length
const sum=xs=>xs.reduce((s,x)=>s+x,0)
function keys(obj,names){
  assert.deepEqual(Object.keys(obj).sort(),[...names].sort(),'missing, duplicate or unexpected item')
}
const codes=Object.keys(versions).flatMap(v=>ids.map(id=>v+id))
keys(key,codes)
assert.ok(Object.values(key).every(s=>/^[a-z]$/.test(s)))
assert.equal(new Set(Object.values(key)).size,codes.length)
keys(features,ids)
for(const row of Object.values(features)) assert.ok(row.length===6 && row.every(text))

function vision(bits){
  keys(bits,ids)
  for(const id of ids)count('111100',bits[id])
  const raw=count('111100'.repeat(ids.length),ids.map(id=>bits[id]).join(''))
  return {...raw,...rates(raw)}
}

function gate(a,b){
  return b.dev.hits>=a.dev.hits+1 && b.dev.mean>=a.dev.mean &&
    b.fresh.hits>=3 && b.fresh.hits>=a.fresh.hits && b.fresh.mean>=a.fresh.mean &&
    b.vision.f1>=a.vision.f1
}

function read(rows){
  const table=new Map()
  for(const r of rows){
    assert.ok(Object.values(key).includes(r.alias) && !table.has(r.alias),'invalid or repeated alias')
    assert.ok([r.first,r.keep,r.diagram,r.reason].every(text),'missing reading or reason')
    assert.ok([0,1].includes(r.hit),'expected 0 or 1')
    assert.ok(Array.isArray(r.marks) && r.marks.length===5 &&
      r.marks.every(x=>Number.isInteger(x)&&x>=0&&x<=2),'invalid scale')
    assert.ok(Array.isArray(r.evidence) && r.evidence.length===5 && r.evidence.every(text),'missing evidence')
    table.set(r.alias,r)
  }
  assert.equal(table.size,codes.length)
  return table
}

function evaluate(observed,readers){
  assert.equal(readers.length,2)
  keys(observed,Object.values(versions))
  const books=readers.map(read)
  const out={splitRead:[],disagreements:[],agreement:{equal:0,items:0}}
  for(const [prefix,v] of Object.entries(versions)){
    const scenes={}
    for(const id of ids){
      const code=prefix+id
      const [a,b]=books.map(book=>book.get(key[code]))
      const totals=[sum(a.marks),sum(b.marks)]
      const diff=a.marks.map((x,i)=>Math.abs(x-b.marks[i]))
      out.agreement.equal+=diff.filter(x=>!x).length
      out.agreement.items+=diff.length
      if(a.hit!==b.hit)out.splitRead.push(code)
      if(Math.abs(totals[0]-totals[1])>=3 || diff.includes(2))out.disagreements.push(code)
      scenes[id]={hit:[a.hit,b.hit],totals,mean:mean(totals),axes:a.marks.map((x,i)=>mean([x,b.marks[i]]))}
    }
    function group(names){
      const s=names.map(id=>scenes[id])
      const hits=sum(s.flatMap(r=>r.hit)), n=s.length*2
      return {hits,n,rate:hits/n,mean:mean(s.map(r=>r.mean)),
        axes:Object.fromEntries([...('KTPRQ')].map((k,i)=>[k,mean(s.map(r=>r.axes[i]))]))}
    }
    out[v]={dev:group(dev),fresh:group(fresh),vision:vision(observed[v]),scenes}
  }
  out.upgrade=gate(out.old,out.new)
  return out
}
function audit(observed,check){
  keys(check,Object.values(key))
  const diff=[]
  let n=0
  for(const k of codes){
    const r=check[key[k]]
    assert.ok(text(r.why))
    const bits=observed[versions[k[0]]][k.slice(1)]
    count('111100',r.bits)
    count('111100',bits)
    for(let i=0;i<bits.length;i++){
      n++
      if(bits[i]!==r.bits[i])diff.push(k+'.'+(i+1))
    }
  }
  return {n,matches:n-diff.length,diff}
}

// Keep the masked annotator's verdict. Apply the separate AC2 ambiguity check on a copy.
function withUncertainty(readers,flags){
  const copy=structuredClone(readers)
  for (const {reader,alias,quote,reason} of flags){
    assert.ok([1,2].includes(reader) && text(quote) && text(reason))
    const row=copy[reader-1].find(r=>r.alias===alias)
    assert.ok(row && row.hit===1 && row.first.includes(quote),'invalid ambiguity record')
    row.hit=0
  }
  return copy
}
module.exports={evaluate,gate,key,vision,audit,withUncertainty}
if(require.main===module){
  const observed={}
  const targets=load('targets')
  keys(targets,ids)
  assert.ok(Object.values(targets).every(text))
  for(const v of Object.values(versions)){
    for(const [name,set] of [['replay',dev],['fresh',fresh]]){
      const batch=load(v+'/'+name)
      keys(batch,set)
      assert.ok(Object.values(batch).every(text))
    }
    observed[v]=load(v+'/observed')
  }
  const readers=[load('reader-1'),load('reader-2')]
  const raw=evaluate(observed,readers)
  const result=evaluate(observed,withUncertainty(readers,load('uncertain')))
  result.beforeAmbiguityReview={old:raw.old.dev.hits,new:raw.new.dev.hits,
    oldFresh:raw.old.fresh.hits,newFresh:raw.new.fresh.hits,upgrade:raw.upgrade}
  result.audit=audit(observed,load('check'))
  console.log(JSON.stringify(result,null,2))
}
