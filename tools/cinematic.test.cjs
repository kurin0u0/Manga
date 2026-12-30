const test = require('node:test')
const assert = require('node:assert/strict')
const { evaluate, gate, validateStory, vision, rating, scenes, pages } = require('./cinematic.cjs')

const point = n => ({ marks: [n,n,n,n,n], evidence: ['视点一','切点二','表演三','重读四','疏密五'] })
function fixture() {
  const images = {}
  const readers = [[],[]]
  for (const v of ['old','new']) {
    images[v] = Object.fromEntries(pages.map(p => [p,'11111100']))
    for (const scene of scenes) for (const reader of readers) {
      reader.push({ v, scene, ...point(v === 'old' ? 1 : 2), first: '先看到一个人' })
    }
  }
  return { images, readers }
}

test('18 storyboard pages, with 3–5 specific shots each', () => {
  const ok = Array.from({length:18}, () => ['站到门前','抬手','放下了手'])
  validateStory(ok)
  for (const bad of [ok.slice(1), [...ok,ok[0]], [[],...ok.slice(1)], [['开门','  ','转身'],...ok.slice(1)]]) {
    assert.throws(() => validateStory(bad))
  }
})
test('three chapters count as one story and four pictures', () => {
  const {images, readers} = fixture()
  for (const reader of readers) reader.find(r=>r.scene==='L' && r.v==='old').marks.fill(0)
  images.old.F = '01111110'
  const out = evaluate(images, readers)
  assert.equal(out.old.mean,4)
  assert.equal(out.old.axes.K,0.8)
  assert.equal(out.old.hold,5)
  assert.equal(out.old.vision.tp,53)
  assert.equal(out.old.vision.fp,1)
  assert.equal(out.old.vision.tn,17)
  assert.equal(out.old.vision.fn,1)
  assert.equal(out.old.vision.accuracy,70/72)
  assert.equal(out.old.vision.precision,53/54)
  assert.equal(out.upgrade,true)
  assert.equal(vision(Object.fromEntries(pages.map(p=>[p,'00000000']))).precision,null)
})
test('blind disagreements are retained, bad records rejected', () => {
  const {images,readers} = fixture()
  readers[0][0].marks.fill(0)
  assert.equal(evaluate(images,readers).disagreements.length,1)
  for (const invalid of [{marks:[1,2,3,1,1]}, {marks:[]}, {evidence:['']}, {first:''}]) {
    assert.throws(()=>rating({...readers[0][0], ...invalid}))
  }
  assert.throws(()=>evaluate(images,[readers[0]]))
  assert.throws(()=>evaluate(images,[readers[0],[...readers[1],readers[1][0]]]))
  assert.throws(()=>evaluate(images,[readers[0],readers[1].slice(1)]))
  for (const invalid of [undefined, '1011','1111110?']) assert.throws(()=>vision({...images.old,F:invalid}))
})
test('holdout, film and recall thresholds all matter', () => {
  const a = { mean: 6, hold:6, vision:{recall:0.9} }
  const b = { mean: 6.5, hold:6, vision:{recall:0.85} }
  assert.equal(gate(a,b), true)
  for (const miss of [{mean:6.49},{hold:5.99},{vision:{recall:0.84}}]) assert.equal(gate(a,{...b,...miss}),false)
})

test('a complete static picture cannot stand in for a successful cut', () => {
  const { images,readers } = fixture()
  for (const reader of readers) {
    reader.find(r=>r.v==='old' && r.scene==='G').marks = [1,0,1,0,1]
    reader.find(r=>r.v==='new' && r.scene==='G').marks = [1,2,1,2,1]
  }
  images.new.G = '10111100'
  const out = evaluate(images,readers)
  assert.equal(out.old.vision.recall,1)
  assert.ok(out.new.vision.recall < out.old.vision.recall)
  assert.equal(out.change.G,4)
})

test('blind decoding, exact agreement, and secondary comparisons stay separate',()=>{
  const { images, readers }=fixture()
  const result=evaluate(images,readers)
  assert.deepEqual(result.agreement,{matches:60,n:60,absoluteDifference:0})
  readers[0][0].marks[2]=0
  assert.deepEqual(evaluate(images,readers).agreement,{matches:59,n:60,absoluteDifference:1})
  const { comparePairs } = require('./cinematic.cjs')
  const rows = require('../eval/cinematic/aliases.json')
  const form = ['rq','kh','ym','tu','wx','iv'].map(pair=>({
    pair, choice:pair[0], cue:'B',left:'左格',right:'右格',cut:'删格'
  }))
  assert.deepEqual(comparePairs(form,rows),{old:3,new:3,tie:0,neither:0})
  for (const invalid of [{pair:'mu'},{choice:'b'},{left:''},{cut:''},{cue:'D'}]) {
    assert.throws(()=>comparePairs([{...form[0],...invalid},...form.slice(1)],rows))
  }
  assert.throws(()=>comparePairs([...form.slice(1),form[1]],rows))
})

test('the complete recorded run replays, without extracting scores from the prompts', () => {
  const {execFileSync}=require('node:child_process')
  const data = JSON.parse(execFileSync(process.execPath,[require.resolve('./cinematic.cjs')]))
  assert.deepEqual([data.old.mean,data.new.mean,data.old.hold,data.new.hold],[8.7,8.6,10,9])
  assert.deepEqual(data.agreement,{matches:49,n:60,absoluteDifference:11})
  assert.deepEqual(data.comparisons,{old:4,new:1,tie:1,neither:0})
  for(const v of ['old','new']) {
    const {tp,fp,tn,fn}=data[v].vision
    assert.deepEqual([tp,fp,tn,fn],[54,0,18,0])
  }
  assert.equal(data.upgrade,false)
})
