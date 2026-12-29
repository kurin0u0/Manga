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
  for (const id of ['ride/1', 'ride/2', 'ride/3', 'variations/1', 'variations/2']) {
    const { status, stdout } = run('--print', id)
    assert.equal(status, 0)
    assert.match(stdout, /全彩/)
    assert.doesNotMatch(stdout, /排字稿|读者视线|读者视角|@kurin0u0|\[|^#|挺稳的/m)
  }
  assert.doesNotMatch(run('--print', 'ride/1').stdout, /脚垫|鞋|踏板|脚尖/)
  assert.match(run('--print', 'ride/2').stdout, /副驾没有踏板/)
  assert.match(run('--print', 'ride/3').stdout, /无分格/)
  assert.equal(run('--print', '../AGENTS.md').status, 1)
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
