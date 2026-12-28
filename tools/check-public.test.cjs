// Test on a disposable local repository. No Drive access or real artwork required.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const sharp = require('sharp')

test('public commits accept only reviewed derivatives and locally signed artwork', async t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'manga-test-'))
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  const repo = path.join(tmp, 'repo')
  const src = path.join(tmp, 'clean')
  const dir = 'works/2026-01-01-test'
  const name = '00-cover.png'
  const art = dir + '/artwork/' + name
  const cover = dir + '/previews/cover.webp'
  const config = dir + '/placements.json'
  const file = rel => path.join(repo, rel)
  const write = (rel, data) => {
    fs.mkdirSync(path.dirname(file(rel)), { recursive: true })
    fs.writeFileSync(file(rel), data)
  }
  const env = { ...process.env, NODE_PATH: path.resolve(__dirname, 'node_modules') +
    path.delimiter + (process.env.NODE_PATH || '') }
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key]
  function run(command, args, error) {
    const result = spawnSync(command, args, { cwd: repo, env, encoding: 'utf8' })
    if (error) {
      assert.notEqual(result.status, 0)
      assert.match(result.stderr, error)
    } else assert.equal(result.status, 0, result.stderr)
  }
  const git = (...args) => run('git', args)
  const check = error => run(process.execPath, ['tools/check-public.cjs'], error)
  for (const rel of ['.gitignore', '.githooks/pre-commit', 'templates/watermark.svg',
    'tools/watermark.cjs', 'tools/check-public.cjs']) {
    fs.mkdirSync(path.dirname(file(rel)), { recursive: true })
    fs.copyFileSync(path.join(__dirname, '..', rel), file(rel))
  }
  git('init', '-q')
  git('config', 'core.hooksPath', '.githooks')
  git('config', 'user.name', 'Local test')
  git('config', 'user.email', 'test@example.invalid')
  git('config', 'commit.gpgsign', 'false')
  git('check-ignore', '-q', 'originals/photo.png')
  git('check-ignore', '-q', 'references/group/portrait.PNG')
  const original = await sharp({create: {width: 512, height: 400, channels: 3, background: '#345'}}).png().toBuffer()
  fs.mkdirSync(src)
  fs.writeFileSync(path.join(src, name), original)
  write(config, JSON.stringify({[name]: { x: 50, y: 50, width: 20 }}))
  write(art, original)
  git('add', '.')
  run('git', ['commit', '-qm', 'must fail'], /成图与本地叠印结果不符/)
  run(process.execPath, ['tools/watermark.cjs', dir + '/artwork', '../out', config], /必须放在仓库外/)
  fs.writeFileSync(path.join(tmp, 'invisible.json'), JSON.stringify({
    [name]: { x: 50, y: 50, width: 20, opacity: 0.00001 }
  }))
  run(process.execPath, ['tools/watermark.cjs', src, '../out', '../invisible.json'], /水印完全透明/)
  run(process.execPath, ['tools/watermark.cjs', src, '../signed', config])
  const signed = fs.readFileSync(path.join(tmp, 'signed', name))
  assert.notDeepEqual(signed, original)
  assert.deepEqual(fs.readFileSync(path.join(src, name)), original)
  write(art, signed)
  check(/成图与本地叠印结果不符/) // The index still contains the original.
  git('add', art)
  write(cover, original)
  git('add', cover)
  check(/生成预览/)
  write(cover, await sharp(signed).resize({width: 390}).webp({quality: 88}).toBuffer())
  git('add', cover)
  git('commit', '-qm', 'signed cover and preview')
  write(art, original)
  git('add', art)
  check(/成图与本地叠印结果不符/)
  git('restore', '--staged', art)
  write('extra.txt', original)
  git('add', 'extra.txt')
  check(/二进制/)
  write('extra.txt', 'https://' + 'drive.google.com/drive/folders/example')
  git('add', 'extra.txt')
  check(/私人链接/)
  git('restore', '--staged', 'extra.txt')
  const derivative = dir + '/previews/detail.png'
  write(derivative, signed)
  git('add', derivative)
  check(/署名/)
  run(process.execPath, ['tools/check-public.cjs', '--reviewed-derivative', art], /仅可登记/)
  run(process.execPath, ['tools/check-public.cjs', '--reviewed-derivative', derivative])
  check()
  write(derivative, original)
  git('add', derivative)
  check(/署名/)
})
