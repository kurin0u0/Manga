// Local reader CLI. Print only the next page(s), keep first impressions append-only.
// The custodian supplies a private route.json in the reader's current directory.
const { readFileSync, writeFileSync, existsSync } = require('node:fs')
const { createHash } = require('node:crypto')
const path = require('node:path')
const assert = require('node:assert/strict')
const hash = s => createHash('sha256').update(s).digest('hex')
const steps = ['opening','turn','end']
const index = [[0,1],[2],[3]]

function walk(dir, note) {
  const route = JSON.parse(readFileSync(path.join(dir, 'route.json'), 'utf8'))
  const tasks = route.flatMap(({id, files}) => {
    assert(/^[A-Z][0-9]{2}$/.test(id) && Array.isArray(files) && files.length === 4)
    return steps.map((phase, i) => ({id, phase, files: index[i].map(k => files[k])}))
  })
  let previous = hash('first-read'), i = 0
  const rows = [], location = n => path.join(dir, 'note-' + String(n + 1).padStart(2, '0') + '.json')
  while (i < tasks.length && existsSync(location(i))) {
    const {id, phase} = tasks[i]
    const row = JSON.parse(readFileSync(location(i), 'utf8'))
    assert(row.id === id && row.phase === phase && row.previous === previous)
    assert.equal(hash(JSON.stringify([id, phase, previous, row.text])), row.digest)
    previous = row.digest
    rows.push(row)
    i++
  }
  if (note !== undefined) {
    assert(i < tasks.length && typeof note === 'string' && note.trim().length > 0)
    const {id, phase} = tasks[i], text = note.trim()
    const row = {id, phase, previous, text, digest: hash(JSON.stringify([id, phase, previous, text]))}
    writeFileSync(location(i), JSON.stringify(row) + '\n', { mode: 0o600, flag: 'wx' })
    rows.push(row)
    previous = row.digest
    i++
  }
  return { rows, current: tasks[i] || {complete:true, digest:previous} }
}
if (require.main === module) console.log(JSON.stringify(walk(process.cwd(), process.argv[2]).current))
module.exports = {walk}
