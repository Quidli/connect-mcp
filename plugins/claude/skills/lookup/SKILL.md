---
name: lookup
description: >
  Resolve a social handle or onchain name (.eth, .base.eth, .sol, .sns) to its EVM and Solana
  wallets with Quidli Connect. Use when the user asks to "look up" someone, "find the wallet
  for @handle", "what's X's address", "resolve this handle", "resolve vitalik.eth", "who is
  behind this wallet", or wants to see which accounts a person has linked on Connect.
metadata:
  version: "1.0.5"
---

# Lookup

Resolve people to wallets, or show what a person has made public on Connect.

## Pick the tool

| The user wants | Tool |
| --- | --- |
| The wallet for one or more handles or onchain names (`.eth`, `.base.eth`, `.sol`, `.sns`) | `connect_lookup` |
| Everything a person has exposed: linked accounts, profile, wallets | `connect_lookup_exposed` |
| To start from a wallet address or a Connect username | `connect_lookup_exposed` (types `wallet`, `username`) |

## Write the identity

Each identity is an object with a `type` and exactly one of `username` or `id`. Sending both, or neither, is rejected.

- `type`: `twitter` (X), `twitch`, `farcaster`, `telegram`, `discord`, `github`, `linkedin`, `slack`, `bluesky` (any ATProto handle across Bluesky or a custom PDS, or `did:plc` as `id`), `lens` (handle, or account address as `id`), `email`, `phone`, and `wallet` (for onchain names `.eth`, `.base.eth`, `.sol`, `.sns` on `connect_lookup`). `connect_lookup_exposed` also takes `wallet` (raw addresses or onchain names when not on `/read`) and `username` (a Connect username).
- Handles go in `username`, without the leading `@`. Onchain names (`.eth`, `.base.eth`, `.sol`, `.sns`) use `type: "wallet"` with `username` or `id`.
- `slack` accepts `id` only (the Slack user id).
- `linkedin` has no handle form: `username` must be the email on the LinkedIn account, and `id` is the LinkedIn subject id.
- Numeric platform ids, email addresses, phone numbers in E.164 format (`+33605050505`), wallet addresses and Connect usernames (`type: "username"`) go in `id`. A Connect username in `username` is rejected.
- Never guess the platform. If the user gives a bare handle with no platform, ask which one. A handle on X and the same handle on GitHub are different people until proven otherwise.

## Know the side effect before calling

`connect_lookup` creates a wallet for any recipient who does not have one yet. It costs the caller nothing, but it is not a no-op for the recipient. So:

- Look up only identities the user named. Do not invent test handles.
- For a bulk list (more than about 10), state how many identities will be resolved before calling.
- To inspect without provisioning, use `connect_lookup_exposed`.

## Handle the response

- `status: processing` means the wallet is still being created. Retry the same payload after a short wait. If it is still processing after a few tries, report it as pending.
- `connect_lookup_exposed` takes one recipient per call. If it answers that the identifier is ambiguous (several users match), ask the user for a more specific identity.
- For `connect_lookup`, batch all identities into one call, up to 250 per call. Do not loop one by one.
- A completed response has `results` and, when some identities could not be resolved, a `failed` list. One failure does not fail the others. Report each on its own line.

## Present the result

Lead with the answer. One line per person for a single lookup:

> **@alice** on X → EVM `0x12ab…9f3c` · Solana `7xKX…sAsU`

Use a table for three or more people, with columns: Identity, EVM wallet, Solana wallet, Status.

- Shorten addresses in prose (`0x12ab…9f3c`), and give the full address in a code block when the user is going to copy it or send to it.
- The EVM wallet is used on every EVM chain. The Solana wallet is used only on Solana. Never offer one in place of the other.
- Say "social reputation" if scores come back with a profile. See the reputation skill for how to read them.

## Offer the next step

After a lookup, one short line is enough: check their social reputation, check trust, or send to them. Do not start a send unprompted.
