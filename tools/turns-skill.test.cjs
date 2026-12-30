const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '../skills/fujimoto-color')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')

test('multi-page route has a standalone four-page example and detects a missing reference', t => {
  assert.match(read('SKILL.md'), /references\/sequence\.md/)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'turns-skill-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.cpSync(root, dir, { recursive: true })
  const run = (...args) => spawnSync(process.execPath, ['scripts/check.cjs', ...args], { cwd: dir, encoding: 'utf8' })
  for (let i = 1; i <= 4; i++) {
    const x = run('--print', 'ticket/' + i)
    assert.equal(x.status, 0, x.stderr)
    assert.match(x.stdout, /全彩/)
    assert.doesNotMatch(x.stdout, /同上|同前|上页|下一页|翻页|藤本|https?:|^#|@/m)
    if (i <= 2) assert.doesNotMatch(x.stdout, /纸船|小船|折船/)
  }
  fs.renameSync(path.join(dir, 'references/sequence.md'), path.join(dir, 'references/lost.md'))
  assert.match(run().stderr, /sequence\.md/)
})

test('separate sources, reading direction and original exercises stay distinct', () => {
  const notes = read('references/readings.md')
  for (const entry of ['sn=5713949', 'sn=5685374', 'sn=5687609', 'JC1029', 'JC1146', 'thebookravenblog', 'womenwriteaboutcomics']) {
    assert.ok(notes.includes(entry), entry)
  }
  assert.match(read('references/handoff.md'), /竖排/)
  const seq = read('references/sequence.md')
  for (const key of ['单页', '对页', '末格', '支点', '材料', '首读']) assert.ok(seq.includes(key), key)
  assert.doesNotMatch(seq + read('SKILL.md'), /救生员|仙人球|照相亭|黄黑小蜂/)
})
