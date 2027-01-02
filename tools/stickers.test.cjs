const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const sharp = require('sharp')
const { check, exportPack, review } = require('./stickers.cjs')

const pack = require('../references/liwen-stickers/pack.json')
const sample = pack.slice(0, 2)

test('Liwen has four fox reactions and two of each human outfit', () => {
  assert.deepEqual(pack.map(s => s.id.split('-')[0]), ['A01', 'A02', 'A03', 'A04', 'B01', 'B02', 'B03', 'B04'])
  assert.deepEqual(pack.map(s => s.look), ['赤狐', '赤狐', '赤狐', '赤狐', '清楚系', '清楚系', '量产系', '量产系'])
  assert.equal(new Set(pack.map(s => s.label)).size, 8)
  for (const s of pack) {
    assert.ok(s.label && s.cue && s.emoji.length && s.emoji.every(e => /\p{Extended_Pictographic}/u.test(e)))
  }
})

const revisionsByRound = [
  [2, ['A02-huh', 'A04-flat']],
  [3, ['A02-huh', 'A04-flat']],
  [4, ['A01-salute', 'A03-bawl']],
  [5, ['B01-tea', 'B02-please', 'B03-hug', 'B04-hmph']],
  [6, pack.map(item => item.id)],
  [7, ['A03-bawl', 'B03-hug']],
  [8, ['A01-salute', 'A02-huh', 'A04-flat', 'B01-tea', 'B02-please', 'B04-hmph']],
  [9, pack.map(item => item.id)]
]

for (const [version, ids] of revisionsByRound) {
  test(`round ${version} keeps its original reactions and uses its own filenames`, async () => {
    const dir = path.join(__dirname, `../references/liwen-stickers/round-${String(version).padStart(2, '0')}`)
    const revisions = require(path.join(dir, 'pack.json'))
    const originals = pack.filter(item => ids.includes(item.id))
    assert.equal(originals.length, ids.length)
    assert.deepEqual(revisions, originals.map(item => ({ ...item, id: item.id + '-v' + version })))
    for (const item of revisions) {
      const file = path.join(dir, 'prompts', item.id + '.txt')
      assert.ok((await fs.readFile(file, 'utf8')).includes(item.label))
    }
  })
}

test('rounds three and four supply exactly one revision for each of the four fox reactions', () => {
  const latest = [
    ...require('../references/liwen-stickers/round-03/pack.json'),
    ...require('../references/liwen-stickers/round-04/pack.json')
  ]
  const foxes = pack.filter(item => item.look === '赤狐')
  assert.deepEqual(latest.map(item => item.id.replace(/-v[34]$/, '')).sort(), foxes.map(item => item.id).sort())
})

test('rounds seven and eight together cover the full sixth round exactly once', () => {
  const sixth = require('../references/liwen-stickers/round-06/pack.json')
  const latest = [
    ...require('../references/liwen-stickers/round-07/pack.json'),
    ...require('../references/liwen-stickers/round-08/pack.json')
  ]
  const reactions = items => items
    .map(item => ({ ...item, id: item.id.replace(/-v[678]$/, '') }))
    .sort((a, b) => a.id.localeCompare(b.id))
  assert.deepEqual(reactions(latest), reactions(sixth))
})

// Only synthetic rectangles are used in the public tests.
async function fixture(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'liwen-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const src = path.join(dir, 'in')
  const out = path.join(dir, 'out')
  await fs.mkdir(src)
  for (const [i, item] of sample.entries()) {
    await sharp({ create: { width: 800, height: 400 + i * 400, channels: 4, background: i ? '#640' : '#f80' } })
      .extend({ top: 1, bottom: 1, left: 1, right: 1, background: '#0000' })
      .png().toFile(path.join(src, item.id + '.png'))
  }
  return { src, out }
}

