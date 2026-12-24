# Wine Project tool reference

[Wine Project MCP](./README.md) advertises one tool, **`manage_wines`**. Each call performs one action. The [discovery schema](./catalog/tools.json) describes the available fields. The server also checks which fields belong to each action.

| Action | Takes, besides `action` | Successful result |
| --- | --- | --- |
| `list` | Optional `filter`, `sort`, `limit` and `offset` | `{ "summary": {...}, "wines": [...] }` |
| `timeline` | Optional wine `id`, `query`, `kind`, `from`, `to`, `limit` and `offset` | `{ "events": [...] }` |
| `log` | `wine` with a nonblank `name` | `{ "wine": {...} }` |
| `record` | Wine `id`, and `event` with a `kind` | `{ "wine": {...}, "event": {...} }` |
| `update` | Wine `id`, and `wine` with at least one change | `{ "wine": {...} }` |
| `edit_event` | Journal entry `id`, and `event` with at least one change | `{ "wine": {...}, "event": {...} }` |
| `delete` | Wine `id` | `{ "id": "..." }` |
| `remove_event` | Journal entry `id` | `{ "wine": {...}, "id": "..." }` |

Pass the following objects as the `arguments` of `tools/call` with `name` set to `manage_wines`. The examples use fictional data. Replace the sample UUIDs with an actual `id` from an earlier result.

## List

Returns wines newest first, including finished ones. Every filter is optional and they combine. The first page adds `summary`, the totals of everything that matches, so `limit: 1` is enough to count.

```json
{
  "action": "list",
  "filter": { "style": "white", "stock": "in_stock", "min_rating": 4 },
  "sort": "drink_until",
  "limit": 10
}
```

Sort by `newest`, `name`, `vintage`, `rating`, `quantity`, `drink_until`, `price` or `location`. A partial page has `next_offset`. Pass it as `offset` with the same filters until it is absent.

## Timeline

Returns journal entries, latest date first, for the whole cellar or for one wine `id`. Every word of `query` must appear in the entry or its wine.

```json
{ "action": "timeline", "query": "lamb", "kind": "tasting" }
```

## Log

Creates a separate entry every time. Check `list` first, and use `record` when someone buys more of a wine they already track. If a request times out, check the cellar before retrying.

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

## Record

Saves something that happened to a wine and adjusts its bottle count. A bottle that was opened and rated is one `tasting` with a quantity of 1.

```json
{
  "action": "record",
  "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709",
  "event": { "kind": "tasting", "quantity": 1, "rating": 4.5, "pairing": "Trout", "notes": "Lime and peach." }
}
```

| Event kind | Effect on the bottle count | Default quantity |
| --- | --- | --- |
| `tasting` | Subtracts the bottles opened | 0, for a wine tasted elsewhere |
| `consume` | Subtracts the bottles opened | 1 |
| `purchase` | Adds bottles | 1 |
| `adjustment` | Applies a signed correction | None. A nonzero quantity is required |

## Update

Send only the fields that should change. `quantity` is the new total. If a bottle was bought or opened, use `record`.

```json
{
  "action": "update",
  "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709",
  "wine": { "location": "Rack B, slot 3", "rating": 4.5 }
}
```

## Edit an event

Corrects a journal entry by its own `id`, and the bottle count with it.

```json
{
  "action": "edit_event",
  "id": "576d47da-f768-4fd0-98d5-44b0719fd230",
  "event": { "quantity": 2 }
}
```

## Delete

**Permanently removes the wine and its journal, including notes and ratings.** Use this only when the user asks to remove a record. A finished wine can stay with a quantity of zero. If more than one entry matches, ask which one to remove before calling the tool.

```json
{ "action": "delete", "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709" }
```

## Remove an event

Removes one journal entry and reverses its effect on the bottle count.

```json
{ "action": "remove_event", "id": "576d47da-f768-4fd0-98d5-44b0719fd230" }
```

## Wine fields

| Field | Accepted value | Default on log |
| --- | --- | --- |
| `name` | Wine name or cuvée, 1–200 characters after trimming | Required |
| `producer`, `region`, `country`, `grape` | Up to 200 characters each | `""` |
| `vintage` | Integer from 1000 to 9999, or `null` for unknown or non-vintage | `null` |
| `style` | `red`, `white`, `rose`, `sparkling`, `dessert`, `fortified`, `other` | `other` |
| `quantity` | Whole number from 0 to 999999 | `1`, or `0` on the wish list |
| `location`, `source` | Where it is kept and where it was bought, up to 200 characters each | `""` |
| `price`, `currency` | Price per bottle or `null`, and a three-letter code | `null`, `USD` |
| `purchased_on` | Date as `YYYY-MM-DD`, or `null` | `null` |
| `drink_from`, `drink_until` | First and last year of the drinking window, or `null` | `null` |
| `window_estimated` | `true` if the assistant estimated the window | `false` |
| `size_ml`, `abv` | Bottle size in millilitres, and alcohol in percent or `null` | `750`, `null` |
| `barcode` | Up to 100 characters, as text | `""` |
| `favorite`, `wishlist` | `true` or `false` | `false` |
| `rating` | 1 to 5 stars in half-star steps, or `null` | `null` |
| `notes` | Cellar notes, up to 5000 characters | `""` |

An event also takes `occurred_on`, `price`, `currency`, `rating`, `notes`, `aroma`, `palate`, `pairing` and `occasion`. Its date defaults to today in UTC.

To clear a number or date, send `null`. To clear text, send `""`. Omitted fields stay unchanged on update. The server rejects unknown fields. It determines the owner from the authenticated session.

## Results and errors

Successful calls return `structuredContent` with every field, and a shorter JSON text in `content` that leaves out empty fields. Each wine also has a UUID `id` and the timestamps `created_at` and `updated_at`, which cannot be set.

For example, the [removal](#remove-an-event) above could return this text.

```json
{
  "wine": {
    "id": "28a61bfe-47e6-48d7-9b69-a7b85682a709",
    "name": "Riesling",
    "region": "Mosel",
    "vintage": 2021,
    "style": "white",
    "quantity": 2,
    "location": "Rack B, slot 3",
    "currency": "USD",
    "size_ml": 750,
    "rating": 4.5
  },
  "id": "576d47da-f768-4fd0-98d5-44b0719fd230"
}
```

| Response | What to check |
| --- | --- |
| HTTP 401 | The user token is missing, expired or invalid. Sign in again from the client. |
| HTTP 403 | The request came from a web page on a host the server does not accept. |
| `isError: true` | Read the text in `content`. It says which field is missing or wrong, that the app has view-only access, or how long to wait after too many calls. For “Wine not found.”, list the cellar again before choosing an ID. |

The tool supports permanent writes. Its MCP annotations set `destructiveHint` to `true` and `readOnlyHint`, `idempotentHint` and `openWorldHint` to `false`. Only `list` and `timeline` are read-only.
