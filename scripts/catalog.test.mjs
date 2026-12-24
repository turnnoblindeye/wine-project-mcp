import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import Ajv from 'ajv'
import addFormats from 'ajv-formats'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const catalog = JSON.parse(read('catalog/tools.json'))
const manifest = JSON.parse(read('server.json'))
const endpoint = 'https://wineproject.ai/api/mcp'
const blocks = [...read('TOOLS.md').matchAll(/```json\n([\s\S]*?)\n```/g)].map((match) =>
  JSON.parse(match[1]),
)
const examples = blocks.filter((block) => block.action)

test('the discovery schema describes one tool and every documented example', () => {
  assert.deepEqual(
    catalog.map((tool) => tool.name),
    ['manage_wines'],
  )
  const [tool] = catalog
  assert.ok(tool.title.trim() && tool.description.trim())
  assert.deepEqual(tool.inputSchema.required, ['action'])
  assert.deepEqual(tool.annotations, {
    title: tool.title,
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  })
  const actions = tool.inputSchema.properties.action.enum
  assert.deepEqual(actions, [
    'list',
    'timeline',
    'log',
    'record',
    'update',
    'edit_event',
    'delete',
    'remove_event',
  ])
  for (const file of ['README.md', 'TOOLS.md']) {
    const rows = [...read(file).matchAll(/^\| (?:“[^|]+\| )?`([a-z_]+)`(?= [^|]*\|)/gm)]
    const named = rows.map((match) => match[1]).filter((name) => actions.includes(name))
    assert.deepEqual(named, actions)
  }
  assert.deepEqual(
    examples.map((example) => example.action),
    actions,
  )
  const validate = addFormats(new Ajv({ allowUnionTypes: true })).compile(tool.inputSchema)
  for (const args of examples) assert.ok(validate(args), JSON.stringify(validate.errors))
  const [result] = blocks.filter((block) => !block.action)
  const example = (action) => examples.find((args) => args.action === action)
  assert.equal(result.id, example('remove_event').id)
  assert.equal(result.wine.id, example('update').id)
  for (const [key, value] of Object.entries({ ...example('log').wine, ...example('update').wine }))
    assert.equal(result.wine[key], value)
  assert.equal(validate({ action: 'open' }), false)
  assert.equal(validate({ action: 'log', wine: { name: 'Riesling', rating: 3.3 } }), false)
})

test('the registry, client and Claude use one hosted server without embedded headers', () => {
  assert.equal(manifest.version, JSON.parse(read('package.json')).version)
  assert.deepEqual(manifest.remotes, [{ type: 'streamable-http', url: endpoint }])
  const config = { mcpServers: { 'wine-project': { type: 'http', url: endpoint } } }
  assert.deepEqual(JSON.parse(read('mcp.json')), config)
  assert.deepEqual(JSON.parse(read('plugins/wine-project/.mcp.json')), config)
  for (const name of ['README.md', 'llms-install.md']) {
    assert.ok(read(name).includes(endpoint))
    assert.ok(read(name).includes('manage_wines'))
  }
})
