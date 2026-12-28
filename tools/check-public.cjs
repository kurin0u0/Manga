// Check staged bytes before a public commit. Keep approval records local to this clone.
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const { isUtf8 } = require('node:buffer')
const root = path.resolve(__dirname, '..')
const artwork = /^(?:works|references)\/[^/]+\/artwork\/[^/]+\.png$/
const derivative = /^works\/[^/]+\/(?:previews\/[^/]+\.(?:png|jpg|webp)|[^/]+\.pdf)$/
const privatePath = /(^|\/)(?:originals?|clean|raw|drafts?|private|原图|原稿|底稿|\.env(?:\..*)?)(\/|$)/i

function git(...args) {
  return execFileSync('git', args, { cwd: root, maxBuffer: 128 * 1024 * 1024 })
}

function recordPath(name, bytes) {
  const dir = git('rev-parse', '--git-path', 'manga-published').toString().trim()
  const hash = createHash('sha256').update(name).update('\0').update(bytes).digest('hex')
  return path.resolve(root, dir, hash)
}

function remember(name, bytes) {
  if (!fs.existsSync(path.join(root, '.git'))) return
  const file = recordPath(name, bytes)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, '')
}

function checkText(name, bytes) {
  if (bytes.includes(0) || !isUtf8(bytes)) {
    throw Error('未确认的二进制文件 ' + name)
  }
  const text = bytes.toString()
  if (/https?:\/\/(?:drive\.google\.com|docs\.google\.com|photos\.google\.com|photos\.app\.goo\.gl)\b|data:image\/[^,]+;base64,|^version https:\/\/git-lfs\.github\.com\/spec/im.test(text)) {
    throw Error('请检查私人链接、内嵌图片或大文件指针 ' + name)
  }
}

async function checkStaged() {
  const paths = git('diff', '--cached', '--no-renames', '--diff-filter=ACMT', '--name-only', '-z')
    .toString().split('\0').filter(Boolean)
  for (const name of paths) {
    if (privatePath.test(name)) throw Error('私人文件不能提交 ' + name)
    const bytes = git('cat-file', 'blob', ':' + name)
    if (artwork.test(name)) {
      if (!fs.existsSync(recordPath(path.basename(name), bytes))) {
        throw Error('成图与本地叠印结果不符，请用 tools/watermark.cjs 从私有底稿导出 ' + name)
      }
    } else if (/^works\/[^/]+\/previews\/cover\.webp$/.test(name)) {
      const dir = path.posix.dirname(path.posix.dirname(name))
      const covers = git('ls-files', '-z', '--', dir + '/artwork/00-*.png').toString().split('\0').filter(Boolean)
      if (covers.length !== 1) throw Error('需要一张已署名的封面 ' + dir)
      const preview = await require('sharp')(git('cat-file', 'blob', ':' + covers[0]))
        .resize({ width: 390, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer()
      if (!bytes.equals(preview)) throw Error('请用 tools/gallery.cjs 从已署名封面生成预览 ' + name)
    } else if (derivative.test(name)) {
      if (!fs.existsSync(recordPath(name, bytes))) throw Error('请先检查合订本或拼图内的全部署名，见 tools/README.md ' + name)
    } else {
      checkText(name, bytes)
    }
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length === 0) return checkStaged()
  // Only manual derivatives need review. Never grant an exception for original artwork.
  const [flag, name] = args
  if (args.length !== 2 || flag !== '--reviewed-derivative' || !derivative.test(name) ||
      path.normalize(name) !== name || name.endsWith('/previews/cover.webp')) {
    throw Error('仅可登记已逐页核对的合订本或拼图，见 tools/README.md')
  }
  remember(name, fs.readFileSync(path.join(root, name)))
}

if (require.main === module) main().catch(err => { console.error(err.message); process.exitCode = 1 })
module.exports = { remember }
