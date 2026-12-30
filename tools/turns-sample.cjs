// Read original PNGs locally. Print only the 9x9 medians for predetermined swatches.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { contract, swatch, measure } = require('./turns.cjs')
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'))
async function sample(records, files) {
  const sharp = require('sharp')
  const n = contract.rules.patch
  const offset = Math.floor(n / 2)
  const result = {}
  const pages = new Map(records.pages.map(p => [p.id, p]))
  const ids = contract.order.flatMap(k => [1, 2, 3, 4].map(i => k + i))
  assert.deepEqual([...pages.keys()].sort(), ids)
  assert.deepEqual(Object.keys(files).sort(), ids)
  assert.equal(new Set(Object.values(files).map(f => fs.realpathSync(f))).size, ids.length)
  assert.equal(records.pages.length, ids.length)
  for (const id of ids) {
    const p = pages.get(id)
    const input = sharp(files[id])
    const { width, height, format, pages: frames } = await input.metadata()
    assert.deepEqual([width, height, format, frames || 1], [1024, 1536, 'png', 1], id)
    result[id] = []
    for (const area of p.samples) {
      if (area === null) {
        result[id].push(null)
        continue
      }
      const [x, y] = area.at
      const bytes = await input.clone().extract({ left: x - offset, top: y - offset, width: n, height: n })
        .removeAlpha().toColourspace('srgb').raw().toBuffer()
      const rgb = swatch(bytes)
      if (area.rgb != null) assert.deepEqual(area.rgb, rgb, id + ' 复查样点不一致')
      area.rgb = rgb
      result[id].push(rgb)
    }
  }
  return { result, colors: measure(pages) }
}
if (require.main === module) {
  const [records, files] = process.argv.slice(2)
  if (!records || !files) {
    console.error('用法 node tools/turns-sample.cjs eval/turns/v1.json 私下路径表.json')
    process.exitCode = 1
  } else {
    sample(read(records), read(files)).then(x => console.log(JSON.stringify(x, null, 2))).catch(e => {
      console.error(e.message)
      process.exitCode = 1
    })
  }
}
module.exports = { sample }
