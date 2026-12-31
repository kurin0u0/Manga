'use strict'
// Each invocation shows only the next set of pages. A chain detects changed notes,
// it cannot prevent a reader with filesystem access from looking ahead.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { sha } = require('./turns-select.cjs')
const phases = ['opening', 'pivot', 'end']
const roles = x => /^[A-Z]\d{2}$/.test(x)
const sum = x => sha(JSON.stringify(x))

function steps(n, turn) {
  assert(turn === null ? n === 6 : [4,5,6].includes(n) && [3,4].includes(turn) && turn < n)
  const seq = Array.from({length:n}, (_,i) => i)
  const cut = turn === null ? 2 : turn - 1
  return [seq.slice(0,cut), seq.slice(cut,n-1), seq.slice(n-1)]
}
function noteFor(alias, phase, previous, hashes, text) {
  assert(roles(alias) && typeof text === 'string' && text.trim().length > 0)
  text = text.trim()
  return {alias,phase,previous,text,digest:sum([alias,phase,previous,hashes,text])}
}
function checkNotes(notes, alias, hashes, turn) {
  assert(Array.isArray(notes) && notes.length === phases.length)
  let previous = sum([alias,'start'])
  steps(hashes.length,turn).forEach((indices,i)=>{
    const expected = noteFor(alias,phases[i],previous,indices.map(j=>hashes[j]),notes[i].text)
    assert.deepEqual(notes[i],expected)
    previous = expected.digest
  })
}
function walk(dir, note) {
  const route = JSON.parse(fs.readFileSync(path.join(dir,'route.json')))
  assert(route.length && new Set(route.map(q=>q.alias)).size === route.length)
  const todo = route.flatMap(({alias,turn,files}) => {
    assert(roles(alias))
    return steps(files.length,turn).map((ks,i)=>({alias,phase:phases[i],files:ks.map(k=>files[k])}))
  })
  const rows = []
  for (const [i,t] of todo.entries()) {
    const target = path.join(dir,'note-' + String(i + 1).padStart(2,'0') + '.json')
    const exists = fs.existsSync(target)
    if (!exists && note === undefined) return {rows,current:t}
    const row = exists && JSON.parse(fs.readFileSync(target))
    const previous = i%3 ? rows.at(-1).digest : sum([t.alias,'start'])
    const hashes = t.files.map(f=>sha(fs.readFileSync(f)))
    const next = noteFor(t.alias,t.phase,previous,hashes,exists ? row.text : note)
    if (exists) assert.deepEqual(row,next)
    else {
      fs.writeFileSync(target,JSON.stringify(next)+'\n',{flag:'wx',mode:0o600})
      note = undefined
    }
    rows.push(next)
  }
  assert.equal(note,undefined)
  return {rows,current:{complete:true}}
}
if (require.main === module) {
  try { console.log(JSON.stringify(walk(process.cwd(),process.argv[2]).current)) }
  catch { console.error('阅读次序、首读记录或图像校验失败。'); process.exitCode = 1 }
}
module.exports = {walk,steps,checkNotes}
