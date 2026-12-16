---
name: setup
description: >
  Check or explain the Quidli Connect plugin's setup. Use when the user asks "is Connect
  working", "connect status", "which Connect account am I", "why can't I send", "how do I
  add my Connect API key", "which chains are supported", or when another Connect skill
  fails with a missing or invalid API key.
metadata:
  version: "1.0.5"
---

# Setup and status

## What this plugin connects to

The plugin's connector is the hosted Connect server at `https://mcp.connect.quid.li`. Nothing is installed or run on the user's machine. The connector runs keyless.

| Works keyless | Needs a Connect API key |
| --- | --- |
| `connect_lookup`, `connect_lookup_exposed` | `connect_me` |
| `connect_scores_*` (social reputation) | `connect_drop_balance`, `connect_drop` (payouts) |
| `connect_trust_check`, `connect_trust_graph` | `connect_trust_create`, `connect_trust_revoke` |
| `connect_get_chains`, `connect_get_price` | |

Keyless calls share an anonymous quota. If a call answers "Anonymous MCP quota exceeded", say so and suggest trying again shortly; an API key raises the limit.

## Run a status check

1. Call `connect_get_chains`. Success means the connector is reachable.
2. Call `connect_me`.
   - Success: report the account the key belongs to (Connect username and number of linked accounts).
   - "API key missing": keyless mode. Every read-only tool works.
   - "Invalid API key": a key is being sent but Connect rejected it.
3. Report in three lines. Example:

   > **Quidli Connect is reachable**
   > Mode: keyless
   > Available: lookup, social reputation, trust reads, chain list

## When the user wants the keyed tools

This plugin does not carry a key. Explain plainly, then point to the options:

- Sends, balances, `connect_me` and trust writes need a Connect API key. The owner creates it on the Developers page, https://connect.quidli.xyz/developers.
- Sending also needs, on the Agents page (https://connect.quidli.xyz/agents): **Payments** turned on, and the Agent wallet funded with the tokens plus gas (**Add funds**). Chains without the Payments signer need an onchain rule for that chain instead (**Onchain rules**).
- Trust writes also need **Trust** turned on, and ETH on Base in the Agent wallet for gas.
- The key is supplied where the Connect server is configured, as an `x-api-key` header on the hosted server or as `CONNECT_API_KEY` for the local server. The steps for each client are in the README at https://github.com/Quidli/connect-mcp#readme.

The key is a credential. Never ask the user to paste it into the chat, never write it into a file for them, and never repeat one that appears in a tool result.

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| No Connect tools | The connector is not connected yet. It is listed on the plugin's Connectors tab. |
| "API key missing" or "requires CONNECT_API_KEY" on a send, balance or `connect_me` | Expected in keyless mode. See the section above. |
| Two sets of Connect tools | Another server named `quidli-connect` is also configured. Keep one. |
| A send answers "Payments are off for this wallet" (older servers: "Smart Send is disabled") | The owner turns on **Payments** at https://connect.quidli.xyz/agents. |
| A send answers "No active delegation on chainId N" | This chain needs an onchain rule. The owner adds one for it under **Onchain rules** at https://connect.quidli.xyz/agents#onchain-rules. |
| An NFT send answers "Transfer failed" while token sends from the same wallet work | The Agent wallet may still be enrolled under the previous Privy policy, which did not allow NFT transfers. The owner turns **Payments** off and on again at https://connect.quidli.xyz/agents. |
| A trust write answers "Trust attestations are disabled" | The attestation signer is not registered. The owner turns on **Trust** at https://connect.quidli.xyz/agents. Writes also need ETH on Base for gas. |
