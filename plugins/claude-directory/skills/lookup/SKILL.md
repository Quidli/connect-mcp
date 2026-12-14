---
name: lookup
description: >
  Read the public Connect profile behind a social handle with Quidli: the accounts
  a person has linked and the EVM and Solana wallets they have exposed. Use when the
  user asks to "look up" someone, "find the wallet for @handle", "what's X's address",
  "resolve this handle", or wants to see which accounts a person has linked on Connect.
metadata:
  version: "1.0.2"
---

# Lookup

Show what a person has made public on Connect, starting from a social handle or a Connect username.

## The tool

`connect_lookup_exposed` is the only lookup tool in this plugin. It returns the platforms a person has exposed on Connect, with their profile, social reputation and wallet addresses.

- It reads. It does not create a wallet, an account or anything else.
- It starts from a person's handle. It does not accept a wallet address, so it cannot be used to find out who is behind an address. If the user asks for that, say this plugin does not do it.

## Write the identity

The recipient is an object with a `type` and exactly one of `username` or `id`. Sending both, or neither, is rejected.

- `type`: `twitter` (X), `farcaster`, `telegram`, `discord`, `github`, `linkedin`, `slack`, `email`, `phone`, or `username` (a Connect username).
- Handles go in `username`, without the leading `@`.
- `slack` accepts `id` only (the Slack user id).
- `linkedin` has no handle form: `username` must be the email on the LinkedIn account, and `id` is the LinkedIn subject id.
- Numeric platform ids, email addresses, phone numbers in E.164 format (`+33605050505`) and Connect usernames (`type: "username"`) go in `id`. A Connect username in `username` is rejected.
- Never guess the platform. If the user gives a bare handle with no platform, ask which one. A handle on X and the same handle on GitHub are different people until proven otherwise.

## Handle the response

- The tool takes one recipient per call. For several people, make one call each and look up only the identities the user named.
- An empty result (no profile, no accounts) means the person has no public Connect profile. Say so plainly. Do not retry with guessed handles.
- If it answers that the identifier is ambiguous (several users match), ask the user for a more specific identity.
- A payment-required answer means the profile owner charges for lookups. This plugin cannot pay; report it and stop.

## Present the result

Lead with the answer. One line per person for a single lookup:

> **@alice** on X → EVM `0x12ab…9f3c` · Solana `7xKX…sAsU`

Use a table for three or more people, with columns: Identity, Linked accounts, EVM wallet, Solana wallet.

- Shorten addresses in prose (`0x12ab…9f3c`), and give the full address in a code block when the user is going to copy it.
- The EVM wallet is used on every EVM chain. The Solana wallet is used only on Solana. Never offer one in place of the other.
- Say "social reputation" if scores come back with a profile. See the reputation skill for how to read them.

## Offer the next step

After a lookup, one short line is enough: check their social reputation or check trust. This plugin is read-only and has no tool that sends funds.
