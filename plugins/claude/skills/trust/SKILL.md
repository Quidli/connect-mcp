---
name: trust
description: >
  Work with Quidli Connect trust graphs (EAS attestations on Base). Use when the user asks
  "do I trust @handle", "who does X trust", "who trusts me", "add @handle to my trusted
  list", "vouch for", "attest", "revoke trust", or wants to build an allowlist for payouts.
metadata:
  version: "1.0.5"
---

# Trust

Trust on Connect is a set of one-way attestations: "A trusts B, at level N, in context C". Reads are free and keyless. Writes are onchain, come from the API key owner's wallet, and cost gas.

## Read

| Question | Tool |
| --- | --- |
| Is this person (or these people) in someone's graph? | `connect_trust_check` (`from`, up to 250 `targets`, optional `context`) |
| Who does this identity trust? | `connect_trust_graph` with `direction: "out"` (default) |
| Who trusts this identity? | `connect_trust_graph` with `direction: "in"` |

- Graphs are read at depth 1: direct edges only. Never describe a result as "friend of a friend" or transitive trust.
- A check only tells whether an active attestation exists. Neither `connect_trust_check` nor a send's `trustFilter` enforces a minimum `level`. If the user wants a level threshold, read `level` from the result and apply it yourself, and say that you did.
- Omitting `context` matches any context. If the user names a context (`team:quidli`, `payouts`), pass it exactly.
- "My graph" means the user's own identity. If it is not known in this conversation, call `connect_me`; if that fails for lack of a key, ask the user for their Connect username or a handle instead of guessing.
- Identities use the same format as in the lookup skill. A Connect username is `{ "type": "username", "id": "name" }`.

## Write

`connect_trust_create` and `connect_trust_revoke` change onchain state. Follow these steps every time.

1. **Check prerequisites.** Writes need an API key, **Trust** turned on at https://connect.quidli.xyz/agents, and ETH on Base in the Agent wallet for gas. If a call answers that the API key is missing or required, stop and point to the setup skill.
2. **Collect the fields.** `to` (up to 50 identities), `level` (1–100), optional `context` (64 chars max), optional `expiresIn` in seconds (10 years at most). Convert human durations ("30 days" → `2592000`) and show the conversion.
3. **Never pick the level.** If the user did not give one, ask. Level is their judgement, not a default.
4. **Confirm before sending.** Show exactly what will be written and wait for a clear yes:

   > Attest trust from **you** to **@alice (X)**, **@bob (GitHub)**
   > Level **80** · Context `team:quidli` · Expires in 30 days
   > This is written onchain on Base and is public. Go ahead?

5. **Know what a change does.** Changing `level` for the same identity and context creates a second attestation; it does not edit the first.
6. **Send, then report.** Each recipient comes back with `status`, `uid`, `txHash` and `created`:
   - `confirmed` with `created: true`: a new attestation was written. Give its `uid` and `txHash`.
   - `active` with `created: false`: an identical attestation (same level and context) already existed. Say that nothing new was written.
   - `processing`: the recipient's wallet is still being set up. List these separately and offer to retry.

If a write fails with "Trust attestations are disabled", the attestation signer is not registered: the owner turns on **Trust** at https://connect.quidli.xyz/agents. Turning on **Payments** does not add it.

For a revoke, confirm scope first: with no `context`, every attestation from the owner to that identity is revoked. Each attestation is revoked in its own transaction, and the response lists the `uids` and `txHashes`.

## Present the result

- A check: one line per target, "in graph" or "not in graph", with level and context when present.
- A graph: a table with Identity, Level, Context, Expires. Sort by level, highest first.
- An empty graph is a real answer. Say "no trust edges yet", and offer to create the first one only if the user was asking about their own graph.

## Use with payouts

A send can restrict a payout to the sender's graph. That option lives in the send skill (`trustFilter`). Mention it when the user is building an allowlist for payments.
