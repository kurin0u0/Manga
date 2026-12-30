const test = require('node:test')
const assert = require('node:assert/strict')
const { compare, score, angle, hue, swatch, promptFor, ratio, median, contract } = require('./turns.cjs')

function example(version = 'v1') {
  const pages = [], bridges = []
  const judgement = () => ({
    before: '在做什么', turn: '刚刚发生什么', ending: '最后看懂什么', credit: '111', why: '理由',
    film: '22222', cuts: ['机位', '时间', '表演', '重读', '余波'], keep: '首格', drop: '次格',
    color: ['眼神', '手', '背景', '眼神'], distract: []
  })
  for (const name of ['A', 'B']) {
    for (let i = 1; i <= 4; i++) {
      pages.push({ id: name + i, bits: '1110', evidence: '证据', critical: [],
        samples: [[200, 52, 34], [45, 172, 175]].map(rgb => ({ at: [12, 15], rgb, region: '常光' })) })
      if (i < 4) bridges.push({ id: name + i + (i + 1), bits: '11', evidence: '相邻证据' })
    }
  }
  const readers = ['AB', 'BA'].map(order => ({ id: version + order, order, stories: { A: judgement(), B: judgement() } }))
  return { version, pages, bridges, readers, colorReview: [], issues: [], fixes: [] }
}

function pair() {
  const v1 = example(), v2 = example('v2')
  v1.pages[0].bits = '0110'
  v1.issues.push({ code: 'A1-setting', note: '没有交代大环境' })
  v2.fixes.push({ code: 'A1-setting', note: '恢复第一格的空间' })
  return [v1, v2]
}

test('eight real pages and six seams are separate populations', () => {
  const v = example()
  const x = score(v)
  assert.deepEqual([x.facts.tp, x.facts.fp, x.facts.fn, x.facts.tn], [24, 0, 0, 8])
  assert.equal(x.facts.f1, 1)
  assert.equal(x.colors.length, 12)
  assert.equal(x.joint, 4)
  assert.equal(x.film, 10)
  v.pages.forEach(p => { p.bits = '1111' })
  v.bridges[1].bits = '01'
  const y = score(v)
  assert.equal(y.facts.fp, 8)
  assert.equal(y.facts.accuracy, 0.75)
  assert.equal(y.facts.precision, 0.75)
  assert.equal(y.facts.recall, 1)
  assert.equal(y.bridges, 11)
  assert.ok(y.critical.length > 0)
  assert.equal(ratio(0, 0), null)
  v.pages.forEach(p => { p.bits = '0000' })
  assert.equal(score(v).facts.precision, null)
  assert.equal(score(v).facts.f1, 0)
})

test('a skipped, duplicated or incomplete observation cannot count as a success', () => {
  for (const change of [
    v => v.pages.pop(), v => { v.pages[1].id = 'A1' }, v => v.bridges.shift(),
    v => { v.bridges[4].bits = '0?' }, v => { v.readers[0].stories.A.before = ' ' },
    v => { v.readers[0].stories.A.film = '22322' }, v => v.readers[1].stories.B.cuts.pop(),
    v => { v.readers[0].stories.B.color = [] }, v => { v.readers[1].order = 'AB' },
    v => { v.readers[1].id = v.readers[0].id }, v => { v.pages[0].samples[0].rgb[2] = 256 },
    v => { v.pages[0].samples[0].at[0] = 3 }, v => { v.pages[1].bits = '111' }
  ]) {
    const v = example()
    change(v)
    assert.throws(() => score(v))
  }
  const [a, b] = pair()
  b.readers[1].id = a.readers[0].id
  assert.throws(() => compare(a, b))
})

test('correct reveal without the intended setup or only at the ending cannot earn a joint hit', () => {
  const v = example()
  v.readers[0].stories.A.credit = '011'
  v.readers[1].stories.A.credit = '101'
  const x = score(v)
  assert.equal(x.premise, 3)
  assert.equal(x.reveal, 3)
  assert.equal(x.joint, 2)
  assert.equal(x.end, 4)
  assert.equal(x.byStory.A.joint, 0)
  assert.equal(x.pass, false)
})

test('small patches, hue wraparound, grey and missing material are treated separately', () => {
  assert.equal(angle(359, 1), 2)
  assert.equal(angle(3, 182), 179)
  assert.equal(median([31, 1, 2, 3, 99]), 3)
  assert.ok(Math.abs(hue([255, 0, 0]).h - 29.23) < .05)
  const patch = Buffer.from(new Array(81).fill([12, 45, 210]).flat())
  patch.fill(255, 0, 9)
  assert.deepEqual(swatch(patch), [12, 45, 210])
  assert.throws(() => swatch(patch.subarray(0, 21)))
  for (const [rgb, why] of [[[120, 120, 120], 'lowChroma'], [[10, 230, 30], 'hue'], [null, 'missing']]) {
    const v = example()
    if (rgb) v.pages[0].samples[0].rgb = rgb
    else v.pages[0].samples[0] = null
    const x = score(v)
    assert.equal(x.colors[0].flag, why)
    if (why !== 'hue') assert.equal(x.colors[0].degrees, null)
    assert.equal(x.pass, false)
    v.colorReview.push({ id: x.colors[0].id, ok: true, why: '局部不同光色' })
    assert.equal(score(v).pass, why !== 'missing')
  }
  const v = example()
  v.readers[0].stories.B.distract.push('B4-窗')
  assert.equal(score(v).pass, true)
  v.readers[1].stories.B.distract.push('B4-窗')
  assert.equal(score(v).pass, false)
})

test('a higher F1 cannot excuse identity, film, turn, action or color regressions', () => {
  assert.equal(compare(...pair()).promote, true)
  for (const change of [
    v => v.pages[0].critical.push('换人'), v => { v.readers[1].stories.A.film = '22221' },
    v => { v.readers[1].stories.B.credit = '101' }, v => { v.bridges[4].bits = '01' },
    v => { v.pages[1].samples[0] = null }, v => v.fixes.pop(),
    v => { v.issues.push({ code: 'A1-setting', note: '仍然没交代大环境' }) }
  ]) {
    const [a, b] = pair()
    change(b)
    assert.equal(compare(a, b).promote, false)
  }
  const [a, b] = pair()
  b.fixes[0].code = 'invented'
  assert.throws(() => compare(a, b))
  assert.equal(contract.stories.A.bridges.length, 3)
})

test('extract the exact generation input without spoilers or local paths', () => {
  for (const id of ['A1', 'A2', 'B1', 'B2']) {
    const p = promptFor('v1', id)
    assert.match(p, /全彩/)
    assert.doesNotMatch(p, /昆虫|蜂|仙人|盆栽|\\workspace|发布叠印|https?:/)
    assert.equal(p.split('署名位置').length, 2)
  }
  assert.throws(() => promptFor('../v1', 'A1'))
  assert.throws(() => promptFor('v1', 'A5'))
})
