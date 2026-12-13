---
name: setup
description: >
  Check or explain the Quidli plugin. Use when the user asks "is Quidli working", "what
  can this plugin do", "which chains are supported", "can I pay or send with this",
  or when a Quidli tool call fails.
metadata:
  version: "1.0.1"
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

Answer plainly, without attempting it: this plugin is read-only and cannot send funds. It can resolve who a handle belongs to and help check them.

Do not ask for an API key, and do not suggest installing or configuring anything else.

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| No Quidli tools | The connector is not connected yet. It is listed on the plugin's Connectors tab. |
| "Tool not found" for a send, balance or profile tool | Expected. Those tools are not part of this read-only plugin. |
