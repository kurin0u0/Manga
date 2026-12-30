const test = require('node:test')
const assert = require('node:assert/strict')
const { micro, validatePrompts, fixture, parts } = require('./evidence.cjs')
const { walk } = require('./evidence-read.cjs')
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const path = require('node:path')
test('cold read records the opening before handing out the reveal, rejects rewrites', t => {
  const dir = mkdtempSync(path.join(tmpdir(),'cold-read-'))
  t.after(() => rmSync(dir,{ recursive:true, force:true }))
  writeFileSync(path.join(dir,'route.json'), JSON.stringify([{id:'K10', files:['p1','p2','p3','p4']}]))
  assert.deepEqual(walk(dir).current.files,['p1','p2'])
  assert.throws(() => walk(dir,' '))
  assert.deepEqual(walk(dir,'初读').current.files,['p3'])
  assert.deepEqual(walk(dir,'揭示').current.files,['p4'])
  assert.equal(walk(dir,'结尾').current.complete, true)
  assert.throws(() => walk(dir,'不重写'))
  writeFileSync(path.join(dir,'note-01.json'), '{}')
  assert.throws(() => walk(dir))
})
const labels = [
  {id:'M1',family:'T1',fault:true,why:'a'}, {id:'M2',family:'T1',fault:false,why:'b'},
  {id:'M3',family:'T2',fault:true,why:'a'}, {id:'M4',family:'T2',fault:false,why:'b'}
]
const pred = bits => labels.map((q,i)=>({id:q.id,fault:bits[i]==='1',reason:'格内有判据'}))
test('one error class, strict pairs and reversed reads have their own denominators', () => {
  const x = micro(labels, [pred('1001'), pred('1010').reverse()])
  assert.deepEqual([x.tp,x.fp,x.tn,x.fn,x.families,x.correctPairs,x.agreement], [3,1,3,1,4,3,2])
  assert.equal(x.precision, .75)
  assert.equal(x.recall, .75)
  assert.equal(x.accuracy, .75)
  assert.equal(x.f1, .75)
  const nil = micro(labels, [pred('0000')])
  assert.equal(nil.precision, null)
  assert.equal(nil.f1, 0)
  assert.equal(nil.recall, 0)
  assert.equal(nil.correctPairs, 0)
  assert.throws(() => micro(labels, [pred('1010'),pred('1010')]))
  assert.throws(() => micro(labels, [pred('1010').slice(1)]))
  assert.throws(() => micro([...labels.slice(0,3),labels[0]], [pred('1010')]))
  const wrong = pred('1010')
  wrong[0].fault = 'true'
  assert.throws(() => micro(labels,[wrong]))
})
test('precommitted inputs include all 28 variants and both image tasks', () => {
  assert.equal(fixture().length, 28)
  assert.deepEqual(parts().map(x => x.id), ['T2','T4'])
})
test('art validation rejects hints before the turn and non-image instructions', () => {
  const make = () => ['T2','T4'].map(id => ({id,prompts:['全景铺面','手中力道','揭示用途','回到远处']}))
  assert.doesNotThrow(() => validatePrompts(make()))
  for (const [i, hint] of [[0,'不出现小狗'],[1,'第四位躲在一旁'],[1,'@账号'],[0,'https://example.com']]) {
    const a = make()
    a[i].prompts[1] += hint
    assert.throws(() => validatePrompts(a))
  }
})
