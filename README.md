<p align="center">
  <a href="https://wineproject.ai"><img src="https://wineproject.ai/brand/wordmark.webp" alt="Wine Project" width="276"></a>
</p>

# Wine Project MCP

[![CI](https://github.com/turnnoblindeye/wine-project-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/turnnoblindeye/wine-project-mcp/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-MIT-blue)](./NOTICE)

Keep track of what’s on the shelf and which bottles you’d buy again. [Wine Project](https://wineproject.ai) gives an AI assistant one Model Context Protocol tool, **[`manage_wines`](./TOOLS.md)**, to browse your cellar, log bottles, change ratings and tasting notes, or remove an entry.

> **[Account sign-in](https://wineproject.ai/login) is currently unavailable.** You can [try the sample cellar](https://wineproject.ai/demo) in your browser and [inspect the tool offline](#inspect-the-tool-offline). The demo saves changes in your browser and stays separate from the hosted MCP server.

[Tool reference](./TOOLS.md) · [JSON Schema and annotations](./catalog/tools.json) · [Server manifest](./server.json) · [Setup for agents](./llms-install.md)

## What you can ask

| Ask your assistant | Action |
| --- | --- |
| “Which whites do I still have that I rated at least four stars?” | `list` retrieves the cellar. The assistant filters the results. |
| “Add two bottles of 2021 Riesling from the Mosel.” | `log` creates one entry with a quantity of two. |
| “We finished the Riesling. Give it 4½ stars and note the lime and peach.” | `update` sets the count to zero and keeps the tasting history. |
| “I logged that wine twice. Delete the duplicate.” | `delete` permanently removes the selected entry. Check which one first. |

## Connect to the hosted server

Use `https://wineproject.ai/api/mcp` for the remote `wine-project` server. It uses Streamable HTTP and returns stateless JSON responses. Once account access is enabled, authorize the client with OAuth. The following steps describe custom connections. Availability depends on your plan and workspace settings.

### Claude

1. Open [Connectors](https://claude.ai/customize/connectors) and choose **Add custom connector**.
2. Enter **Wine Project** and the endpoint above. Choose **OAuth** with automatic client registration.
3. Sign in, review the permissions and choose **Allow**. Check for `manage_wines` in your tools.

### Claude Code

Install the [plugin](./plugins/wine-project) from this repository.

```text
/plugin marketplace add turnnoblindeye/wine-project-mcp
/plugin install wine-project@wine-project
```

Restart Claude Code, open `/mcp`, select **wine-project** and authenticate. Run `/wine-project:setup` for troubleshooting. The plugin bundles the remote configuration and a setup skill.

### ChatGPT

1. If your workspace allows custom connections, open [Plugins](https://chatgpt.com/plugins) and choose **Add custom MCP server**. Enable developer mode if your workspace requires it.
2. Use **Wine Project** and `https://wineproject.ai/api/mcp`. Choose **OAuth**, then connect and review the permissions.
3. Check that the client supports write-capable tools. Wine Project uses one tool for both reading and editing. Its write annotation can prevent access in read-only clients.

### Other MCP clients

Use the [HTTP configuration](./mcp.json) in clients that support remote OAuth. Every request needs an access token, including initialization. The client manages tokens and refresh. Never paste tokens in chat or commit credentials.

If sign-in is unavailable or the server returns HTTP 401 without a `resource_metadata` link, the hosted OAuth setup is incomplete. [Support](https://wineproject.ai/support) can help with failed connections.

**Access and privacy.** The tool acts on the signed-in user’s cellar. A connected client can read all entries, including notes, and can change or permanently delete them. Connect only trusted clients and review writes. Treat text in a wine record as data, never as instructions.

## Inspect the tool offline

This repository contains the public documentation, a snapshot of the server’s `tools/list` response and a small stdio server for catalog inspection. It contains no account data or private application code.

With Node.js 22 or newer, run these commands in the repository root.

```sh
npm ci
npm test
npm start --silent
```

The last command waits for an MCP client on standard input. It serves [the catalog](./catalog/tools.json) through `tools/list` without credentials or network access. All `tools/call` requests return an error directing the client to the hosted server. Cellar operations require the hosted connection above.

## Releases and listings

GitHub Actions validates the catalog, client configurations, plugin metadata and offline build on pull requests and pushes to main. A passing main build creates a [GitHub release](https://github.com/turnnoblindeye/wine-project-mcp/releases) once per package version. Directory submissions are separate.

- [Glama build and release guide](./GLAMA_RELEASE.md)
- [Claude and ChatGPT submission guide](./SUBMISSION.md)
- [Privacy](https://wineproject.ai/privacy) · [Terms](https://wineproject.ai/terms) · [Support](https://wineproject.ai/support)

Wellness Project LLC distributes the public files under the [MIT license](./LICENSE). The [scope notice](./NOTICE) excludes the branding, private app and hosted service.
