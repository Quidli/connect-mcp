# Quidli Connect MCP

[![npm version](https://img.shields.io/npm/v/@quidli/connect-mcp.svg)](https://www.npmjs.com/package/@quidli/connect-mcp)
[![npm downloads](https://img.shields.io/npm/dw/@quidli/connect-mcp.svg)](https://www.npmjs.com/package/@quidli/connect-mcp)
[![license](https://img.shields.io/npm/l/@quidli/connect-mcp.svg)](./LICENSE)

Open payments for multiplayer agents, powered by onchain reputation. Resolve a social handle to a wallet, check its onchain reputation, and send tokens from Cursor, Claude Desktop, Claude Code, Gemini CLI, Codex, Google Antigravity, or any MCP-compatible client.

Multiplayer means parties who don't already know each other — an agent paying a person, or another agent, with no prior relationship and no account to fall back on. Connect is how it verifies who it's dealing with before sending anything.

Public repository: [github.com/Quidli/connect-mcp](https://github.com/Quidli/connect-mcp)

Not using MCP? Everything here is also available over plain HTTP — see [REST API](#rest-api).

## Try it in one command

No API key required. Pick either route — both expose the same tools.

### Run it from npm

**Claude Code:**

```bash
claude mcp add quidli -- npx -y @quidli/connect-mcp
```

**Cursor, Claude Desktop, or any other MCP client** — add this to your MCP config:

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "npx",
      "args": ["-y", "@quidli/connect-mcp"]
    }
  }
}
```

Runs on your machine (Node.js 20+), so keys and wallet credentials stay local, and `npx` picks up each new release automatically.

### Or use the hosted URL

**Claude Code:**

```bash
claude mcp add --transport http quidli https://mcp.connect.quid.li/
```

**Cursor:** [Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=quidli-connect&config=eyJ1cmwiOiJodHRwczovL21jcC5jb25uZWN0LnF1aWQubGkifQ==) (or paste that link into **Settings → MCP → Add new MCP server**)

**Claude Desktop:** **Settings → Connectors → Add custom connector**, URL `https://mcp.connect.quid.li`

**Gemini CLI:**

```bash
gemini mcp add -s user -t http quidli https://mcp.connect.quid.li/
```

**Codex:**

```bash
codex mcp add quidli --url https://mcp.connect.quid.li/
```

**Google Antigravity:** add `https://mcp.connect.quid.li` to `mcp_config.json` — [setup below](#google-antigravity).

See [Choose how to connect](#choose-how-to-connect) below for API keys, x402 wallet pay-per-call, and full config snippets.

Then ask your agent:

> Resolve the GitHub handle `justinquidli` to a wallet.

<!-- connect-example:start
{"tool": "connect_lookup", "arguments": {"recipients": [{"type": "github", "username": "justinquidli"}]}, "assert": {"status": "^completed$", "results.0.type": "^github$", "results.0.value": "^justinquidli$", "results.0.ethWalletAddress": "^0x[0-9a-fA-F]{40}$", "results.0.solWalletAddress": "^[1-9A-HJ-NP-Za-km-z]{32,44}$"}}
-->
```json
{
  "status": "completed",
  "results": [
    {
      "type": "github",
      "value": "justinquidli",
      "ethWalletAddress": "0x07De92Ce6474D718c80e696516bf0bE53290fF5E",
      "solWalletAddress": "8vo1awED98mwqDa4qR9JyMsk7qJYiwnTSG4EnXGyWXRh"
    }
  ]
}
```
<!-- connect-example:end -->

Resolves across GitHub, X, Telegram, Discord, LinkedIn, Farcaster, ATProto (Bluesky or any PDS), Lens, email, and phone, and generates a wallet for people who have never used Quidli. Recipients without a custom app UI can sign in with that handle at [wallet.quidli.xyz](https://wallet.quidli.xyz) (our free companion interface) to view balances, inspect NFTs, and transfer funds out, or manage handle routing and keys at [connect.quidli.xyz](https://connect.quidli.xyz).

Then score what you find: `connect_scores_batch` returns onchain reputation for a batch of identities.

Lookup, scores, trust reads, and price run without a key under a shared anonymous quota. Add a [Connect API key](https://connect.quidli.xyz) for higher limits, your own profile (`connect_me`), and payouts from your Agent wallet (`connect_drop`).

---

## Choose how to connect


|                 | **Hosted** (`mcp.connect.quid.li`)                                                   | **Local** (`npx @quidli/connect-mcp`)                                                      |
| --------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| **Setup**       | Add a URL in MCP settings                                                            | Run a local process via `npx`                                                              |
| **Auth**        | Optional API key. Without a key: lookup/scores/trust reads under a shared anonymous quota; price/chains are public | API key, x402 pay-per-call, or none for lookup/scores                                |
| **Pros**        | No install; try without a key; always on Quidli infrastructure                       | Wallet private key never leaves your machine; pay per call with USDC instead of an API key; always runs the latest release |
| **Cons**        | Anonymous traffic shares a global rate limit; no pay-per-call billing                | Requires Node.js 20+                                                                       |
| **Limitations** | Cannot use x402 / wallet auth — do **not** send a private key to the hosted endpoint | x402 mode needs USDC on Base (mainnet `8453`); `connect_drop` requires an API key          |


Get a Connect API key on the [Developers page](https://connect.quidli.xyz/developers). The key gives higher limits and `connect_me`. To send, also turn on **Payments** and fund your Agent wallet: see [Before you send](#before-you-send).

---

## Hosted

Zero local setup. Lookup, scores, and price work without an API key (shared anonymous quota). Add a key for higher limits, your profile (`connect_me`), and payouts.

Send the key as the `x-api-key` header, or as `Authorization: Bearer <key>` for clients that only offer a bearer token. If both are sent, `x-api-key` wins.

### Claude Code

```bash
claude mcp add --transport http quidli https://mcp.connect.quid.li/ --header "x-api-key: <your-connect-api-key>"
```

### Cursor

**If you already have other MCP servers:** skip the deeplink and [add manually](#cursor-manual) — the one-click install can overwrite your entire `mcp.json` in some Cursor versions.

[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=quidli-connect&config=eyJ1cmwiOiJodHRwczovL21jcC5jb25uZWN0LnF1aWQubGkifQ==)

Or paste into **Cursor Settings → MCP → Add new MCP server**:

```
cursor://anysphere.cursor-deeplink/mcp/install?name=quidli-connect&config=eyJ1cmwiOiJodHRwczovL21jcC5jb25uZWN0LnF1aWQubGkifQ==
```

#### Add manually {#cursor-manual}

Merge this into `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project) under `mcpServers` — do not replace your existing entries:

```json
"quidli-connect": {
  "url": "https://mcp.connect.quid.li"
}
```

Optional: higher limits and payouts:

```json
"quidli-connect": {
  "url": "https://mcp.connect.quid.li",
  "headers": {
    "x-api-key": "<your-connect-api-key>"
  }
}
```

### Claude Desktop

1. Open **Claude → Settings → Connectors** (or **Settings → Developer → Edit Config** on older versions).
2. Add a custom MCP connector with URL `https://mcp.connect.quid.li`. Optionally set header `x-api-key: <your-connect-api-key>`.

Or merge this into your config file and restart Claude:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "quidli-connect": {
      "url": "https://mcp.connect.quid.li"
    }
  }
}
```

If your Claude version does not support remote `url` connectors, use the local bridge instead (still hosted API, runs a small local helper):

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote@latest",
        "--http",
        "https://mcp.connect.quid.li"
      ]
    }
  }
}
```

Requires **Node.js 20+** for the bridge. Restart Claude Desktop after saving. You should see a hammer icon in the chat input when tools are available.

Without a key, `initialize` / `tools/list` always succeed. Anonymous `tools/call` share a global quota (HTTP **429** when exceeded — get a key for higher limits). Placeholder keys still return **401**.

### Gemini CLI

```bash
gemini mcp add -s user -t http -H "x-api-key: <your-connect-api-key>" quidli https://mcp.connect.quid.li/
```

Gemini CLI asks before each tool call, which is a useful check on sends. Headless runs (`gemini -p`) can't ask, so they need `--approval-mode yolo`, plus `GEMINI_CLI_TRUST_WORKSPACE=true` outside a trusted folder. That approves every call, sends included, so only use it where that's intended.

### Codex

```bash
export QUIDLI_KEY=<your-connect-api-key>
codex mcp add quidli --url https://mcp.connect.quid.li/ --bearer-token-env-var QUIDLI_KEY
```

Codex sends the value of that environment variable as a bearer token, so the key stays out of its config file.

### Google Antigravity

The Antigravity App, IDE, and CLI share one MCP config. Open it from:

- **App:** **Customizations → Installed → MCP Servers → Add MCP Server**
- **IDE:** **... → MCP Servers → Manage MCP Servers → View raw config**
- **CLI:** `/mcp`

Or edit `~/.gemini/config/mcp_config.json` (global) or `<workspace>/.agents/mcp_config.json` (project) directly. Merge this under `mcpServers` — do not replace your existing entries:

```json
"quidli-connect": {
  "url": "https://mcp.connect.quid.li"
}
```

Optional: higher limits and payouts:

```json
"quidli-connect": {
  "url": "https://mcp.connect.quid.li",
  "headers": {
    "x-api-key": "<your-connect-api-key>"
  }
}
```

Antigravity connects over Streamable HTTP; legacy HTTP+SSE is not supported. To run the server locally instead, see [Local (stdio)](#local-stdio).

This repository also ships a drop-in Antigravity plugin bundle under [`plugins/antigravity/`](./plugins/antigravity/) (`plugin.json`, `mcp_config.json`, `assets/logo.png`, `skills/quidli-connect/SKILL.md`, and a clean Overview `README.md`). Copy `plugins/antigravity` into `~/.gemini/config/plugins/quidli-connect` (global) or `<workspace>/.agents/plugins/quidli-connect` (project) to install the MCP config and workflow skill together.

---

### Grok

1. Go to [grok.com/connectors](https://grok.com/connectors) and select **Custom**.
2. Enter the server URL: `https://mcp.connect.quid.li`

This gives Grok access to the anonymous-tier tools -- lookup, scores, and price -- under the shared quota.

**Current limitation:** Grok's custom connector UI does not currently support attaching an API key or custom header. That means `connect_me`, `connect_drop`, and `connect_drop_balance` (all **API key only**) are not usable through Grok yet -- calls to them will return an unauthorized error. This isn't a `connect-mcp` limitation; it's Grok's custom-connector setup not exposing an auth field at this time.

---

## Smithery

If you already use [Smithery](https://smithery.ai/servers/quidli/connect), it will handle auth and sessions for you. Requires a Smithery account.

```bash
npx smithery login
npx smithery mcp add quidli/connect
```

---

## Local (stdio)

Best if you want pay-per-call with a wallet, or prefer credentials in a local env file.

Requires **Node.js 20+**.

Every client here takes the same `mcpServers` block. Find your client's config file below, then merge in one of the [config blocks](#config-blocks).

### Cursor

Add the block to `.cursor/mcp.json` (project) or your global MCP settings.

### Claude Desktop

1. Open **Claude → Settings → Developer → Edit Config** (enable Developer mode first if you do not see it).
2. Merge the block into `mcpServers` in:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

3. Restart Claude Desktop.

Or pack [`plugins/claude-desktop/`](./plugins/claude-desktop/) with `npx -y @anthropic-ai/mcpb pack` and install the `.mcpb` bundle under **Settings → Extensions → Advanced settings → Install Extension...** for a branded card with a built-in `Connect API Key` field.

Or install the Claude plugin from [`plugins/claude/`](./plugins/claude/), which pairs the hosted connector with five workflow skills (lookup, reputation, trust, send and setup). In Claude Code run `/plugin install quidli-connect --marketplace Quidli/connect-mcp`; in Claude, upload a zip of the folder under **Customize → Plugins**. The plugin's connector is keyless, so payouts still need a server configured with your API key as shown above.

### Google Antigravity

Merge the block into `mcpServers` in `~/.gemini/config/mcp_config.json` (global) or `<workspace>/.agents/mcp_config.json` (project). The App, IDE, and CLI all read that file; [Google Antigravity](#google-antigravity) above shows how to open it from each.

### Config blocks

#### Option A — API key

Same billing model as hosted; credentials stay on your machine.

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "npx",
      "args": ["-y", "@quidli/connect-mcp"],
      "env": {
        "CONNECT_API_KEY": "<your-connect-api-key>",
        "CONNECT_API_BASE_URL": "https://api.connect.quid.li"
      }
    }
  }
}
```

#### Option B — x402 pay-per-call (wallet)

No API key. Authenticated calls pay automatically when the API returns HTTP 402. Your wallet private key is only read by the local process.

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "npx",
      "args": ["-y", "@quidli/connect-mcp"],
      "env": {
        "EVM_PRIVATE_KEY": "0x<wallet-with-usdc-on-base>",
        "CONNECT_API_BASE_URL": "https://api.connect.quid.li",
        "CONNECT_X402_EVM_NETWORK": "8453"
      }
    }
  }
}
```

Use `84532` for Base Sepolia when pointing at a staging API.

#### Option C — no credentials (lookup / scores)

The MCP process starts without `CONNECT_API_KEY` or `EVM_PRIVATE_KEY`. `connect_lookup`, `connect_scores_*`, `connect_get_price`, and `connect_get_chains` call the API without auth. That succeeds when x402 is disabled (price `0`, typical for local). On production with x402 enabled, those tools return HTTP 402 until you set a key or wallet.

`connect_me`, `connect_drop`, and `connect_drop_balance` still require `CONNECT_API_KEY`.

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "npx",
      "args": ["-y", "@quidli/connect-mcp"],
      "env": {
        "CONNECT_API_BASE_URL": "http://127.0.0.1:3011"
      }
    }
  }
}
```

If both `CONNECT_API_KEY` and `EVM_PRIVATE_KEY` are set, the API key is used.

Credentials are optional in local mode. Without either variable, lookup/scores still work when the API does not charge x402. `connect_me`, the payout tools and trust writes require `CONNECT_API_KEY`.

---

## Troubleshooting

### `npx` hangs with no output when run from a background service

If you're launching `@quidli/connect-mcp` via `npx` from inside a background
process manager -- a macOS `launchd` agent, a systemd unit, a supervisor, or
any client config running without a normal interactive shell -- it can hang
**indefinitely with zero output and no error**. This isn't a crash; `npx` is
stuck resolving `PATH` in an environment that doesn't provide the same shell
initialization an interactive terminal gets.

**Workaround:** if you have [Bun](https://bun.sh) installed, use `bunx`
instead of `npx`. It performs the same job -- running the package without a
local install -- but doesn't hit this hang in restricted-`PATH` environments.

```json
{
  "mcpServers": {
    "quidli-connect": {
      "command": "bunx",
      "args": ["-y", "@quidli/connect-mcp"],
      "env": {
        "CONNECT_API_KEY": "your-api-key"
      }
    }
  }
}
```

If you're spawning the process yourself (rather than through a client's MCP
config) and want to be resilient to `bunx` not being on `PATH` either,
resolve it by absolute path first:

```ts
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BUNX_PATH = (() => {
  const candidate = join(homedir(), ".bun", "bin", "bunx");
  return existsSync(candidate) ? candidate : "bunx";
})();

const proc = spawn(BUNX_PATH, ["-y", "@quidli/connect-mcp"], {
  stdio: ["pipe", "pipe", "pipe"],
});
```

This isn't a general claim that Bun is better than npm -- it's a targeted fix
for one specific, reproducible failure mode when `npx` is spawned outside an
interactive shell.

### `Unauthorized: API key missing`

A tool call returns `Unauthorized: API key missing` even though you set a key. The key didn't reach Connect: it was sent in a header Connect doesn't read, or your client has no header field (Grok). Send it as `x-api-key: <your-connect-api-key>` or `Authorization: Bearer <your-connect-api-key>`.

### Wrong environment variable name for the API key

Double-check you're setting `CONNECT_API_KEY`, not `API_KEY` -- the server
only reads `CONNECT_API_KEY`, and a mismatch here fails silently: your calls
will run in anonymous/unauthenticated mode instead of erroring, which can
look like a working-but-oddly-limited connection rather than a config
mistake.

## Tested clients

Tested end to end on 2026-11-25 unless noted: `connect_lookup`, plus a real 0.01 USDC `connect_drop` on Base.

| Client | Lookup | Send | Notes |
| ------ | ------ | ---- | ----- |
| Claude Code / Claude Desktop | Yes | Yes | |
| Cursor | | | Not retested |
| Gemini CLI (0.71) | Yes | Yes | Asks before each tool call |
| Codex (0.172) | Yes | Yes | Tested with the key in `env_http_headers`, before bearer tokens were accepted |
| Grok | Yes | No | Lookup only, no header field |
| Google Antigravity (Gemini 4) | Yes | Yes | Tested 2026-12-10 with a real 0.01 USDC `connect_drop` on Monad (tx `0x0560d4dc...fa6b6`). Also ran `connect_me`, `connect_get_chains`, `connect_drop_balance`, `connect_lookup` (Telegram username) and `connect_lookup_exposed` (email and Telegram) |

## Supported chains

`connect_get_chains` (REST: `GET /chains`) is the source of truth and needs no key. As of 2026-11-24 it lists these mainnets, each with `lookup` and `drop` enabled:

| Chain | Chain ID | Native token |
| ----- | -------- | ------------ |
| Ethereum | 1 | ETH |
| Base | 8453 | ETH |
| Polygon | 137 | POL |
| OP Mainnet | 10 | ETH |
| Arbitrum One | 42161 | ETH |
| Avalanche | 43114 | AVAX |
| World Chain | 480 | ETH |
| Monad | 143 | MON |
| Arc | 5042 | USDC |
| Celo | 42220 | CELO |
| Robinhood Chain | 4663 | ETH |
| Solana | 1399811149 | SOL |

World Chain Sepolia (`4801`) is also listed, as a testnet.

- Social handles resolve on every chain: EVM chains pay the recipient's `ethWalletAddress`, Solana pays their `solWalletAddress`.
- `connect_drop` sends native tokens when `tokenContract` is omitted. For an ERC-20 or SPL token you pass its contract address or mint.
- **On Arc (`5042`) the native token is USDC**, not ETH. Omitting `tokenContract` there sends USDC.
- **Balance coverage depends on the chain.** `connect_drop_balance` returns the native balance everywhere. ERC-20 balances come from a per-chain provider: Moralis on Monad and Base, Blockscout on Robinhood Chain, and other chains may return only native plus featured tokens. Zero balances are omitted, spam tokens can appear, and a token the provider doesn't index can be missing. If you know its contract address you can still send it by passing `tokenContract`.

## REST API

Every MCP tool is a thin wrapper over the Connect API, so you can call it directly from a bot, a backend or a script — no MCP client needed.

- Docs: [docs.quidli.xyz](https://docs.quidli.xyz)
- Base URL: `https://api.connect.quid.li`
- Interactive reference: [docs.quidli.xyz/api/](https://docs.quidli.xyz/api/)
- OpenAPI spec: [api.connect.quid.li/openapi.json](https://api.connect.quid.li/openapi.json)

Resolve a handle to a wallet:

```bash
curl -X POST https://api.connect.quid.li/lookup \
  -H "content-type: application/json" \
  -d '{"recipients":[{"type":"github","username":"justinquidli"}]}'
```

That call works without a key. Add an `x-api-key` header with your [Connect API key](https://connect.quidli.xyz) for higher limits and to send tokens (`POST /drop`).

| REST endpoint | MCP tool |
| ------------- | -------- |
| `POST /lookup` | `connect_lookup` |
| `POST /scores` | `connect_scores_batch` |
| `GET /chains` | `connect_get_chains` |
| `GET /price` | `connect_get_price` |
| `GET /drop/balance` | `connect_drop_balance` |
| `POST /drop` | `connect_drop` |

The trust endpoints (`/trust`, `/trust/check`, `/trust/graph/...`) are in the reference.

## Tools


| Tool                         | What it does                                              |
| ---------------------------- | --------------------------------------------------------- |
| `connect_get_price`          | List reference prices (no auth)                           |
| `connect_get_chains`         | List supported chains and feature compatibility (no auth) |
| `connect_lookup`             | Resolve social identities to EVM and SOL wallet addresses |
| `connect_lookup_exposed`     | List platforms a recipient has exposed on Connect         |
| `connect_scores_batch`       | Batch scores for accounts or usernames                    |
| `connect_scores_by_account`  | Scores for one linked account                             |
| `connect_scores_by_username` | Scores by Connect username                                |
| `connect_me`                 | API key owner profile, scores, and linked accounts — **API key only** |
| `connect_drop`               | Send tokens or NFTs from your Agent wallet (EVM batch, Solana SOL/SPL, or ERC-721/ERC-1155 NFTs); accepts `trustFilter` to gate recipients by trust graph — **API key only** |
| `connect_drop_balance`       | Agent wallet balances on a chain — **API key only**. Token coverage varies by chain, see [Supported chains](#supported-chains) |
| `connect_trust_create`       | Create one or more on-chain trust attestations in one EAS transaction (Base) — **API key only** |
| `connect_trust_check`        | Check whether identities sit in a trust graph at depth 1 |
| `connect_trust_graph`        | List outgoing/incoming trust edges for an identity |
| `connect_trust_revoke`       | Revoke active trust attestations by target — **API key only** |


Ask your client to use these tools when you need Connect data or actions.

## Before you send

`connect_drop` and the trust writes spend from your **Agent wallet**, the outgoing wallet Connect keeps for your API key and agents. Your Personal EVM and Personal Solana wallets are where you receive, and they are not touched. On Solana the Personal and Agent wallet share the same address.

Set it up once:

1. Create an API key on the [Developers page](https://connect.quidli.xyz/developers).
2. On the [Agents page](https://connect.quidli.xyz/agents), turn on **Payments**.
3. Fund the Agent wallet with **Add funds** on the same page: the tokens you send plus native gas on that chain. Solana SPL payouts also need about 0.002 SOL per new token account.
4. For trust writes (`connect_trust_create`, `connect_trust_revoke`), also turn on **Trust** and keep some ETH on Base in the Agent wallet for gas.

Chains that don't use the Payments signer need an onchain rule instead: add one for that chain under **Onchain rules** on the Agents page (an EIP-7702 delegation). `connect_get_chains` lists which chains accept a drop.

If something is missing, the API says what to turn on:

| Error | Fix |
| ----- | --- |
| `Payments are off for this wallet. Turn on Payments at …` | Turn on **Payments** |
| `No active delegation on chainId N. Add an onchain rule for this chain at …` | Add an onchain rule for that chain |
| `Trust attestations are disabled. Turn on Trust at …` | Turn on **Trust** |
| `Insufficient funds` | Add tokens or gas to the Agent wallet |

## Sending NFTs

`connect_drop` sends ERC-721 and ERC-1155 tokens on EVM chains, in the same
call shape as a token send. Set `tokenStandard` and put the ids on the
recipients.

### One NFT per recipient (ERC-721)

Set `tokenStandard` to `erc721`, `tokenContract` to the collection, and
`tokenId` on every recipient. Do not pass an amount. Connect issues one
`safeTransferFrom` per NFT.

```json
{
  "chainId": 8453,
  "tokenStandard": "erc721",
  "tokenContract": "0xYourCollection",
  "recipients": [
    { "type": "farcaster", "username": "alice", "tokenId": "1" },
    { "type": "twitter", "username": "bob", "tokenId": "2" }
  ]
}
```

### Quantities of one id (ERC-1155)

Set `tokenStandard` to `erc1155`, and give every recipient both `tokenId` and
`tokenAmount` (at least 1). The same id can go to several recipients.

```json
{
  "chainId": 8453,
  "tokenStandard": "erc1155",
  "tokenContract": "0xYourContract",
  "recipients": [
    { "type": "farcaster", "username": "alice", "tokenId": "7", "tokenAmount": "3" },
    { "type": "github", "username": "bob", "tokenId": "7", "tokenAmount": "1" }
  ]
}
```

Notes:

- `tokenId` and `tokenAmount` are decimal integer strings, like the amounts on
  a token send.
- Omit `tokenStandard` entirely for native, ERC-20 and SPL sends. Nothing about
  those changes.
- An EIP-7702 delegation signed before the matching standard has to be replaced
  first. An Agent wallet enrolled under the previous Privy policy has to turn
  **Payments** off and on again on the [Agents page](https://connect.quidli.xyz/agents),
  which re-adds the Payments signer under the current policy.
- NFT sends are **API key only**, and `connect_get_chains` remains the source of
  truth for which chains accept a drop.

## Trust graph

Connect writes trust attestations on Base via EAS. An attestation is
unidirectional — you vouch for someone — and anyone can verify it without
asking Connect, because it lives onchain rather than in a Quidli database.

### Vouch for people

`connect_trust_create` takes up to 50 identities and attests them in a single
transaction, so gas is paid once rather than per person. `level` (1–100),
`context` and `expiresIn` apply to every entry in the batch.

```json
{
  "to": [
    { "type": "github",    "username": "alice" },
    { "type": "farcaster", "username": "bob"   },
    { "type": "wallet",    "id": "0x1234..."   }
  ],
  "level": 80,
  "context": "team:quidli"
}
```

Identical active attestations are returned without submitting a new
transaction. Recipients still being provisioned come back as `processing`
while the rest are attested.

Requires an API key, **Trust** turned on at
[connect.quidli.xyz/agents](https://connect.quidli.xyz/agents), and ETH on Base in
the Agent wallet for gas when a new attestation is submitted.

### Pay only people you trust

`connect_drop` accepts a `trustFilter` that keeps recipients inside the
sender's trust graph:

```json
{ "trustFilter": { "mode": "skip", "context": "team:quidli" } }
```

`require` fails the drop if any recipient is outside the graph; `skip` pays
the ones inside it and drops the others. Omit `context` to match any context.

### Read and revoke

`connect_trust_check` reports whether identities sit in a trust graph at
depth 1. `connect_trust_graph` lists outgoing or incoming edges for an
identity. `connect_trust_revoke` revokes active attestations to a target,
optionally scoped by context.

## Contributing

This repository is a read-only mirror, regenerated on every release — changes
committed here are overwritten. Please open an issue rather than a pull request.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## Listed on

[![Glama](https://glama.ai/mcp/servers/Quidli/connect-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Quidli/connect-mcp)
