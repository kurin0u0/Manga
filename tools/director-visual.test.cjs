'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const {analyse,delta,links}=require('./director-visual.cjs')

test('附录 · 色彩和明度只作定位，拒收混合尺寸的像素流',()=>{
  const raw=Buffer.from([10,10,10, 10,10,10, 10,10,10, 255,0,0])
  assert.throws(()=>analyse(raw,2,3))
  const x=analyse(raw,2,2)
  assert.equal(x.colorFraction,0.25)
  assert.equal(x.edgeFraction,0.5)
  assert.equal(delta(x.hist,x.hist),0)
  const grey=analyse(Buffer.alloc(12,10),2,2)
  assert.equal(grey.edgeFraction,0)
  assert.equal(delta(grey.hist,x.hist),0.25)
  assert.equal(delta(x.hist,grey.hist),0.25)
  assert.equal(delta(grey.hist,analyse(Buffer.alloc(12,255),2,2).hist),1)
})

test('A6 每篇的参照按图片指纹计算，第一页不继承别篇',()=>{
  const seq=Array.from({length:4},(_,i)=>({sha256:'p'+(i+1)}))
  assert.deepEqual(seq.map((_,i)=>links(seq.slice(0,i))),[[],['p1'],['p2','p1'],['p3','p1']])
})
