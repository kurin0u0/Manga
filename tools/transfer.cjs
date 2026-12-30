const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {sha}=require('./turns-select.cjs')
const dir=path.resolve(__dirname,'../eval/transfer')
const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
const load=f=>JSON.parse(read(f+'.json'))

function checkFiles() {
  const lock=read('rubric.md').split('\n')
  for(const name of ['draw.txt','frame.txt','judge.txt','commissions.json','cold.txt','order.json']){
    assert(lock.includes(sha(read(name))+'  '+name))
  }
}
function visualTasks() {
  const work=load('commissions'), plan=load('layout-plan')
  assert.deepEqual(plan.map(x=>x.id),work.map(x=>x.id))
  return work.map((q,i)=>({...q,counts:plan[i].counts}))
}
function frame(scripts){
  checkFiles()
  assert.deepEqual(scripts.map(x=>x.id),visualTasks().map(x=>x.id))
  return scripts.map(x=>{
    assert.deepEqual(Object.keys(x).sort(),['id','prompts'])
    assert(Array.isArray(x.prompts) && x.prompts.length===4)
    const hide=x.id==='R12'?/蛋糕|橡皮艇|生日|红艇/:/猫|宠物门|小动物/
    const prompts=x.prompts.map((p,i)=>{
      assert(typeof p==='string' && p.trim() && Array.from(p).length<=540)
      assert(!/https?:|@|发布叠印|署名|藤本|data:image|\/workspace\//.test(p))
      if(i<2) assert(!hide.test(p), x.id+' 首读前出现目标词')
      return read('frame.txt').trim().replace('{page}',()=>p)
    })
    return {id:x.id,prompts}
  })
}

// The same straight-gutter detector as #31. Inspect panel boundaries by eye too.
function layout(data, width, height) {
  assert.equal(data.length, width * height * 3)
  const white = new Uint8Array(width * height)
  for (let i=0; i<white.length; i++) {
    const j=i*3
    white[i]=Math.min(data[j],data[j+1],data[j+2])>=200
  }
  function gutter(a,b,c,d,across) {
    let start=null
    for(let j=a+32; j<b-32; j++) {
      let n=0
      for(let i=c+12; i<d-12; i++) n+=white[across ? j*width+i : i*width+j]
      if(n/(d-c-24)>.92) {
        if(start===null) start=j
      } else if(start!==null) {
        if(j-start<=20) return [start,j]
        start=null
      }
    }
    return null
  }
  function split(x,y,r,b) {
    const h=gutter(y,b,x,r,true)
    if(h) return [...split(x,y,r,h[0]),...split(x,h[1],r,b)]
    const v=gutter(x,r,y,b,false)
    if(v) return [...split(x,y,v[0],b),...split(v[1],y,r,b)]
    return [[x,y,r,b]]
  }
  return split(0,0,width,height)
}


async function inspect(files) {
  const sharp=require('sharp')
  assert.deepEqual(files.map(x=>x.id),visualTasks().map(x=>x.id))
  const artifacts=[], layouts=[], geometry=[]
  for(const story of files) {
    const hashes={id:story.id}, sizes={id:story.id}
    for(const v of ['base','trial']) {
      assert(Array.isArray(story[v]) && story[v].length===4)
      hashes[v]=[]
      sizes[v]=[]
      for(const [i,f] of story[v].entries()){
        const bytes=fs.readFileSync(f), sha256=sha(bytes)
        const img=sharp(bytes)
        const metadata=await img.metadata()
        assert.equal(metadata.format,'png')
        const {data,info}=await img.removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
        assert.deepEqual([info.width,info.height,info.channels],[1024,1536,3])
        const boxes=layout(data,info.width,info.height)
        geometry.push({id:story.id,v,page:i+1,boxes})
        hashes[v].push(sha256)
        sizes[v].push({sha256,count:boxes.length})
      }
    }
    artifacts.push(hashes)
    layouts.push(sizes)
  }
  return {artifacts,layouts,geometry}
}
if(require.main===module) {
  const [cmd,v,id,n]=process.argv.slice(2)
  if(cmd==='scan'){
    const fail=()=>{ console.error('请核查库外索引、PNG 或 sharp 环境。');process.exitCode=1 }
    try {inspect(JSON.parse(fs.readFileSync(v,'utf8'))).then(x=>console.log(JSON.stringify(x,null,2))).catch(fail)}
    catch{fail()}
  }else if(cmd==='prompt' && ['base','trial'].includes(v) && ['R12','R13'].includes(id) && /^[1-4]$/.test(n)){
    console.log(frame(load(v+'-prompts')).find(x=>x.id===id).prompts[+n-1])
  }else if(cmd==='briefs') console.log(JSON.stringify(visualTasks(),null,2))
  else throw Error('用法 node tools/transfer.cjs briefs 或 prompt base|trial R12|R13 页码 或 scan 索引')
}
module.exports={layout,visualTasks,frame,checkFiles,inspect}
