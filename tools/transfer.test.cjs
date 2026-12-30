const test=require('node:test')
const assert=require('node:assert/strict')
const {layout, visualTasks, frame, checkFiles}=require('./transfer.cjs')

test('both briefs inherit only their own planned counts',()=>{
  checkFiles()
  const tasks=visualTasks()
  assert.deepEqual(tasks.map(x=>x.id),['R12','R13'])
  assert.deepEqual(tasks.map(x=>x.counts),[[3,3,2,2],[3,2,2,2]])
  assert(tasks.every(x=>x.brief.length>0))
})
test('form each input once, with no titles, paths or premature answers',()=>{
  const scripts=visualTasks().map(({id})=>({id,prompts:['起点','等待','打开画外','静默']}))
  const result=frame(scripts)
  for(const x of result) for(const p of x.prompts){
    assert.equal(p.split('署名位置').length,2)
    assert.doesNotMatch(p,/发布叠印|\{page\}/)
  }
  for(const [i,mistake] of [[0,'不许有蛋糕'],[1,'没画猫'],[0,'@user'],[1,'https://xx'],[0,'色'.repeat(550)]]){
    const tmp=JSON.parse(JSON.stringify(scripts))
    tmp[i].prompts[1]+=mistake
    assert.throws(()=>frame(tmp))
  }
})
test('horizontal, inset and narrow internal gutters are counted in reading order',()=>{
  const data=Buffer.alloc(240*240*3,70)
  data.fill(238,240*3*90,240*3*95)
  for(let j=95;j<240;j++)data.fill(242,(240*j+103)*3,(240*j+106)*3)
  assert.deepEqual(layout(data,240,240),[[0,0,240,90],[0,95,103,240],[106,95,240,240]])
  assert.equal(layout(Buffer.alloc(190*200*3,255),190,200).length,1)
  assert.throws(()=>layout(data,320,240))
})
