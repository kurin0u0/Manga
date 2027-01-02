// Offline export and checks for private, square static sticker sets.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')
const root = path.resolve(__dirname, '..')
const margin = 12
const side = 512
const clear = { r: 0, g: 0, b: 0, alpha: 0 }

function ids(pack) {
  if (!Array.isArray(pack) || !pack.length) throw Error('缺少贴纸清单')
  const names = pack.map(row => row?.id)
  if (names.some(n => typeof n !== 'string' || !/^[A-Z]\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n)) ||
      new Set(names.map(n => n.slice(0, 3))).size !== names.length) throw Error('贴纸编号格式不正确或重复')
  return names
}

async function outside(file) {
  const resolved = await fs.realpath(file)
  const rel = path.relative(root, resolved)
  if (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)) {
    throw Error('私人图像必须留在仓库外')
  }
  return resolved
}

async function decode(file, ext) {
  const resolved = await outside(file)
  if ((await fs.stat(resolved)).size > 512 * 1024) throw Error('体积超过 512 KiB ' + file)
  const bytes = await fs.readFile(resolved)
  const image = sharp(bytes)
  const m = await image.metadata()
  if (m.format !== ext || (m.pages || 1) !== 1) throw Error('需要静态 ' + ext + ' 格式 ' + file)
  if (m.width !== side || m.height !== side) throw Error('尺寸应为 512 × 512 ' + file)
  if (!m.hasAlpha) throw Error('缺少透明通道 ' + file)
  const rgba = await image.toColourspace('srgb').ensureAlpha().raw().toBuffer()
  let visible = false
  for (let p = 0; p < side * side; p++) {
    const a = rgba[4 * p + 3]
    if (!a) {
      // Encoders may discard hidden RGB. Compare only visible colour and all alpha bytes.
      rgba.fill(0, 4 * p, 4 * p + 3)
      continue
    }
    const x = p % side, y = Math.floor(p / side)
    if (x < margin || x >= side - margin || y < margin || y >= side - margin) {
      throw Error('边缘必须保留 12 像素透明区 ' + file)
    }
    if (a >= 128) visible = true
  }
  if (!visible) throw Error('空白或整体过淡 ' + file)
  return { rgba, bytes: bytes.length }
}

async function check(pack, dir) {
  const names = ids(pack)
  for (const ext of ['png', 'webp']) {
    const actual = await fs.readdir(await outside(path.join(dir, ext)))
    const expected = names.map(n => n + '.' + ext)
    if (actual.length !== names.length || actual.some(f => !expected.includes(f))) {
      throw Error(ext + ' 文件与清单不符')
    }
  }
  const result = []
  for (const id of names) {
    const read = ext => decode(path.join(dir, ext, id + '.' + ext), ext)
    const [png, webp] = await Promise.all([read('png'), read('webp')])
    if (!png.rgba.equals(webp.rgba)) throw Error('可见像素或透明度不一致 ' + id)
    result.push({ id, png: png.bytes, webp: webp.bytes })
  }
  return result
}

async function exportPack(pack, src, dst) {
  const names = ids(pack)
  const { dir, base } = path.parse(path.resolve(dst))
  const out = path.join(await outside(dir), base)
  const sources = await Promise.all(names.map(id => outside(path.join(src, id + '.png'))))
  for (const [i, file] of sources.entries()) {
    const image = sharp(file)
    const m = await image.metadata()
    if (m.format !== 'png' || !m.hasAlpha || (m.pages || 1) !== 1 ||
        (await image.stats()).channels.at(-1).min !== 0) {
      throw Error('需要透明静态 PNG 原图 ' + names[i])
    }
  }
  // Never write into an existing folder, even on a retry.
  await fs.mkdir(out, { mode: 0o700 })
  for (const ext of ['png', 'webp']) await fs.mkdir(path.join(out, ext))
  for (const [i, id] of names.entries()) {
    const inside = side - 2 * margin
    const png = await sharp(sources[i]).resize(inside, inside, { fit: 'contain', background: clear })
      .extend({ top: margin, bottom: margin, left: margin, right: margin, background: clear })
      .png({ adaptiveFiltering: true, compressionLevel: 9 }).toBuffer()
    const webp = await sharp(png).webp({ lossless: true, effort: 5 }).toBuffer()
    for (const [ext, bytes] of Object.entries({ png, webp })) {
      await fs.writeFile(path.join(out, ext, id + '.' + ext), bytes, { flag: 'wx' })
    }
  }
  return check(pack, out)
}

async function review(pack, dir, inline = false) {
  await check(pack, dir)
  const base = await outside(dir)
  const template = await fs.readFile(path.join(root, 'templates/sticker-review.html'), 'utf8')
  const items = []
  for (const { id, label, cue, look, emoji } of pack) {
    const item = { id, label, cue, look, emoji }
    if (inline) {
      for (const ext of ['png', 'webp']) {
        const file = await outside(path.join(base, ext, id + '.' + ext))
        const mediaType = 'image/' + ext
        item[ext] = `data:${mediaType};base64,${await fs.readFile(file, 'base64')}`
      }
    }
    items.push(item)
  }
  const data = JSON.stringify(items).replaceAll('<', '\\u003c')
  const file = path.join(base, inline ? 'standalone.html' : 'index.html')
  await fs.writeFile(file, template.replace('/* PACK */ []', () => data), { flag: 'wx', mode: 0o600 })
  return file
}

async function main([cmd, json, src, dst, ...rest]) {
  if (rest.length || !src || (cmd === 'export' ? !dst : dst || !['check', 'review', 'standalone'].includes(cmd))) {
    throw Error('用法：node tools/stickers.cjs export 清单 原图目录 新目录 或 check|review|standalone 清单 导出目录')
  }
  const pack = JSON.parse(await fs.readFile(json, 'utf8'))
  if (cmd === 'review' || cmd === 'standalone') return console.log(await review(pack, src, cmd === 'standalone'))
  console.table(cmd === 'check' ? await check(pack, src) : await exportPack(pack, src, dst))
}

if (require.main === module) main(process.argv.slice(2)).catch(err => {
  console.error(err.message)
  process.exitCode = 1
})
module.exports = { check, exportPack, review }
