---
name: setup
description: >
  Check or explain the Quidli plugin. Use when the user asks "is Quidli working", "what
  can this plugin do", "which chains are supported", "can I pay or send with this",
  "how do I send tokens to a handle", or when a Quidli tool call fails.
metadata:
  version: "1.0.0"
---

# Setup and status

## What this plugin is

A read-only connection to Quidli Connect, at `https://mcp.connect.quid.li/read`. Nothing is installed or run on the user's machine, and no account or API key is needed.

| Tool | What it does |
| --- | --- |
| `connect_lookup` | Resolve social handles to EVM and Solana wallets |
| `connect_lookup_exposed` | Show the accounts a person has made public on Connect |
| `connect_scores_by_account`, `connect_scores_by_username`, `connect_scores_batch` | Read social reputation |
| `connect_trust_check`, `connect_trust_graph` | Read trust graphs |
| `connect_get_chains`, `connect_get_price` | List supported chains and reference prices |

There is no tool here that sends funds, reads a balance, or writes an attestation.

## Run a status check

1. Call `connect_get_chains`. Success means the connection works.
2. Report in two lines. Example:

   > **Quidli is reachable** (read-only)
   > Available: lookup, social reputation, trust graphs, chain list

Calls share an anonymous quota. If a call answers "Anonymous MCP quota exceeded", say so and suggest trying again shortly.

## When the user wants to pay or send

Answer plainly, without attempting it:

- This plugin cannot send funds. It can resolve who to pay and help check them.
- Sending tokens by handle is part of Quidli Connect and is set up separately, with the user's own Connect account and API key. Point them to https://connect.quid.li and to the documentation at https://github.com/Quidli/connect-mcp#readme.

Do not ask for an API key, do not write one into a file, and do not walk the user through installing another plugin. Give the two links and leave the choice to them.

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| No Quidli tools | The connector is not connected yet. It is listed on the plugin's Connectors tab. |
| "Tool not found" for a send, balance or profile tool | Expected. Those tools are not part of this read-only plugin. |
| Two sets of Connect tools | The user also has the full Connect server configured. Both work; the read tools return the same answers on either. |
