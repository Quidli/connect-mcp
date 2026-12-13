---
name: trust
description: >
  Read Quidli Connect trust graphs (EAS attestations on Base). Use when the user asks
  "does X trust @handle", "who does X trust", "who trusts this account", "is @handle in
  this trust graph", or wants to check a list of handles against a trust graph.
metadata:
  version: "1.0.0"
---

# Trust

Trust on Connect is a set of one-way attestations: "A trusts B, at level N, in context C". This plugin reads them. It has no tool that creates or revokes an attestation.

## Read

| Question | Tool |
| --- | --- |
| Is this person (or these people) in someone's graph? | `connect_trust_check` (`from`, up to 250 `targets`, optional `context`) |
| Who does this identity trust? | `connect_trust_graph` with `direction: "out"` (default) |
| Who trusts this identity? | `connect_trust_graph` with `direction: "in"` |

- Graphs are read at depth 1: direct edges only. Never describe a result as "friend of a friend" or transitive trust.
- A check only tells whether an active attestation exists. It does not enforce a minimum `level`. If the user wants a level threshold, read `level` from the result and apply it yourself, and say that you did.
- Omitting `context` matches any context. If the user names a context (`team:quidli`, `payouts`), pass it exactly.
- "My graph" needs the user's own identity. Ask for their Connect username or a handle; do not guess it.
- Identities use the same format as in the lookup skill. A Connect username is `{ "type": "username", "id": "name" }`.

## Present the result

- A check: one line per target, "in graph" or "not in graph", with level and context when present.
- A graph: a table with Identity, Level, Context, Expires. Sort by level, highest first.
- An empty graph is a real answer. Say "no trust edges yet".

## When the user wants to add or remove trust

Say plainly that this plugin is read-only. Creating and revoking attestations is done by the wallet owner through Quidli Connect; see the setup skill for where to point them.
