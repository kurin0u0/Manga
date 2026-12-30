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
