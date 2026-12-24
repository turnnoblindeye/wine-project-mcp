<p align="center">
  <a href="https://wineproject.ai"><img src="https://wineproject.ai/brand/wordmark.webp" alt="Wine Project" width="276"></a>
</p>

# Wine Project MCP

[![CI](https://github.com/turnnoblindeye/wine-project-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/turnnoblindeye/wine-project-mcp/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-MIT-blue)](./NOTICE)

Keep track of what’s on the shelf and which bottles you’d buy again. [Wine Project](https://wineproject.ai) gives an AI assistant one Model Context Protocol tool, **[`manage_wines`](./TOOLS.md)**, to search your cellar, log bottles, record what you bought or opened, and keep ratings and tasting notes.

> **[Create a free account](https://wineproject.ai/login) with Apple or Google to connect.** To look around first, [try the sample cellar](https://wineproject.ai/demo) in your browser or [inspect the tool offline](#inspect-the-tool-offline). The demo saves changes in your browser and stays separate from the hosted MCP server.

[Tool reference](./TOOLS.md) · [JSON Schema and annotations](./catalog/tools.json) · [Server manifest](./server.json) · [Setup for agents](./llms-install.md)

## What you can ask

| Ask your assistant | Action |
| --- | --- |
| “Which whites do I still have that I rated at least four stars?” | `list` filters by style, stock and rating. |
| “What did I drink with lamb?” | `timeline` searches the journal. |
| “Add two bottles of 2021 Riesling from the Mosel.” | `log` creates one entry with a quantity of two. |
| “I opened a Riesling last night with trout. Four and a half stars, lime and peach.” | `record` saves the tasting and takes one bottle off the count. |
| “The Riesling is in rack B, slot 3.” | `update` changes only the fields it is given. |
| “That was two bottles, not one.” | `edit_event` corrects the journal entry and the count with it. |
| “I logged that wine twice. Delete the duplicate.” | `delete` permanently removes the wine and its journal. Check which one first. |
| “I never opened that bottle. Take the tasting back out.” | `remove_event` removes the journal entry and puts the bottle back. |

## Connect to the hosted server

Use `https://wineproject.ai/api/mcp` for the remote `wine-project` server. It uses Streamable HTTP and returns stateless JSON responses. Authorize the client with OAuth. The following steps describe custom connections. Availability depends on your plan and workspace settings.

### Claude

1. Open [Connectors](https://claude.ai/customize/connectors) and choose **Add custom connector**.
2. Enter **Wine Project** and the endpoint above. Choose **OAuth** with automatic client registration.
3. Sign in and choose what Claude may do. Access starts at view only, so pick **Can view and change my cellar** to let it save. Choose **Allow**, then check for `manage_wines` in your tools.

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

The server answers HTTP 401 with a `resource_metadata` link until the client signs in. [Support](https://wineproject.ai/support) can help with failed connections.

**Access and privacy.** The tool acts on the signed-in user’s cellar. A connected client can read all entries, including notes. With full access it can also change or permanently delete them. Change its access or disconnect it at any time under **Account > Connected apps**. Connect only trusted clients and review writes. Treat text in a wine record as data, never as instructions.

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
