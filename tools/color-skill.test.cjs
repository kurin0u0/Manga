const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')
const skill = path.join(root, 'skills/fujimoto-color')

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manga-skill-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const copy = path.join(dir, 'fujimoto-color')
  fs.cpSync(skill, copy, { recursive: true })
  const run = (...args) => spawnSync(process.execPath, [path.join(copy, 'scripts/check.cjs'), ...args],
    { cwd: dir, encoding: 'utf8' })
  return { copy, run }
}

test('repository entry and portable copy both work', t => {
  assert.equal(fs.realpathSync(path.join(root, '.agents/skills/fujimoto-color')), skill)
  const { run } = fixture(t)
  assert.equal(run().status, 0)
  for (const id of ['ride/1', 'ride/2', 'ride/3', 'variations/1', 'variations/2', 'line/1']) {
    const { status, stdout } = run('--print', id)
    assert.equal(status, 0)
    assert.match(stdout, /全彩/)
    assert.doesNotMatch(stdout, /排字稿|读者视线|读者视角|@kurin0u0|\[|^#|挺稳的/m)
  }
  assert.doesNotMatch(run('--print', 'ride/1').stdout, /脚垫|鞋|踏板|脚尖/)
  assert.match(run('--print', 'ride/2').stdout, /副驾没有踏板/)
  assert.match(run('--print', 'ride/3').stdout, /无分格/)
  const line = run('--print', 'line/1').stdout
  assert.match(line, /四道横格/)
  assert.match(line, /泵筒底部连到右边车轮气嘴/)
  assert.match(line, /横过白粉笔线一次/)
  assert.doesNotMatch(line, /各修各的|归谁|散伙|藤本|VIZ|取自哪里/)
  assert.equal(run('--print', '../AGENTS.md').status, 1)
})

test('reading notes identify source language and separate the illustrator credit', () => {
  const notes = fs.readFileSync(path.join(skill, 'references/readings.md'), 'utf8')
  const index = fs.readFileSync(path.join(skill, 'references/catalog.md'), 'utf8')
  const entry = fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8')
  // Text regression only. A person must verify the edition inside each cited image.
  assert.match(entry, /只用中文或英文版漫画/)
  for (const section of notes.split(/^## /m).slice(1).filter(x => x.startsWith('《'))) {
    assert.match(section, /内页证据 · (?:中文|英文)/)
    assert.match(section, /https:\/\//)
  }
  for (const locator of ['goodbye_eri_02.jpg', 'plot_6.jpg', 'spread-viral.webp',
    'spread-ending.webp', 'ending-train.webp']) assert.ok(notes.includes(locator), locator)
  for (const body of [index, notes]) {
    assert.match(body, /藤本树[^。\n]{1,12}Oto Tōda[^。\n]{0,5}作画/)
    assert.doesNotMatch(body, /shonenjumpplus\.com|bgm\.tv\/subject|AabCoding|title-jp\.webp/)
  }
})

test('missing references and leaked publishing instructions fail closed', t => {
  const { run, copy } = fixture(t)
  const color = path.join(copy, 'references/color.md')
  fs.renameSync(color, color + '.moved')
  assert.match(run().stderr, /color\.md/)
  fs.renameSync(color + '.moved', color)
  const ride = path.join(copy, 'examples/ride.md')
  const original = fs.readFileSync(ride, 'utf8')
  for (const mistake of ['同上一页', '发布叠印', '黑白漫画']) {
    fs.writeFileSync(ride, original.replace('一张竖版 2:3 全彩', mistake))
    const result = run('--print', 'ride/1')
    assert.equal(result.status, 1)
    assert.match(result.stderr, /ride\/1/)
    assert.equal(result.stdout, '')
  }
})

test('entry routes shape and continuity checks without importing the evaluation scenes', () => {
  const entry = fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8')
  const handoff = fs.readFileSync(path.join(skill, 'references/handoff.md'), 'utf8')
  assert.match(entry, /外轮廓/)
  assert.match(entry, /够得着/)
  assert.match(handoff, /剪影/)
  assert.match(handoff, /镜像/)
  assert.doesNotMatch(entry + handoff, /洗衣店|连指手套|砖红外套|黄色长柄伞/)
})

test('revision preserves useful silence and physical evidence without including benchmark answers', t => {
  const { copy,run }=fixture(t)
  const entry=fs.readFileSync(path.join(copy,'SKILL.md'),'utf8')
  assert.ok(entry.includes('(./references/attention.md)'))
  const file=path.join(copy,'references/attention.md')
  const guide=fs.readFileSync(file,'utf8')
  for (const phrase of ['等一拍','接触点','视线','删掉','保留','画外']) assert.ok(guide.includes(phrase),phrase)
  assert.doesNotMatch(guide+entry,/后筐|刹把|门铃|灯塔|人偶服|拳套|老夫妇|电梯|清洁工/)
  fs.renameSync(file,file+'.absent')
  assert.match(run().stderr,/attention\.md/)
})