test('lossless pairs preserve aspect ratio and source bytes, refuse overwrite', async t => {
  const { src, out } = await fixture(t)
  const name = sample[0].id + '.png'
  const before = await fs.readFile(path.join(src, name))
  await exportPack(sample, src, out)
  assert.deepEqual(await fs.readFile(path.join(src, name)), before)
  assert.equal((await check(sample, out)).length, 2)
  const alpha = await sharp(path.join(out, 'png', name)).extractChannel('alpha').raw().toBuffer()
  const at = (x, y) => alpha[512 * y + x]
  assert.equal(at(256, 120), 0)
  assert.equal(at(256, 140), 255)
  assert.equal(at(20, 256), 255)
  await assert.rejects(exportPack(sample, src, out), /EEXIST/)
})

test('reject duplicate IDs, path traversal, checkout destinations and symlinks to the checkout', async t => {
  const { src, out } = await fixture(t)
  await assert.rejects(exportPack([sample[0], sample[0]], src, out), /编号/)
  await assert.rejects(exportPack([{ id: '../oops' }], src, out), /编号/)
  await assert.rejects(exportPack(sample, src, path.join(__dirname, 'oops')), /仓库外/)
  await fs.symlink(__dirname, out, 'dir')
  await assert.rejects(exportPack(sample, src, path.join(out, 'oops')), /仓库外/)
  await assert.rejects(exportPack([sample[0], { id: 'A01-second' }], src, out), /编号/)
  await assert.rejects(exportPack([], src, out), /清单/)
})

test('a fully filled canvas must fail before creating an output directory', async t => {
  const { src, out } = await fixture(t)
  await sharp({ create: { width: 600, height: 600, channels: 4, background: '#fffe' } })
    .png().toFile(path.join(src, sample[1].id + '.png'))
  await assert.rejects(exportPack(sample, src, out), /透明静态/)
  await assert.rejects(fs.stat(out), { code: 'ENOENT' })
})

test('offline previews escape text, keep IDs and only embed the two verified formats on request', async t => {
  const { src, out } = await fixture(t)
  const items = sample.map(s => ({ ...s, cue: 'a </script> & $&', png: 'ignored' }))
  await exportPack(items, src, out)
  const page = await fs.readFile(await review(items, out), 'utf8')
  assert.doesNotMatch(page, /ignored|a <\/script>|;base64,/)
  assert.ok(page.includes(items[0].id))
  await assert.rejects(review(items, out), /EEXIST/)
  const single = await fs.readFile(await review(items, out, true), 'utf8')
  const data = JSON.parse(single.match(/^const items = (.+)$/m)[1])
  assert.equal(data[0].cue, items[0].cue)
  for (const s of data) for (const ext of ['png', 'webp']) {
    assert.deepEqual(Buffer.from(s[ext].split(',')[1], 'base64'), await fs.readFile(path.join(out, ext, s.id + '.' + ext)))
  }
})

test('reject swapped, mislabeled, clipped, empty, oversize and incomplete exports', async t => {
  const { src, out } = await fixture(t)
  await exportPack(sample, src, out)
  const file = (i, ext) => path.join(out, ext, sample[i].id + '.' + ext)
  const dst = file(0, 'webp')
  const bad = async (bytes, expected) => {
    await fs.writeFile(dst, bytes)
    await assert.rejects(check(sample, out), expected)
  }
  await bad(await fs.readFile(file(1, 'webp')), /像素/)
  await bad(await fs.readFile(file(0, 'png')), /格式/)
  const square = (size, background) => sharp({ create: { width: size, height: size, channels: 4, background } })
    .webp({ lossless: true }).toBuffer()
  await bad(await square(511, '#fffe'), /尺寸/)
  await bad(await square(512, '#fffe'), /边缘/)
  await bad(await square(512, '#0000'), /空白/)
  await bad(Buffer.alloc(512 * 1024 + 1), /体积/)
  await fs.unlink(dst)
  await assert.rejects(check(sample, out), /清单/)
})
