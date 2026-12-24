# Wine Project tool reference

[Wine Project MCP](./README.md) advertises one tool, **`manage_wines`**. Each call performs one action. The [discovery schema](./catalog/tools.json) describes the available fields. The server also checks which fields belong to each action.

| Action | Required arguments besides `action` | Successful result |
| --- | --- | --- |
| `list` | None | `{ "wines": [...] }` |
| `log` | `wine` with a nonblank `name` | `{ "wine": {...} }` |
| `update` | `id` and a `wine` object with at least one change | `{ "wine": {...} }` |
| `delete` | `id` | `{ "id": "..." }` |

Pass the following objects as the `arguments` of `tools/call` with `name` set to `manage_wines`. The examples use fictional data. Replace the sample UUID with the entry’s actual `id` from `list` or `log`.

## List

Returns all entries, newest first, including finished wines. An empty cellar returns `{"wines":[]}`. Filter the result in the client. The action accepts no search or pagination arguments.

```json
{ "action": "list" }
```

## Log

Creates a separate entry every time. To replenish a wine you already track, find it with `list` and update its count. If a request times out, check the cellar before retrying a log.

```json
{
  "action": "log",
  "wine": {
    "name": "Riesling",
    "region": "Mosel",
    "vintage": 2021,
    "style": "white",
    "quantity": 2
  }
}
```

## Update

Send only the fields that should change. Use the new total for `quantity`. If you had two bottles and opened one, send `1`. Setting it to zero keeps the wine, rating and notes in the journal.

```json
{
  "action": "update",
  "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709",
  "wine": { "quantity": 0, "rating": 4.5, "notes": "Lime and peach." }
}
```

## Delete

**Permanently removes the entry, including its notes and rating.** Use this only when the user asks to remove a record. If more than one entry matches, ask which one to remove before calling the tool.

```json
{ "action": "delete", "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709" }
```

## Wine fields

| Field | Accepted value | Default on log |
| --- | --- | --- |
| `name` | Wine name or cuvée, 1–200 characters after trimming | Required |
| `producer` | Winery or maker, up to 200 characters | `""` |
| `vintage` | Integer from 1000 to 9999, or `null` for unknown or non-vintage | `null` |
| `region` | Origin or appellation, up to 200 characters | `""` |
| `style` | `red`, `white`, `rose`, `sparkling`, `dessert`, `fortified`, `other` | `other` |
| `quantity` | Whole number from 0 to 999999 | `1` |
| `rating` | 1 to 5 stars in half-star steps, or `null` | `null` |
| `notes` | Tasting or cellar notes, up to 5000 characters | `""` |

To clear a rating or vintage, send `null`. To clear notes, producer or region, send `""`. Omitted fields stay unchanged on update. The server rejects unknown fields. It determines the owner from the authenticated session.

## Results and errors

Successful calls return the same object as `structuredContent` and as JSON text in `content`. Each returned wine also has a UUID `id` and the timestamps `created_at` and `updated_at`. These three fields are read-only within `wine`.

For example, the [update](#update) above could return this `structuredContent`. The region and vintage from the original entry are still present.

```json
{
  "wine": {
    "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709",
    "name": "Riesling",
    "producer": "",
    "region": "Mosel",
    "vintage": 2021,
    "style": "white",
    "quantity": 0,
    "rating": 4.5,
    "notes": "Lime and peach.",
    "created_at": "2026-04-11T17:30:00.000Z",
    "updated_at": "2026-05-24T19:00:00.000Z"
  }
}
```

| Response | What to check |
| --- | --- |
| HTTP 401 | Account access may be unavailable, or the user token may be missing, expired or invalid. |
| HTTP 403 | Browser requests must originate from the Wine Project site. |
| `isError: true` | Read the text in `content`. Check the action’s required fields, types and ranges. For “Wine not found.”, list the cellar again before choosing an ID. |

The tool supports permanent writes. Its MCP annotations set `destructiveHint` to `true` and `readOnlyHint`, `idempotentHint` and `openWorldHint` to `false`. Only `list` is read-only.
