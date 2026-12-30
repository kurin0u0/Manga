// Diagnostic for the straight white gutters in these 16 pilot pages.
// Empty fields, bleed, overlap, dark gutters and slanted frames require manual reading.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const {sha} = require('./turns-select.cjs')
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const requests = { T2:{base:[4,3,2,3],trial:[4,3,3,2]}, T4:{base:[3,4,3,2],trial:[3,4,3,2]} }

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

async function inspect(index) {
  const sharp=require('sharp')
  const records=read(path.join(__dirname,'../eval/evidence/artifacts.json'))
  const results=[]
  for(const row of records) for(const v of ['base','trial']) {
    const paths=index.find(x=>x.id===row.id)[v]
    for(const [i,f] of paths.entries()){
      const bytes=fs.readFileSync(f)
      assert.equal(sha(bytes),row[v][i])
      const {data,info}=await sharp(bytes).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
      results.push({id:[row.id,v,i+1].join(':'),expected:requests[row.id][v][i],boxes:layout(data,info.width,info.height)})
    }
  }
  return results
}
if (require.main===module) {
  const fail=()=>{console.error('请核对本地图片索引、图像字节和 sharp 依赖。');process.exitCode=1}
  try {inspect(read(process.argv[2])).then(x=>console.log(JSON.stringify(x,null,2))).catch(fail)} catch {fail()}
}
module.exports={layout,requests}
