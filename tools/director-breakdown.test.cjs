'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {split,briefSeries,which,signCheck,diagnose}=require('./director-breakdown.cjs')

test('补充观察 · 胜负按两张票合到每篇再计算，平票和分歧可区分',()=>{
  assert.deepEqual(split([{binary:'10110'},{binary:'11100'}]),{vector:'21210',sum:6})
  assert.equal(which('trial','R'),-1)
  assert.equal(which('base','R'),1)
  assert.equal(which('base','='),0)
  assert.deepEqual(briefSeries([2,-1,0,1]),{win:2,loss:1,tie:1,net:2,leaveOne:[0,3]})
  assert.deepEqual(signCheck([2,0,2,2]),{nonzero:3,atLeast:2,possible:8})
  assert.deepEqual(signCheck([2,-2]),{nonzero:2,atLeast:4,possible:4})
  assert.deepEqual(signCheck([0,0]),{nonzero:0,atLeast:1,possible:1})
})

test('探索性复读只计同票篇，两人同选才判胜，平局不算形成共同偏好',()=>{
  const data=[
    {id:'a',diff:0,net:[2,2,-2]}, {id:'b',diff:0,net:[1,-1,0]},
    {id:'c',diff:0,net:[2,-2,-2]}, {id:'d',diff:1,net:[-2,-2,-2]},
    {id:'e',diff:0,net:[-2,-2,-2]}
  ]
  assert.deepEqual(diagnose(data),{tied:4,distinguished:3,all:3,tradeoffs:2,
    axes:[[2,1,1],[1,2,1],[0,3,1]],opposed:[['c'],['a']]})
})
