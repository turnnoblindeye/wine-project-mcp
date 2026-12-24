# Wine Project on Glama

[Add the GitHub server on Glama](https://glama.ai/mcp/servers) using **Add Server** and
`https://github.com/turnnoblindeye/wine-project-mcp`. If Glama already indexed the
repository, claim the existing listing. Sign in as the GitHub maintainer in
[glama.json](./glama.json) and sync the latest **main** commit.

## Build the catalog

| Setting | Value |
| --- | --- |
| Runtime | Node.js 24 |
| Working directory | Repository root |
| Build steps | `["npm ci --omit=dev --ignore-scripts"]` |
| Command | `["node", "./server.mjs"]` |
| Transport | stdio |
| Secrets and environment variables | None |

Before publishing a Glama release, use its inspector to check that `tools/list`
returns exactly [manage_wines](./TOOLS.md). A `tools/call` on this build always returns
`isError: true` and the hosted URL, including for the list action. It cannot contact
Wine Project or read or modify anyone’s cellar.

Use the [latest stable GitHub release](https://github.com/turnnoblindeye/wine-project-mcp/releases)
and the matching [package version](./package.json). Sync a new commit before rebuilding.
Describe the local build as a catalog inspector in the listing. The GitHub release
does not create a Glama listing or publish a Glama release.

## Hosted connection

The build above cannot open a cellar. The hosted server is a separate **connector** listing, which
Glama can take from the [MCP registry](https://registry.modelcontextprotocol.io) entry
`ai.wineproject/wine-project` or from its URL, `https://wineproject.ai/api/mcp`.

1. Run [the hosted checks](./SUBMISSION.md).
2. Claim the connector while signed in to the Glama account named in
   [the ownership file](https://wineproject.ai/.well-known/glama.json).
3. Under **Admin > Test Profile**, set **Authentication Type** to **OAuth 2.0**, authorize it and run
   **Test Connection**. With **None** the connector shows as unhealthy, because the server requires sign-in.

Glama keeps the token it is given. Authorize it with a dedicated test account in a separate browser
profile, never with a real cellar. Never supply a maintainer token to a shared build.
