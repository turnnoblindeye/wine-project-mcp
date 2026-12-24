# Wine Project directory submissions

Use the [Glama guide](./GLAMA_RELEASE.md) for the offline catalog and the hosted connector there. The Claude and ChatGPT integrations connect to the hosted server. Publishing this repository or a GitHub release does not submit anything for review.

## Verify the hosted service

From the repository root, use Node.js 24 and Python 3.10 or newer.

```sh
npm ci --ignore-scripts
npm test
npm run check:hosted
```

The first two commands run independently of any Wine account. The last command contacts the public endpoint without credentials. It checks the 401 challenge, resource URL, email scope, issuer, PKCE and dynamic client registration metadata. It never creates a client or reads a cellar. The live check is separate from CI so a service outage cannot prevent catalog fixes.

If discovery fails, configure Wine Project account sign-in, the application origin, OAuth consent and dynamic client registration on the hosted service. Check [sign-in](https://wineproject.ai/login) and [resource metadata](https://wineproject.ai/.well-known/oauth-protected-resource/api/mcp). Do not substitute a static token. After discovery works, test approval, denial, reconnect and token refresh from each client with a dedicated test account.

## Listing details

| Field | Value |
| --- | --- |
| Name | Wine Project |
| Publisher | Wellness Project LLC |
| Summary | Track bottles, ratings and tasting notes in a personal wine cellar. |
| Endpoint | `https://wineproject.ai/api/mcp` |
| Authentication | Required OAuth with automatic client registration |
| Tool | [manage_wines](./TOOLS.md) can read, create, update and permanently delete records |
| Icon | [512 × 512 PNG](./plugins/wine-project/assets/icon.png) |
| Documentation | [Public setup and examples](https://github.com/turnnoblindeye/wine-project-mcp#readme) |
| Policies | [Privacy](https://wineproject.ai/privacy) and [Terms](https://wineproject.ai/terms) |
| Support | [Wine Project support](https://wineproject.ai/support) and support@wellnessproject.ai |

## MCP registry

The [official registry](https://registry.modelcontextprotocol.io) feeds other directories. It checks ownership at [this address](https://wineproject.ai/.well-known/mcp-registry-auth), so deploy the matching key first. Each version can be published once.

```sh
mcp-publisher login http --domain wineproject.ai --private-key <ed25519 private key in hex>
mcp-publisher publish server.json
```

Never commit the private key.

## Claude

Validate both manifests using Claude Code 2.1.305 or newer.

```sh
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate ./plugins/wine-project --profile directory --strict
```

1. Test [the custom connection](./README.md#claude) and verify that Claude sees one tool. Check the [connector requirements](https://claude.com/docs/connectors/building/submission).
2. In [Claude’s directory portal](https://claude.ai/directory/manage), submit the hosted MCP connector first. Choose required OAuth and use the listing details above.
3. In the same organization, submit the plugin from `turnnoblindeye/wine-project-mcp` on `main`. Choose `plugins/wine-project`. Pair it with the connector using the identical endpoint. Test the setup skill and check that only one set of tools appears. See [Anthropic’s submission guide](https://claude.com/docs/directory/publish).

## ChatGPT

The [portable plugin source](./chatgpt/wine-project) contains the listing, prompts, five positive cases and three negative cases. Generate an offline **draft for inspection only** with the following command.

```sh
npm run package:chatgpt -- --draft
```

Inspect `dist/wine-project-draft.zip`. It contains just `plugin.json`, `mcp.json` and `assets/icon.png`. The draft omits provider URLs that must come from live OAuth discovery. Never submit the entire GitHub repository or the Glama inspection server.

### Rehearse and record

1. Connect the hosted server to a development ChatGPT account. Use fictional wines and reset the test cellar to the starting state in each [review case](./chatgpt/wine-project/plugin.json). Run all eight prompts. Compare the calls, arguments and assistant answers against the stated expectations. Record the results privately.
2. Record the actual ChatGPT session. Show the connected tool, stock filtering, logging Garden Riesling, rating Orchard White, keeping Hill Red at zero bottles and removing only Practice Bottle. Include an unsupported task such as booking a winery visit. Show the results and confirmation steps. Keep all credentials and personal details off screen.
3. Host the recording at a reviewer-accessible URL. Test playback signed out. Add the URL to `extensions.com.openai.review.demo_recording_url` in the ChatGPT manifest. Confirm the publisher identity, country targeting and commerce declarations. Keep credentials and private reviewer instructions out of source control.
4. With OAuth discovery working, run `npm run package:chatgpt`. This checks required listing fields and writes the discovered authorization, token and registration URLs into `dist/wine-project.zip`. Review the archive and verify all listing links before upload.
5. In the [OpenAI dashboard](https://platform.openai.com/plugins), verify the organization and domain, upload the plugin, connect the staged server and repeat the cases. Supply dedicated reviewer access through secure dashboard fields. Resolve the scans and review the imported listing, countries and disclosures. The authorized publisher completes attestations and submits for review. See the [current submission requirements](https://developers.openai.com/plugins/deploy/submission).
