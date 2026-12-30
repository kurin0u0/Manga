// Offline only. Scores are observations made by readers, never inferred from prompts.
const assert = require('node:assert/strict')
const path = require('node:path')
const { count, rates } = require('./color-eval.cjs')
const dir = path.resolve(__dirname,'../eval/cinematic')
const features = require(path.join(dir,'features.json'))
const scales = ['K','T','P','R','Q']
const scenes = ['F','J','G','S','L','T']
const pages = ['F','J','G','S','L01','L08','L17','L18','T']
const versions = ['old','new']
const text = s => typeof s === 'string' && !!s.trim()
const avg = a => a.reduce((x,y)=>x+y,0)/a.length

function validateStory(p) {
  assert.ok(Array.isArray(p) && p.length === 18, '18 pages required')
  for (const row of p) {
    assert.ok(Array.isArray(row) && row.length >= 3 && row.length <= 5 && row.every(text), 'expected 3–5 shots per page')
  }
}

function vision(bits) {
  assert.deepEqual(Object.keys(bits).sort(), [...pages].sort())
  for (const id of pages) {
    assert.equal(features[id].length,8)
    count('11111100',bits[id])
  }
  const c = count('11111100'.repeat(pages.length), pages.map(k=>bits[k]).join(''))
  return {...c, ...rates(c)}
}

function rating(r) {
  assert.ok(versions.includes(r.v) && scenes.includes(r.scene) && text(r.first))
  assert.ok(Array.isArray(r.marks) && r.marks.length === scales.length &&
    r.marks.every(x=>Number.isInteger(x) && x>=0 && x<=2), 'expected five scores in [0,2]')
  assert.ok(Array.isArray(r.evidence) && r.evidence.length === scales.length && r.evidence.every(text), 'missing evidence')
  return r.marks.reduce((a,b)=>a+b,0)
}

function gate(a,b) {
  return b.mean >= a.mean+0.5 && b.hold >= a.hold && b.vision.recall >= a.vision.recall-0.05
}

function evaluate(images, readers) {
  assert.equal(readers.length,2)
  const tables = readers.map(rows=>{
    const t = new Map()
    for (const r of rows) {
      const key = r.v+'/'+r.scene
      assert.ok(!t.has(key), 'duplicate '+key)
      t.set(key, {marks:r.marks,total:rating(r)})
    }
    assert.equal(t.size,versions.length*scenes.length)
    return t
  })
  const out = { disagreements: [], agreement: { matches: 0, n: 0, absoluteDifference: 0 } }
  const dev = scenes.filter(k=>k!=='T')
  for (const v of versions) {
    const s = {}
    for (const id of scenes) {
      const pair = tables.map(t=>t.get(v+'/'+id))
      const totals = pair.map(r=>r.total)
      const axes = Object.fromEntries(scales.map((key,i)=>[key,avg(pair.map(r=>r.marks[i]))]))
      for (let i=0;i<scales.length;i++) {
        const difference = Math.abs(pair[0].marks[i]-pair[1].marks[i])
        out.agreement.n++
        out.agreement.absoluteDifference+=difference
        if (!difference) out.agreement.matches++
      }
      s[id] = { totals, mean:avg(totals), axes }
      if (Math.abs(totals[0]-totals[1])>=3 ||
          scales.some((_,i)=>Math.abs(pair[0].marks[i]-pair[1].marks[i])===2)) out.disagreements.push(v+'/'+id)
    }
    out[v] = { scenes:s, mean:avg(dev.map(k=>s[k].mean)), hold:s.T.mean,
      axes:Object.fromEntries(scales.map(key=>[key,avg(dev.map(k=>s[k].axes[key]))])),
      vision:vision(images[v]) }
  }
  out.change = Object.fromEntries(scenes.map(k=>[k,out.new.scenes[k].mean-out.old.scenes[k].mean]))
  out.upgrade = gate(out.old,out.new)
  return out
}

function decode(map) {
  const labels = new Map()
  for (const v of versions) for (const scene of scenes) {
    const alias = map[(v==='new'?'N':'O')+scene]
    assert.ok(text(alias) && /^[a-z]$/.test(alias) && !labels.has(alias), 'invalid alias')
    labels.set(alias,{v,scene})
  }
  assert.equal(Object.keys(map).length,labels.size)
  return labels
}

function comparePairs(pairs,map) {
  const labels = decode(map)
  const result = { old:0, new:0, tie:0, neither:0 }
  const seen = new Set()
  for (const item of pairs) {
    assert.ok(text(item.pair) && item.pair.length===2)
    const [a,b] = [...item.pair].map(x=>labels.get(x))
    assert.ok(a && b && a.scene===b.scene && a.v!==b.v && !seen.has(a.scene))
    seen.add(a.scene)
    assert.ok([item.left,item.right,item.cut].every(text))
    assert.ok(['A','B','C','无'].includes(item.cue))
    assert.ok([...item.pair,'相当','皆无'].includes(item.choice))
    const key = item.choice==='相当'?'tie':item.choice==='皆无'?'neither':labels.get(item.choice).v
    result[key]++
  }
  assert.equal(seen.size,scenes.length)
  return result
}

module.exports = { evaluate, comparePairs, decode, gate, validateStory, vision, rating, scales, scenes, pages }
if (require.main === module) {
  const read = s => require(path.join(dir,s+'.json'))
  const observations = {}
  for (const v of versions) {
    validateStory(read(v+'/story'))
    const prompts = read(v+'/prompts')
    assert.deepEqual(Object.keys(prompts).sort(), [...pages].sort())
    assert.ok(Object.values(prompts).every(text))
    observations[v] = read(v+'/observed')
  }
  const readers = [read('reader-1'),read('reader-2')]
  const map=read('aliases')
  const labels=decode(map)
  for (const rows of readers) for (const {alias,v,scene,keep,diagram} of rows) {
    assert.deepEqual(labels.get(alias),{v,scene},'mismatched reader alias')
    assert.ok(text(keep) && text(diagram), 'missing reader notes')
  }
  const out=evaluate(observations,readers)
  out.comparisons=comparePairs(read('pairs'),map)
  console.log(JSON.stringify(out,null,2))
}
