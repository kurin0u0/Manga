'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')

const canonical = s => s.normalize('NFKC').trim().toLowerCase()
const text = s => typeof s === 'string' && s.trim().length > 0
const fields = (x, names) => assert.deepEqual(Object.keys(x).sort(), names.split(' ').sort())

function scoreCalibration(items, key, predictions) {
  assert(Array.isArray(items) && items.length > 0, 'items must be a non-empty array')
  assert(Array.isArray(key) && key.length === items.length, 'key length must match items')
  assert(Array.isArray(predictions) && predictions.length === items.length, 'predictions length must match items')

  const seenItemIds = new Set()
  const keyMap = new Map()
  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    const k = key[i]
    fields(it, 'id axis goal draft')
    fields(k, 'id axis hasDefect difficulty rationale')
    assert(text(it.id) && text(it.goal) && text(it.draft), `invalid item text at ${i}`)
    assert(text(k.id) && text(k.difficulty) && text(k.rationale), `invalid key text at ${i}`)
    assert(it.id === k.id, `id mismatch at index ${i}`)
    assert(Number.isSafeInteger(it.axis) && it.axis >= 0 && it.axis <= 4, `invalid axis at ${i}`)
    assert(it.axis === k.axis, `axis mismatch at ${it.id}`)
    assert(typeof k.hasDefect === 'boolean', `hasDefect must be boolean at ${it.id}`)
    const cid = canonical(it.id)
    assert(!seenItemIds.has(cid), `duplicate item id: ${it.id}`)
    seenItemIds.add(cid)
    keyMap.set(cid, k)
  }

  const seenPredIds = new Set()
  const byAxis = Array.from({ length: 5 }, (_, axis) => ({ axis, tp: 0, fp: 0, tn: 0, fn: 0 }))
  let tp = 0, fp = 0, tn = 0, fn = 0

  for (let i = 0; i < predictions.length; i++) {
    const p = predictions[i]
    fields(p, 'id predictedDefect evidence')
    assert(text(p.id) && text(p.evidence), `invalid prediction at ${i}`)
    assert(typeof p.predictedDefect === 'boolean', `predictedDefect must be boolean at ${p.id}`)
    const cid = canonical(p.id)
    assert(keyMap.has(cid), `unknown prediction id: ${p.id}`)
    assert(!seenPredIds.has(cid), `duplicate prediction id: ${p.id}`)
    seenPredIds.add(cid)

    const truth = keyMap.get(cid)
    const bucket = byAxis[truth.axis]
    if (truth.hasDefect && p.predictedDefect) { tp++; bucket.tp++ }
    else if (!truth.hasDefect && p.predictedDefect) { fp++; bucket.fp++ }
    else if (!truth.hasDefect && !p.predictedDefect) { tn++; bucket.tn++ }
    else { fn++; bucket.fn++ }
  }

  const total = items.length
  const accuracy = (tp + tn) / total
  const precision = (tp + fp) > 0 ? tp / (tp + fp) : null
  const recall = (tp + fn) > 0 ? tp / (tp + fn) : null
  const f1 = (precision !== null && recall !== null && (precision + recall) > 0)
    ? (2 * precision * recall) / (precision + recall)
    : null
  const falsePositiveRate = (fp + tn) > 0 ? fp / (fp + tn) : null
  const pass = precision !== null && recall !== null && falsePositiveRate !== null
    && precision >= 0.85 && recall >= 0.85 && falsePositiveRate <= 0.15

  return { total, tp, fp, tn, fn, accuracy, precision, recall, f1, falsePositiveRate, byAxis, pass }
}

if (require.main === module) {
  const [itemsPath, keyPath, predsPath] = process.argv.slice(2)
  assert(itemsPath && keyPath && predsPath, 'Usage: node tools/benchmark-v3-cal.cjs <calibration.json> <calibration-key.json> <predictions.json>')
  const items = JSON.parse(fs.readFileSync(itemsPath, 'utf8'))
  const key = JSON.parse(fs.readFileSync(keyPath, 'utf8'))
  const preds = JSON.parse(fs.readFileSync(predsPath, 'utf8'))
  console.log(JSON.stringify(scoreCalibration(items, key, preds), null, 2))
}

module.exports = { scoreCalibration }
