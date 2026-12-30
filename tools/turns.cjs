// Text-only, offline. Artwork is read only by the optional sampling command.
const fs = require('node:fs')
const path = require('node:path')
const data = file => JSON.parse(fs.readFileSync(path.resolve(__dirname, '../eval/turns', file + '.json'), 'utf8'))
const contract = data('contract')
const names = contract.order
const limits = contract.rules
const ids = names.flatMap(n => [1, 2, 3, 4].map(i => n + i))
const seams = names.flatMap(n => [1, 2, 3].map(i => n + i + (i + 1)))
const ratio = (a, b) => b === 0 ? null : a / b
const total = rows => rows.reduce((sum, x) => sum + x, 0)
const mean = rows => ratio(total(rows), rows.length)
const angle = (a, b) => 180 - Math.abs(Math.abs(a - b) % 360 - 180)

function check(ok, label) {
  if (!ok) throw Error('核对 ' + label)
}
const text = s => typeof s === 'string' && !!s.trim()
function list(x, n, label) {
  check(Array.isArray(x) && (n == null || x.length === n), label)
  return x
}
function unique(x, label) {
  check(x.every(text) && new Set(x).size === x.length, label)
  return x
}
function index(items, keys, field = 'id') {
  const rows = list(items, keys?.length, field)
  const keysFound = unique(rows.map(x => x[field]), field)
  if (keys) check(keys.every(x => keysFound.includes(x)), field + ' 范围')
  return new Map(rows.map(x => [x[field], x]))
}
function promptFor(version, key) {
  check(['v1', 'v2'].includes(version) && ids.includes(key), '版本与页号')
  const pages = index(data(version + '-pages').pages, ids)
  const seen = new Set()
  for (const p of pages.values()) {
    check(text(p.prompt) && p.prompt.includes('全彩') && !p.prompt.includes('发布叠印'), p.id)
    const refs = unique(list(p.refs, null, p.id), p.id)
    for (const ref of refs) {
      check(ref[0] === p.id[0] && seen.has(ref), '引用顺序 ' + ref)
    }
    seen.add(p.id)
  }
  return pages.get(key).prompt
}

