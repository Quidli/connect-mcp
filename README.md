# Quidli Connect MCP

[![npm version](https://img.shields.io/npm/v/@quidli/connect-mcp.svg)](https://www.npmjs.com/package/@quidli/connect-mcp)
[![npm downloads](https://img.shields.io/npm/dw/@quidli/connect-mcp.svg)](https://www.npmjs.com/package/@quidli/connect-mcp)
[![license](https://img.shields.io/npm/l/@quidli/connect-mcp.svg)](./LICENSE)

Open agentic payments built on social identity. Give AI agents scoped **Limits** and **Onchain rules** to resolve any social handle or onchain name (`.eth`, `.base.eth`, `.sol`) to an EVM or Solana wallet (no recipient signup), check social reputation and EAS trust graphs, and send any token (native, ERC-20, SPL) or NFT (ERC-721, ERC-1155) across 12 chains from Claude, Cursor, Gemini CLI, Codex, Google Antigravity, or any MCP client.

[Website](https://quidli.xyz) · [Connect App & API Keys](https://connect.quidli.xyz/developers) · [Docs](https://docs.quidli.xyz) · [LLM Index](https://docs.quidli.xyz/llms.txt) · [Companion Wallet](https://wallet.quidli.xyz) · [GitHub Action](https://github.com/Quidli/connect-payout-action) · [GitHub](https://github.com/Quidli/connect-mcp)

Not using MCP? Every tool wraps the plain HTTP [REST API](#tools-and-rest-api) at `https://api.connect.quid.li`, or automate merged GitHub PR payouts with [Quidli/connect-payout-action](https://github.com/Quidli/connect-payout-action).

---

## Quick start

Lookup, social reputation, trust reads, chains, and prices work **without an API key** under a shared anonymous quota. Add a scoped [Connect API key](https://connect.quidli.xyz/developers) (with optional **Limits**) for higher quotas, your profile (`connect_me`), trust writes, and payouts (`connect_drop`).

| Mode | Endpoint / Command | Auth options | Best for |
| --- | --- | --- | --- |
| **Hosted (Streamable HTTP)** | `https://mcp.connect.quid.li` | None (shared quota) or `x-api-key` / `Authorization: Bearer` | Zero install, instant setup |
| **Local (stdio)** | `npx -y @quidli/connect-mcp` (Node 20+) | `CONNECT_API_KEY`, x402 wallet (`EVM_PRIVATE_KEY`), or none | Local secrets, x402 pay-per-call |

### Client setup

Add the optional `x-api-key` header (or `CONNECT_API_KEY` env var in stdio mode) when you want higher limits, `connect_me`, payouts, or trust writes. If both `x-api-key` and `Authorization: Bearer` are sent, `x-api-key` wins.

**Claude Code**

```bash
# Hosted (omit --header for keyless read access)
claude mcp add --transport http quidli https://mcp.connect.quid.li/ --header "x-api-key: <your-connect-api-key>"

# Or local stdio
claude mcp add quidli -- npx -y @quidli/connect-mcp
```

**Cursor**

Merge into `~/.cursor/mcp.json` or `.cursor/mcp.json` under `mcpServers` (or use the one-click [Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=quidli-connect&config=eyJ1cmwiOiJodHRwczovL21jcC5jb25uZWN0LnF1aWQubGkifQ==) keyless deeplink if you have no existing MCP entries):

```json
"quidli-connect": {
  "url": "https://mcp.connect.quid.li",
  "headers": {
    "x-api-key": "<your-connect-api-key>"
  }
}
```

**Claude Desktop**

Open **Settings -> Connectors -> Add custom connector** with URL `https://mcp.connect.quid.li` (optional header `x-api-key`). For older versions without remote URLs, run `npx -y mcp-remote@latest --http https://mcp.connect.quid.li`, or install the local bundle under [`plugins/claude-desktop/`](./plugins/claude-desktop/). For Claude workflow skills (lookup, reputation, trust, send, setup), install [`plugins/claude/`](./plugins/claude/) (`/plugin install quidli-connect --marketplace Quidli/connect-mcp`).

**Gemini CLI**

```bash
gemini mcp add -s user -t http -H "x-api-key: <your-connect-api-key>" quidli https://mcp.connect.quid.li/
```

Interactive runs ask before each tool call. Headless runs (`gemini -p`) require `--approval-mode yolo` (approves every call, including sends; use only where intended).

**Codex**

```bash
export QUIDLI_KEY=<your-connect-api-key>
codex mcp add quidli --url https://mcp.connect.quid.li/ --bearer-token-env-var QUIDLI_KEY
```

**Google Antigravity**

Merge `"quidli-connect"` (same JSON block as Cursor) into `~/.gemini/config/mcp_config.json` (global) or `<workspace>/.agents/mcp_config.json` (project), or copy the drop-in plugin bundle [`plugins/antigravity/`](./plugins/antigravity/) into `~/.gemini/config/plugins/quidli-connect`.

**Smithery & Grok**

- **Smithery:** `npx smithery login && npx smithery mcp add quidli/connect` ([listing](https://smithery.ai/servers/quidli/connect)).
- **Grok:** Add `https://mcp.connect.quid.li` as a Custom connector at [grok.com/connectors](https://grok.com/connectors). Grok's connector UI does not support custom auth headers yet, so only keyless tools (lookup, social reputation, trust reads, price, chains) work there.

Building an agent in code (Vercel AI SDK, OpenAI Agents SDK)? See [Use from code](https://docs.quidli.xyz/guides/mcp/#use-from-code).

### Verify with a lookup

Ask your agent: *"Resolve the GitHub handle `justinquidli` to a wallet."*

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

Resolves GitHub, X, Twitch, Telegram, Discord, LinkedIn, Farcaster, ATProto (Bluesky or any PDS), Lens, Slack, email, phone, and onchain names (ENS `.eth`, Basenames `.base.eth`, Solana `.sol` / `.sns` via `type: "wallet"`), provisioning a wallet automatically for anyone new to Quidli. Recipients without a custom app UI can sign in with that handle at [wallet.quidli.xyz](https://wallet.quidli.xyz) (our free companion wallet) to view balances, inspect NFTs, and transfer tokens, or manage handle routing and keys at [connect.quidli.xyz](https://connect.quidli.xyz).

---

## Local stdio & x402 pay-per-call

Run locally with Node.js 20+ to keep credentials on your machine or pay per call via x402 (never send private keys to the hosted endpoint):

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

- **x402 pay-per-call (no API key):** Replace `CONNECT_API_KEY` with `"EVM_PRIVATE_KEY": "0x<wallet-with-usdc-on-base>"` and `"CONNECT_X402_EVM_NETWORK": "8453"` (`84532` for Base Sepolia). Pays automatically on HTTP `402` for lookup, reputation, and trust-read calls. `connect_me`, `connect_drop`, `connect_drop_balance`, `connect_drop_status`, and trust writes still require `CONNECT_API_KEY`.
- **Keyless local:** Omit both variables to call public endpoints or a local API with x402 disabled. If both are set, `CONNECT_API_KEY` takes precedence.

---

## Tools and REST API

REST base URL: `https://api.connect.quid.li` · Interactive docs: [docs.quidli.xyz/api/](https://docs.quidli.xyz/api/) · OpenAPI spec: [api.connect.quid.li/openapi.json](https://api.connect.quid.li/openapi.json)

Direct REST calls to `https://api.connect.quid.li` pass API keys in the `x-api-key` header only (`Authorization: Bearer` on the REST API is for Privy session tokens; Bearer API keys are supported on the hosted MCP server at `https://mcp.connect.quid.li`).

| MCP Tool | REST Endpoint | Auth | What it does |
| --- | --- | --- | --- |
| `connect_get_chains` | `GET /chains` | Public | List supported chains and feature flags (`lookup`, `drop`) |
| `connect_get_price` | `GET /price` | Public | List x402 reference prices |
| `connect_lookup` | `POST /lookup` | Keyless / Key / x402 | Resolve social handles and onchain names (`.eth`, `.base.eth`, `.sol`/`.sns`) to EVM and Solana wallets (provisions new social handles) |
| `connect_lookup_exposed` | `POST /lookup/exposed` | Keyless / Key / x402 | Inspect publicly exposed accounts without provisioning wallets |
| `connect_scores_batch` | `POST /scores` | Keyless / Key / x402 | Batch social reputation for multiple accounts or usernames |
| `connect_scores_by_account` | `GET /scores/:platform/:id` | Keyless / Key / x402 | Social reputation for one linked account |
| `connect_scores_by_username` | `GET /scores/u/:username` | Keyless / Key / x402 | Social reputation by Connect username |
| `connect_trust_check` | `POST /trust/check` | Keyless / Key / x402 | Check whether identities sit in a trust graph at depth 1 |
| `connect_trust_graph` | `GET /trust/graph/:platform/:id` | Keyless / Key / x402 | List incoming and outgoing EAS trust edges |
| `connect_me` | `GET /account/me` | **API key only** | API key owner profile, reputation, and linked accounts |
| `connect_drop_balance` | `GET /drop/balance` | **API key only** | Agent wallet balances on a chain |
| `connect_drop` | `POST /drop` | **API key only** | Send native, ERC-20, SPL, or ERC-721/ERC-1155 payouts to handles, wallet addresses, or onchain names (supports `trustFilter`, `memo`, `referenceUrl`) |
| `connect_drop_status` | `GET /drop/:id` | **API key only** | Poll payout status (`awaiting_approval`, `rejected`, `success`, `transferHash`, `rejectionReason`) |
| `connect_trust_create` | `POST /trust` | **API key only** | Create up to 50 onchain EAS trust attestations in one Base tx |
| `connect_trust_revoke` | `POST /trust/revoke` | **API key only** | Revoke active trust attestations by target |

Example direct REST lookup (no key required):

```bash
curl -X POST https://api.connect.quid.li/lookup \
  -H "content-type: application/json" \
  -d '{"recipients":[{"type":"github","username":"justinquidli"}]}'
```

---

## Supported chains

`connect_get_chains` (`GET /chains`) is the live source of truth. Mainnets with `lookup` and `drop` enabled:

| Chain | Chain ID | Native token | Chain | Chain ID | Native token |
| --- | --- | --- | --- | --- | --- |
| Ethereum | `1` | ETH | World Chain | `480` | ETH |
| OP Mainnet | `10` | ETH | Monad | `143` | MON |
| Polygon | `137` | POL | Arc | `5042` | USDC |
| Base | `8453` | ETH | Celo | `42220` | CELO |
| Arbitrum One | `42161` | ETH | Robinhood Chain | `4663` | ETH |
| Avalanche | `43114` | AVAX | Solana | `1399811149` | SOL |

World Chain Sepolia (`4801`) is also available as a testnet.

- **Native tokens:** Omit `tokenContract` (or pass `null`). On **Arc (`5042`)**, native gas and currency is **USDC** (18 decimals).
- **Solana (`1399811149`):** SPL drops need ~`0.002039` SOL per recipient requiring a new Associated Token Account (Token-2022 is not supported).
- **Balances:** `connect_drop_balance` always returns native balance; ERC-20 token coverage varies by chain indexer. You can still send any token by passing its `tokenContract`.

---

## Sending payouts, NFTs, and trust

`connect_drop` and trust writes spend from your **Agent wallet**, keeping your **Personal wallet** separate (on Solana, both share one address).

### One-time setup

1. Create a scoped API key (optional read-only mode, pause/resume toggle, token allowlists, rolling **Limits**, per-token `autoApproveMax` approval thresholds, recipient allowlists, and expiry) at [connect.quidli.xyz/developers](https://connect.quidli.xyz/developers).
2. Turn on **Payments** (and **Trust** for attestations) at [connect.quidli.xyz/agents](https://connect.quidli.xyz/agents). Optionally add teammate **Approvers** and a Slack or Discord webhook under **Team alerts**.
3. Add tokens plus native gas to the **Agent wallet** via **Add tokens**. For chains not covered by Payments, add an EIP-7702 delegation under **Onchain rules** on the same page.

When a payout exceeds a token rule's `autoApproveMax` threshold, `connect_drop` returns HTTP `202` with `{ id, status: "awaiting_approval", message }` instead of executing immediately. The wallet owner or an authorized Approver can approve or reject it at [connect.quidli.xyz/agents#approvals](https://connect.quidli.xyz/agents#approvals), and the agent can poll `connect_drop_status` with the returned `id`.

| Error | Fix |
| --- | --- |
| `API_KEY_PAUSED` | Resume the API key on the Developers page |
| `Payments are off for this wallet...` | Turn on **Payments** on the Agents page |
| `No active delegation on chainId N...` | Add an **Onchain rule** for that chain on the Agents page |
| `Trust attestations are disabled...` | Turn on **Trust** on the Agents page (requires Base ETH for gas) |
| `Insufficient funds` | Add tokens or native gas (or SOL rent for SPL sends) to your Agent wallet |

### Sending NFTs (ERC-721 & ERC-1155)

Pass `tokenStandard` (`"erc721"` or `"erc1155"`) and `tokenContract`, put `tokenId` (decimal string) on each recipient, and omit `amountInWeiPerRecipient`. For `erc1155`, also include `tokenAmount` (`>= 1`) per recipient:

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

If an Agent wallet was enrolled under an older Privy policy or delegation, toggle **Payments** off and on (or replace the onchain rule) before sending NFTs.

### Trust graph (EAS on Base)

Vouch for up to 50 identities in one transaction with `connect_trust_create` (`level` 1 to 100, optional `context` and `expiresIn`), verify with `connect_trust_check` / `connect_trust_graph`, revoke with `connect_trust_revoke`, and gate payouts with `trustFilter` on `connect_drop`:

```json
{ "trustFilter": { "mode": "skip", "context": "team:quidli" } }
```

Use `"mode": "require"` to fail the drop if any recipient is outside your trust graph, or `"skip"` to pay only trusted recipients.

---

## Troubleshooting

- **`npx` hangs in background services (`launchd`, `systemd`, daemons):** Use `bunx -y @quidli/connect-mcp` (resolved via `~/.bun/bin/bunx` if `PATH` is minimal) to avoid `npx` stalling outside interactive shells.
- **`Unauthorized: API key missing`:** Pass the key in `x-api-key` or `Authorization: Bearer` (hosted), or set `CONNECT_API_KEY` (stdio). Note that Grok does not support custom connector headers yet.
- **Key silently ignored in stdio mode:** The env var name is `CONNECT_API_KEY` (not `API_KEY`); a typo falls back to anonymous mode.

## Contributing & listings

[Quidli/connect-mcp](https://github.com/Quidli/connect-mcp) is a read-only mirror regenerated on each release from `sns-backend/packages/connect-mcp`. Open issues there rather than PRs. See [CONTRIBUTING.md](CONTRIBUTING.md).

[![Glama](https://glama.ai/mcp/servers/Quidli/connect-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Quidli/connect-mcp)
