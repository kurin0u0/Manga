// Descriptive only. One manually chosen 9x9 patch of the same material per page.
// File locations are passed in an external index and are never echoed or committed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { sha } = require('./turns-select.cjs')
const root = path.resolve(__dirname, '../eval/transfer')
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const points = {
  R12: { base:[[229,213],[81,92],[166,448],[82,167]], trial:[[373,198],[228,50],[210,445],[112,197]] },
  R13: { base:[[800,1440],[336,558],[658,740],[478,577]], trial:[[671,1147],[382,890],[450,485],[741,641]] }
}
const middle = a => [...a].sort((a,b) => a-b)[Math.floor(a.length / 2)]
function patch(data, w, x, y) {
  assert(Number.isInteger(w) && w >= 9 && data.length % (3*w) === 0)
  assert(x >= 4 && x < w-4 && y >= 4 && y < data.length/(3*w)-4)
  const channels = [[],[],[]]
  for (let j=y-4; j<=y+4; j++) for (let i=x-4; i<=x+4; i++) {
    channels.forEach((c,k) => c.push(data[3*(w*j+i)+k]))
  }
  return channels.map(middle)
}

// sRGB -> linear RGB -> OKLab (Björn Ottosson, 2021 matrices).
function lab(rgb) {
  const [r,g,b] = rgb.map(v=>v/255).map(v => v<=0.04045?v/12.92:((v+.055)/1.055)**2.4)
  const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b)
  const m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b)
  const s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
  return [.2104542553*l+.793617785*m-.0040720468*s,
    1.9779984951*l-2.428592205*m+.4505937099*s,
    .0259040371*l+.7827717662*m-.808675766*s]
}
function steps(samples) {
  const labs = samples.map(x => lab(x.rgb))
  return labs.slice(1).map((x,i) => +(100*Math.hypot(...x.map((c,k)=>c-labs[i][k]))).toFixed(2))
}
// Count large adjacent luma changes within panels, excluding their borders.
// This locates busy textures for review, and does not rate style or film quality.
function density(data, w, box) {
  const [a,b,c,d] = box
  assert(Number.isInteger(w) && w>0 && data.length%(w*3)===0)
  assert(box.length===4 && box.every(Number.isInteger))
  assert(a>=0 && b>=0 && c<=w && d<=data.length/(w*3) && c-a>18 && d-b>18)
  const y = i => 54*data[i] + 183*data[i+1] + 19*data[i+2]
  let changes=0, pairs=0
  for (let row=b+8; row<d-9; row++) for (let col=a+8; col<c-9; col++){
    const i=3*(row*w+col), p=y(i)
    changes+=Number(Math.abs(p-y(i+3))>=20*256)
    changes+=Number(Math.abs(p-y(i+3*w))>=20*256)
    pairs+=2
  }
  return {changes,pairs}
}

async function sample(files) {
  const sharp = require('sharp')
  const records = load(path.join(root,'artifacts.json'))
  const boxes = load(path.join(root,'geometry.json'))
  const rows = []
  for (const { id, ...digests } of records) {
    const group = files.find(g=>g.id===id)
    for (const v of ['base','trial']) {
      const samples=[]
      for (const [i,at] of points[id][v].entries()) {
        const bytes = fs.readFileSync(group[v][i])
        assert.equal(sha(bytes), digests[v][i])
        const {data, info} = await sharp(bytes).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
        assert.deepEqual([info.width, info.height, info.channels],[1024,1536,3])
        const panel=boxes.find(q=>q.id===id && q.v===v && q.page===i+1)
        samples.push({at, rgb:patch(data,info.width,...at), panels:panel.boxes.map(b=>density(data,info.width,b))})
      }
      rows.push({id, v, samples, steps:steps(samples)})
    }
  }
  return rows
}
if (require.main === module) {
  const fail = () => { console.error('请核对库外索引、图像字节和 sharp 依赖。'); process.exitCode=1 }
  try { sample(load(process.argv[2])).then(rows=>console.log(JSON.stringify(rows,null,2))).catch(fail) } catch { fail() }
}
module.exports = { patch, lab, steps, points, density }
