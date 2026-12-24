// Public discovery only. Never register a client, request tokens or access user data.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import {
  discoverAuthorizationServerMetadata,
  discoverOAuthProtectedResourceMetadata,
  extractWWWAuthenticateParams,
} from '@modelcontextprotocol/sdk/client/auth.js'

const manifest = JSON.parse(readFileSync(new URL('../server.json', import.meta.url)))
const endpoint = manifest.remotes[0].url
const resourceMetadataUrl = new URL('/.well-known/oauth-protected-resource/api/mcp', endpoint)

export async function discover(request = fetch) {
  const fetchFn = (url, init) =>
    request(url, {
      ...init,
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    })
  const response = await fetchFn(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'wine-project-check', version: manifest.version },
      },
    }),
  })
  assert.equal(response.status, 401, 'Expected an authentication challenge for initialize')
  const challenge = extractWWWAuthenticateParams(response)
  assert.equal(
    challenge.resourceMetadataUrl?.href,
    resourceMetadataUrl.href,
    'Missing or incorrect OAuth resource_metadata in the 401 challenge. Check the hosted account configuration.',
  )

  const resource = await discoverOAuthProtectedResourceMetadata(
    endpoint,
    { resourceMetadataUrl },
    fetchFn,
  )
  assert.equal(resource.resource, endpoint)
  assert.ok(resource.scopes_supported?.includes('email'), 'Missing email scope')
  const issuer = resource.authorization_servers?.[0]
  assert.match(
    issuer ?? '',
    /^https:\/\/[a-z0-9-]+\.(?:supabase\.co|wineproject\.ai)\/auth\/v1$/,
    'Check the authorization server against the Wine Project issuer',
  )
  const metadata = await discoverAuthorizationServerMetadata(issuer, { fetchFn })
  assert.equal(metadata?.issuer, issuer, 'Missing or mismatched OAuth issuer')
  assert.ok(
    metadata.code_challenge_methods_supported?.includes('S256'),
    'Missing S256 PKCE support',
  )
  const endpoints = {
    authorizationUrl: metadata.authorization_endpoint,
    tokenUrl: metadata.token_endpoint,
    registrationUrl: metadata.registration_endpoint,
  }
  for (const [key, value] of Object.entries(endpoints)) {
    assert.ok(value, 'Missing ' + key)
    const url = new URL(value)
    assert.ok(
      url.origin === new URL(issuer).origin && !url.username && !url.password && !url.hash,
      'Check the issuer and ' + key,
    )
  }
  return endpoints
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await discover(), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
