import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const catalog = JSON.parse(read('catalog/tools.json'))
const endpoint = 'https://wineproject.ai/api/mcp'
const blocks = [...read('TOOLS.md').matchAll(/```json\n([\s\S]*?)\n```/g)].map((match) =>
  JSON.parse(match[1]),
)
const examples = blocks.filter((block) => block.action)

test('stdio exposes the exact catalog and refuses all cellar operations', async () => {
  const client = new Client({ name: 'catalog-test', version: '1.0.0' })
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [fileURLToPath(new URL('server.mjs', root))],
      }),
    )
    assert.equal(client.getServerVersion().version, JSON.parse(read('server.json')).version)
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
