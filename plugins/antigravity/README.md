Open agentic payments built on social identity.

Resolve any social handle (GitHub, X, Twitch, Telegram, Discord, Farcaster, ATProto / Bluesky or any PDS, Lens, LinkedIn, Slack, email, or phone) or onchain name (ENS `.eth`, Basenames `.base.eth`, Solana `.sol` / `.sns`) to an EVM or Solana wallet with no recipient signup, verify social reputation and EAS trust graphs on Base, inspect multi-chain balances, and send any token or NFT across 12 mainnet chains under scoped **Limits** and **Onchain rules**.

## Included

- **MCP Server (`quidli-connect`):** 15 tools for identity lookup, reputation checks, EAS trust attestations, balances, payouts, and payout status checks.
- **Skill (`quidli-connect`):** Workflow and safety guardrails for balance checks, chain rules (EVM, Solana, Arc), and confirmation before onchain sends.

## Auth

Lookup, reputation checks, trust reads, and chain discovery work out of the box. Add your [Connect API key](https://connect.quidli.xyz) (`x-api-key` or `CONNECT_API_KEY`) to enable `connect_me`, payouts (`connect_drop`, `connect_drop_status`), and trust writes. Payouts also need **Payments** turned on and a funded Agent wallet on the [Agents page](https://connect.quidli.xyz/agents); trust writes need **Trust** there.

Automating merged GitHub PR payouts from CI? See [Quidli/connect-payout-action](https://github.com/Quidli/connect-payout-action).
