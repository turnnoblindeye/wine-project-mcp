// Offline tool discovery for MCP directories. No account access or network calls.
import { readFileSync } from 'node:fs'
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const { version, remotes } = read('./server.json')
const tools = read('./catalog/tools.json')
const server = new Server(
  { name: 'wine-project-catalog', version },
  { capabilities: { tools: {} } },
)

server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }))
server.setRequestHandler(CallToolRequestSchema, () => ({
  isError: true,
  content: [
    {
      type: 'text',
      text: `This offline catalog only supports tool discovery. To access a cellar, connect to ${remotes[0].url} and authorize Wine Project with OAuth.`,
    },
  ],
}))

await server.connect(new StdioServerTransport())
