// Rebuild both GitHub galleries from each work's dated directory and opening paragraphs.
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

const root = path.resolve(__dirname, '..')
const works = path.join(root, 'works')
const check = process.argv.includes('--check')

function update(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file).equals(Buffer.from(content))) return
  const relative = path.relative(root, file)
  if (check) throw Error('请运行 node tools/gallery.cjs 更新 ' + relative)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
  console.log(relative)
}

async function entry(name) {
  const dir = path.join(works, name)
  const date = name.slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}-[\p{L}\d]+(-[\p{L}\d]+)*$/u.test(name) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw Error('请检查作品日期和短名 ' + name)
  }

  const [heading, intro, note] = fs.readFileSync(path.join(dir, 'README.md'), 'utf8')
    .trim().split(/\r?\n\s*\r?\n/).slice(0, 3)
    .map(s => s.replace(/\r?\n/g, ' ').replaceAll('|', '\\|'))
  if (!heading.startsWith('# ') || !intro || !note) throw Error('作品简介不完整 ' + name)
  const title = heading.slice(2)
  const images = fs.readdirSync(path.join(dir, 'artwork')).filter(s => /\.png$/i.test(s))
  const covers = images.filter(s => s.startsWith('00-'))
  if (covers.length !== 1) throw Error('需要一张 00- 开头的封面 ' + name)
  const thumbnail = await sharp(path.join(dir, 'artwork', covers[0]))
    .resize({ width: 390, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer()
  update(path.join(dir, 'previews', 'cover.webp'), thumbnail)

  const links = [['提示词', 'PROMPTS.md'], ['形象出处', 'SOURCES.md'], ['配文', 'POST.txt']]
  const pdf = fs.readdirSync(dir).find(s => s.endsWith('.pdf'))
  if (pdf) links.unshift(['PDF', pdf])
  return prefix => {
    const base = prefix + name + '/'
    const materials = links.filter(([, file]) => fs.existsSync(path.join(dir, file)))
      .map(([label, file]) => '[' + label + '](' + base + encodeURIComponent(file) + ')').join(' · ')
    const cover = '[<img src="' + base + 'previews/cover.webp" width="170" alt="' + title + '封面">](' + base + ')'
    const text = ['**[' + title + '](' + base + ')**　' + date + ' · ' + images.length + ' 张',
      intro, note, materials].filter(Boolean).join('<br><br>')
    return '| ' + cover + ' | ' + text + ' |'
  }
}

async function main() {
  const names = fs.readdirSync(works, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.')).map(d => d.name)
  // ISO dates sort lexically. Break same-day ties by slug, independent of Git commit time.
  names.sort((a, b) => b.slice(0, 10).localeCompare(a.slice(0, 10)) || a.localeCompare(b))
  const rows = []
  for (const name of names) rows.push(await entry(name))
  const block = /<!-- gallery:start -->[\s\S]*?<!-- gallery:end -->/
  for (const [dir, prefix] of [[root, 'works/'], [works, '']]) {
    const file = path.join(dir, 'README.md')
    const before = fs.readFileSync(file, 'utf8')
    if (!block.test(before)) throw Error('缺少年表标记 ' + file)
    const table = ['<!-- gallery:start -->', '', '| 封面 | 作品与分镜手记 |', '| :---: | :--- |',
      ...rows.map(row => row(prefix)), '', '<!-- gallery:end -->'].join('\n')
    update(file, before.replace(block, () => table))
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
