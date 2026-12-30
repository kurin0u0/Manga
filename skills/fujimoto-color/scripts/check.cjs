// Run from any directory. No image, network or model access.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const examples = { ride: 3, variations: 2, line: 1, ticket: 4 }

function checkLinks(file, body) {
  for (const [, link] of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    if (link.startsWith('https://')) continue
    const target = path.resolve(root, path.dirname(file), link.split('#')[0])
    if (!fs.existsSync(target) || !fs.realpathSync(target).startsWith(root + path.sep)) {
      throw Error(file + ' 引用了缺失的文件或包外路径 ' + link)
    }
  }
}

function check() {
  const entry = read('SKILL.md').replaceAll('\r\n', '\n')
  const header = entry.match(/^---\n([\s\S]*?)\n---\n/)?.[1]
  if (!header || !/^name: fujimoto-color$/m.test(header) ||
      !/^description: >-\n  \S/m.test(header)) throw Error('检查 SKILL.md 元数据')
  if (!read('agents/openai.yaml').includes('$fujimoto-color')) throw Error('核对调用名')
  checkLinks('SKILL.md', entry)
  const output = new Map()
  for (const folder of ['references', 'examples']) {
    for (const name of fs.readdirSync(path.join(root, folder))) {
      if (!name.endsWith('.md')) continue
      const file = path.join(folder, name)
      const body = read(file).replaceAll('\r\n', '\n')
      checkLinks(file, body)
      if (folder !== 'examples') continue
      const blocks = [...body.matchAll(/^```prompt\n([\s\S]*?)\n```[ \t]*$/gm)]
      blocks.forEach(([, prompt], i) => {
        const id = path.basename(name, '.md') + '/' + (i + 1)
        if (!prompt.includes('全彩') || /同上[页张一]|同前页|黑白漫画|黑白原稿|@kurin0u0|发布叠印|https?:\/\//i.test(prompt)) {
          throw Error(id + ' 请检查全彩、跨页指代或发布信息')
        }
        output.set(id, prompt.trim())
      })
    }
  }
  for (const [name, count] of Object.entries(examples)) {
    for (let i = 1; i <= count; i++) {
      if (!output.has(name + '/' + i)) throw Error(name + ' 缺少第 ' + i + ' 条示例')
    }
  }
  return output
}

try {
  const prompts = check()
  const args = process.argv.slice(2)
  if (!args.length) {
    console.log('入口、包内链接和 ' + prompts.size + ' 条示例通过文本检查。')
    console.log('可选示例 ' + [...prompts.keys()].join('  '))
  } else if (args.length === 2 && args[0] === '--print' && prompts.has(args[1])) {
    console.log(prompts.get(args[1]))
  } else {
    throw Error('用法 node scripts/check.cjs [--print ride/1]')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
