import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import Ajv from 'ajv'
import addFormats from 'ajv-formats'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const catalog = JSON.parse(read('catalog/tools.json'))
const manifest = JSON.parse(read('server.json'))
const endpoint = 'https://wineproject.ai/api/mcp'
const blocks = [...read('TOOLS.md').matchAll(/```json\n([\s\S]*?)\n```/g)]
  .map(match => JSON.parse(match[1]))
const examples = blocks.filter(block => block.action)

test('the discovery schema describes one tool and all four documented examples', () => {
  assert.deepEqual(catalog.map(tool => tool.name), ['manage_wines'])
  const [tool] = catalog
  assert.deepEqual(tool.annotations, {
    readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false,
  })
  const actions = ['list', 'log', 'update', 'delete']
  assert.deepEqual(tool.inputSchema.properties.action.enum, actions)
  assert.deepEqual(examples.map(example => example.action), actions)
  const validate = addFormats(new Ajv()).compile(tool.inputSchema)
  for (const args of examples) assert.ok(validate(args), JSON.stringify(validate.errors))
  const [result] = blocks.filter(block => !block.action)
  const { id, created_at, updated_at, ...fields } = result.wine
  assert.equal(id, examples[2].id)
  assert.ok(Date.parse(created_at) <= Date.parse(updated_at))
  assert.deepEqual(fields, { producer: '', ...examples[1].wine, ...examples[2].wine })
  assert.equal(validate({ action: 'list', owner_id: 'someone' }), false)
  assert.equal(validate({ action: 'log', wine: { name: 'Riesling', rating: 3.3 } }), false)
})

test('the hosted settings use a single remote and keep the token external', () => {
  assert.equal(manifest.version, JSON.parse(read('package.json')).version)
  assert.equal(manifest.remotes.length, 1)
  const [remote] = manifest.remotes
  assert.equal(remote.type, 'streamable-http')
  assert.equal(remote.url, endpoint)
  const [header] = remote.headers
  assert.equal(header.name, 'Authorization')
  assert.equal(header.value, 'Bearer {access_token}')
  assert.equal(header.variables.access_token.isSecret, true)
  assert.equal(header.variables.access_token.isRequired, true)
  assert.deepEqual(JSON.parse(read('mcp.json')).mcpServers, {
    'wine-project': {
      type: 'http', url: endpoint,
      headers: { Authorization: 'Bearer ${WINE_PROJECT_ACCESS_TOKEN}' },
    },
  })
  for (const name of ['README.md', 'llms-install.md']) {
    assert.ok(read(name).includes(endpoint))
    assert.ok(read(name).includes('manage_wines'))
  }
})

test('stdio exposes the exact catalog and refuses all cellar operations', async () => {
  const client = new Client({ name: 'catalog-test', version: '1.0.0' })
  try {
    await client.connect(new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL('server.mjs', root))],
    }))
    const { tools } = await client.listTools()
    assert.deepEqual(tools, catalog)
    for (const args of examples) {
      const result = await client.callTool({ name: 'manage_wines', arguments: args })
      assert.equal(result.isError, true)
      assert.ok(result.content[0].text.includes(endpoint))
      assert.equal(result.structuredContent, undefined)
    }
  } finally {
    await client.close()
  }
})
