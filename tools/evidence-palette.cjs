// Descriptive only. One manually chosen 9x9 patch of the same material per page.
// File locations are passed in an external index and are never echoed or committed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { sha } = require('./turns-select.cjs')
const root = path.resolve(__dirname, '../eval/evidence')
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const points = {
  T2: { base:[[827,1341],[552,197],[559,1446],[804,544]], trial:[[319,944],[570,812],[800,1230],[284,544]] },
  T4: { base:[[681,334],[360,1003],[317,855],[527,1111]], trial:[[337,217],[358,1471],[302,680],[317,1398]] }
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
async function sample(files) {
  const sharp = require('sharp')
  const records = load(path.join(root,'artifacts.json'))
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
        samples.push({at, rgb:patch(data,info.width,...at)})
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
module.exports = { patch, lab, steps, points }
