// Usage: node tools/watermark.cjs clean-dir output-dir placements.json
// Coordinates denote the centre of the signature in percentages, before rotation.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')

async function stamp(name, pos, svg, source, target) {
  const { x, y, width, angle = 0, ink = 'light', opacity } = pos
  if (path.basename(name) !== name || !/\.png$/i.test(name) ||
      ![x, y, width, angle].every(Number.isFinite) ||
      (opacity !== undefined && !(Number.isFinite(opacity) && opacity > 0 && opacity <= 1)) ||
      !(width > 0 && width < 100) || !['light', 'dark'].includes(ink)) {
    throw Error('Invalid PNG or placement: ' + name)
  }
  const input = sharp(path.join(source, name))
  const { width: w, height: h, format, channels, depth, space } = await input.metadata()
  if (format !== 'png' || ![3, 4].includes(channels) || depth !== 'uchar' || space !== 'srgb') {
    throw Error('Expected 8-bit sRGB or RGBA PNG: ' + name)
  }
  if (ink === 'dark') {
    svg = svg.replace('stroke="#101631"', 'stroke="#fff9ec"')
             .replace('fill="#fff9ec"', 'fill="#101631"')
  }
  if (opacity !== undefined) {
    svg = svg.replace(/<g opacity="[\d.]+">/, `<g opacity="${opacity}">`)
  }
  // Only rasterize and rotate the wordmark. Never resample the source artwork.
  const size = Math.round(w * width / 100)
  const rotated = await sharp(Buffer.from(svg), { density: 144 })
    .resize(size * 4)
    .rotate(angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer({ resolveWithObject: true })
  const mark = await sharp(rotated.data).resize(Math.round(rotated.info.width / 4))
    .png().toBuffer({ resolveWithObject: true })
  const left = Math.round(w * x / 100 - mark.info.width / 2)
  const top = Math.round(h * y / 100 - mark.info.height / 2)
  if (left < 0 || top < 0 || left + mark.info.width > w || top + mark.info.height > h) {
    throw Error('Clipped watermark: ' + name)
  }
  const result = input.composite([{ input: mark.data, left, top }])
  // Drop only the fully opaque channel added by compositing an RGB image.
  if (channels === 3) result.removeAlpha()
  const bytes = await result.png({ adaptiveFiltering: true, compressionLevel: 8 }).toBuffer()
  await fs.writeFile(path.join(target, name), bytes, { flag: 'wx' })
  console.log(name, left, top, mark.info.width, mark.info.height)
}

async function main() {
  const [source, target, config] = process.argv.slice(2)
  if (!config || path.resolve(source) === path.resolve(target)) {
    throw Error('Use: node tools/watermark.cjs clean-dir separate-output-dir placements.json')
  }
  const svg = await fs.readFile(path.join(__dirname, '../templates/watermark.svg'), 'utf8')
  const plan = JSON.parse(await fs.readFile(config, 'utf8'))
  await fs.mkdir(target, { recursive: true })
  for (const [name, pos] of Object.entries(plan)) {
    await stamp(name, pos, svg, source, target)
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
