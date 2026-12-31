'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {shortcuts}=require('./director-calibration.cjs')

test('事后辨错诊断只读稿件并按整轴留出，平手判无缺陷，缺标签或重复题拒收',()=>{
  const cases=Array.from({length:4},(_,i)=>({id:'x'+i,axis:Math.floor(i/2),draft:i%2?'空屋':'墙上留白光'}))
  const key=cases.map(({id,axis},i)=>({id,axis,hasDefect:i%2===0}))
  const out=shortcuts(cases,key)
  for(const group of [out.length,out.pairs]){
    assert.deepEqual(group.map(x=>x.guess),[true,false,true,false])
    assert(group.every(x=>x.train===2))
  }
  const tie=shortcuts(cases.map(c=>({...c,draft:'空屋'})),key)
  for(const group of [tie.length,tie.pairs])assert(group.every(x=>!x.guess))
  const flipped=key.map(x=>({...x,hasDefect:x.axis?x.hasDefect:!x.hasDefect}))
  const next=shortcuts(cases,flipped)
  for(const k of ['length','pairs']){
    assert.deepEqual(next[k].slice(0,2),out[k].slice(0,2))
    assert.notDeepEqual(next[k].slice(2),out[k].slice(2))
  }
  assert.throws(()=>shortcuts(cases,key.slice(1)))
  assert.throws(()=>shortcuts(cases.concat(cases[0]),key.concat(key[0])))
})