// OKLab, sRGB D65. Do not round before comparing with thresholds.
function hue(rgb) {
  check(list(rgb, 3, 'RGB').every(x => Number.isInteger(x) && x >= 0 && x <= 255), 'RGB')
  const [r, g, b] = rgb.map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b)
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b)
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
  const a = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s
  const y = .0259040371 * l + .7827717662 * m - .8086757660 * s
  return { h: (Math.atan2(y, a) * 180 / Math.PI + 360) % 360, c: Math.hypot(a, y), L: .2104542553 * l + .793617785 * m - .0040720468 * s }
}
function median(values) {
  check(values.length % 2 === 1, '奇数样点')
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
}
function swatch(bytes) {
  check(bytes.length === limits.patch ** 2 * 3, '取样尺寸')
  return [0, 1, 2].map(k => median([...bytes].filter((_, i) => i % 3 === k)))
}
function measure(pages) {
  const pigments = new Map()
  const border = Math.floor(limits.patch / 2)
  for (const [id, page] of pages) {
    pigments.set(id, list(page.samples, 2, id).map(p => {
      if (p === null) return null
      check(text(p.region) && list(p.at, 2, id).every((x, i) => Number.isInteger(x) && x >= border &&
        x < [1024, 1536][i] - border), id + ' 样点')
      return hue(p.rgb)
    }))
  }
  return seams.flatMap(k => [0, 1].map(i => {
    const u = pigments.get(k[0] + k[1])[i], v = pigments.get(k[0] + k[2])[i]
    const id = k + '-' + (i + 1)
    if (!u || !v) return { id, degrees: null, flag: 'missing' }
    if (Math.min(u.c, v.c) < limits.minChroma) return { id, degrees: null, flag: 'lowChroma' }
    const degrees = angle(u.h, v.h)
    return { id, degrees: +degrees.toFixed(3), dL: +(v.L - u.L).toFixed(3), flag: degrees > limits.maxHue ? 'hue' : null }
  }))
}
function judgeColor(pages, review, readers) {
  const colors = measure(pages)
  const alarms = colors.filter(c => c.flag)
  const manual = index(review)
  for (const [id, r] of manual) check(alarms.some(c => c.id === id) && typeof r.ok === 'boolean' && text(r.why), '色彩复核 ' + id)
  const unresolved = alarms.filter(c => c.flag === 'missing' || !manual.get(c.id)?.ok).map(c => c.id)
  const distraction = names.flatMap(n => readers[0].stories[n].distract.filter(k => readers[1].stories[n].distract.includes(k)))
  return { colors, unresolved, distraction }
}
function judgeFacts(pages) {
  let tp = 0, fp = 0, fn = 0, tn = 0
  const critical = []
  for (const [id, p] of pages) {
    check(text(p.evidence) && typeof p.bits === 'string' && /^[01]{4}$/.test(p.bits), id)
    check(list(p.critical, null, id).every(text), id)
    for (const message of p.critical) critical.push(id + ' ' + message)
    if (+id[1] < 3 && p.bits[3] === '1') critical.push(id + ' 提前揭示')
    if ((id === 'A4' && p.bits[2] === '0') || (id === 'B4' && (p.bits[1] === '0' || p.bits[3] === '1'))) critical.push(id + ' 缺少结局')
    for (let i = 0; i < 4; i++) {
      if (i < 3) p.bits[i] === '1' ? tp++ : fn++
      else p.bits[i] === '1' ? fp++ : tn++
    }
  }
  const facts = { tp, fp, fn, tn, accuracy: ratio(tp + tn, tp + fp + fn + tn), precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn), f1: ratio(2 * tp, 2 * tp + fp + fn) }
  return { facts, critical }
}
function judgeStory(n, readers, bridges) {
  const story = readers.map(r => r.stories[n])
  for (const s of story) {
    check([s.before, s.turn, s.ending, s.why, s.keep, s.drop].every(text), n + ' 试读记录')
    check(typeof s.credit === 'string' && /^[01]{3}$/.test(s.credit), n + ' 预期、揭示与尾声')
    check(typeof s.film === 'string' && /^[012]{5}$/.test(s.film), n + ' 分镜分数')
    check(list(s.cuts, 5, n).every(text) && list(s.color, 4, n).every(text), n + ' 分镜与光色证据')
    for (const d of unique(list(s.distract, null, n), n)) check(d[0] === n && /^[AB][1-4]-.+/.test(d), '抢色')
  }
  const axes = 'KTPRQ'.split('').map((_, i) => mean(story.map(x => +x.film[i])))
  const credit = i => total(story.map(x => +x.credit[i]))
  const hits = seams.filter(k => k[0] === n).map(k => {
    const b = bridges.get(k)
    check(text(b.evidence) && typeof b.bits === 'string' && /^[01]{2}$/.test(b.bits), k)
    return total([...b.bits].map(Number))
  })
  return { premise: credit(0), reveal: credit(1), end: credit(2), joint: story.filter(x => x.credit.startsWith('11')).length,
    axes, film: total(axes), bridges: total(hits) }
}
function score(v) {
  check(['v1', 'v2'].includes(v.version), '版本')
  const pages = index(v.pages, ids)
  const bridges = index(v.bridges, seams)
  const readers = list(v.readers, 2, '读者人数')
  index(readers)
  index(readers, ['AB', 'BA'], 'order')
  for (const r of readers) check(Object.keys(r.stories).sort().join('') === 'AB', '故事编号')
  for (const items of [v.issues, v.fixes]) {
    for (const item of index(items, null, 'code').values()) check(text(item.note), '问题和修复')
  }
  const byStory = Object.fromEntries(names.map(n => [n, judgeStory(n, readers, bridges)]))
  const values = Object.values(byStory)
  const all = k => total(values.map(s => s[k]))
  const facts = judgeFacts(pages)
  const color = judgeColor(pages, v.colorReview, readers)
  const checks = {
    film: values.every(s => s.film >= limits.minFilm),
    turn: all('joint') >= limits.minJoint && values.every(s => s.joint >= limits.minJointEach),
    action: all('bridges') >= limits.minBridges && values.every(s => s.bridges >= limits.minBridgesEach),
    color: !color.unresolved.length && !color.distraction.length,
    critical: !facts.critical.length,
    defined: !Object.values(facts.facts).includes(null)
  }
  return { version: v.version, byStory, premise: all('premise'), reveal: all('reveal'), joint: all('joint'),
    end: all('end'), film: mean(values.map(s => s.film)), bridges: all('bridges'), ...facts, ...color,
    checks, pass: Object.values(checks).every(Boolean) }
}
function compare(a, b) {
  check(a.version === 'v1' && b.version === 'v2', '比较次序')
  const v1 = score(a), v2 = score(b)
  unique([...a.readers, ...b.readers].map(x => x.id), '复用读者')
  const first = index(a.issues, null, 'code')
  const still = index(b.issues, null, 'code')
  for (const f of b.fixes) check(first.has(f.code), '没有登记过的问题 ' + f.code)
  const fixed = b.fixes.map(f => f.code).filter(k => !still.has(k))
  const checks = { eligible: v2.pass, fixed: fixed.length > 0, f1: v2.facts.f1 >= v1.facts.f1,
    film: v2.film >= v1.film, action: v2.bridges >= v1.bridges, turn: v2.joint >= v1.joint }
  return { v1, v2, fixed, checks, promote: Object.values(checks).every(Boolean) }
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2)
    if (args.length === 0) console.log(JSON.stringify(compare(data('v1'), data('v2')), null, 2))
    else if (args.length === 1 && ['v1', 'v2'].includes(args[0])) console.log(JSON.stringify(score(data(args[0])), null, 2))
    else if (args.length === 3 && args[0] === '--print') console.log(promptFor(args[1], args[2]))
    else throw Error('用法 node tools/turns.cjs [v1|v2] 或 --print v1 A2')
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
module.exports = { score, compare, swatch, hue, angle, median, ratio, contract, promptFor, measure }
