import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { discover } from './check-hosted.mjs'

const read = (name) => readFileSync(new URL('../' + name, import.meta.url))
const json = (name) => JSON.parse(read(name))
const manifest = json('server.json')
const endpoint = manifest.remotes[0].url
const name = 'wine-project'
const claude = 'plugins/' + name
const chatgpt = 'chatgpt/' + name

test('Glama, Claude and ChatGPT identify the same release and maintainer', () => {
  assert.deepEqual(json('glama.json'), {
    $schema: 'https://glama.ai/mcp/schemas/server.json',
    maintainers: ['turnnoblindeye'],
  })
  assert.equal(manifest.repository.url, 'https://github.com/turnnoblindeye/wine-project-mcp')
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/)
  const marketplace = json('.claude-plugin/marketplace.json')
  assert.deepEqual(
    marketplace.plugins.map((p) => p.source),
    ['./' + claude],
  )
  assert.equal(marketplace.plugins[0].name, name)
  const plugin = json(claude + '/.claude-plugin/plugin.json')
  const portable = json(chatgpt + '/plugin.json')
  for (const data of [plugin, portable]) {
    assert.equal(data.name, name)
    assert.equal(data.version, manifest.version)
    assert.equal(data.repository, manifest.repository.url)
    assert.equal(data.homepage, manifest.websiteUrl)
    assert.equal(data.license, 'MIT')
    assert.equal(data.author.name, marketplace.owner.name)
  }
  const listing = portable.extensions['com.openai'].interface
  assert.equal(listing.developerName, plugin.author.name)
  assert.equal(listing.displayName, plugin.displayName)
  for (const [field, path] of [
    ['support', 'support'],
    ['privacyPolicy', 'privacy'],
    ['termsOfService', 'terms'],
  ]) {
    assert.equal(plugin[field + 'Url'], manifest.websiteUrl + '/' + path)
    assert.equal(listing[field + 'URL'], plugin[field + 'Url'])
  }
  assert.equal(listing.composerIcon, './assets/icon.png')
  assert.equal(listing.logo, listing.composerIcon)
  assert.equal(plugin.icon, listing.logo)
  const icon = read(chatgpt + '/' + listing.logo)
  assert.deepEqual(icon, read(claude + '/' + plugin.icon))
  assert.equal(icon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.ok(icon.length <= 5 * 1024 * 1024)
  assert.equal(icon.readUInt32BE(16), 512)
  assert.equal(icon.readUInt32BE(20), 512)
})

test('the ChatGPT draft contains one OAuth server and eight distinct review cases', () => {
  const mcp = json(chatgpt + '/mcp.json')
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json')
  assert.deepEqual(mcp.mcpServers, {
    [name]: {
      type: 'streamable-http',
      url: endpoint,
      extensions: {
        'com.openai': { auth: { type: 'oauth', client: { mode: 'dcr' }, baseScopes: ['email'] } },
      },
    },
  })
  const plugin = json(chatgpt + '/plugin.json')
  assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  const metadata = plugin.extensions['com.openai']
  assert.equal(plugin.apps, undefined)
  assert.equal(metadata.apps, undefined)
  const listing = metadata.interface
  assert.equal(listing.websiteURL, manifest.websiteUrl)
  assert.equal(listing.category, 'Productivity')
  for (const [field, limit] of Object.entries({
    displayName: 30,
    shortDescription: 30,
    longDescription: 4000,
    developerName: 80,
  })) {
    assert.ok(listing[field].trim() && listing[field].length <= limit)
  }
  assert.ok(listing.defaultPrompt.length <= 3)
  assert.ok(listing.defaultPrompt.every((p) => p.trim() && p.length <= 128 && !/[\n@]/.test(p)))
  const { positive, negative } = metadata.review.test_cases
  assert.equal(positive.length, 5)
  assert.equal(negative.length, 3)
  assert.equal(new Set([...positive, ...negative].map((c) => c.prompt.trim())).size, 8)
  for (const entry of [...positive, ...negative])
    assert.ok(entry.prompt.trim() && entry.description.trim())
  for (const entry of positive) {
    assert.equal(entry.tools_triggered, 'manage_wines')
    assert.ok(entry.expected_behavior.trim())
  }
})

test('hosted check follows discovery only and fails closed without OAuth or registration', async () => {
  const issuer = 'https://example.supabase.co/auth/v1'
  const resource = 'https://wineproject.ai/.well-known/oauth-protected-resource/api/mcp'
  const provider = {
    issuer,
    authorization_endpoint: issuer + '/authorize',
    token_endpoint: issuer + '/token',
    registration_endpoint: issuer + '/register',
    response_types_supported: ['code'],
    code_challenge_methods_supported: ['S256'],
  }
  const simulate = async (url, options) => {
    assert.ok(!new Headers(options.headers).has('authorization'))
    if (String(url) === endpoint) {
      assert.equal(JSON.parse(options.body).method, 'initialize')
      return new Response(null, {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Bearer resource_metadata="' + resource + '", scope="email"',
        },
      })
    }
    assert.equal(options.method ?? 'GET', 'GET')
    if (String(url) === resource) {
      return Response.json({
        resource: endpoint,
        authorization_servers: [issuer],
        scopes_supported: ['email'],
      })
    }
    assert.equal(
      String(url),
      'https://example.supabase.co/.well-known/oauth-authorization-server/auth/v1',
    )
    return Response.json(provider)
  }
  assert.deepEqual(await discover(simulate), {
    authorizationUrl: provider.authorization_endpoint,
    tokenUrl: provider.token_endpoint,
    registrationUrl: provider.registration_endpoint,
  })
  await assert.rejects(
    discover(async () => new Response(null, { status: 401 })),
    /resource_metadata/,
  )
  delete provider.registration_endpoint
  await assert.rejects(discover(simulate), /registrationUrl/)
})
