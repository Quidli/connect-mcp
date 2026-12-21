Open payments for multiplayer agents, powered by onchain reputation.

Resolve any social handle (GitHub, X, Telegram, Discord, Farcaster, ATProto / Bluesky or any PDS, Lens, LinkedIn, email, or phone) to an EVM or Solana wallet, check social reputation and EAS trust graphs on Base, inspect multi-chain balances, and send token or NFT drops across 12 mainnet chains.

## Included

- **MCP Server (`quidli-connect`):** 14 tools for identity lookup, reputation checks, EAS trust attestations, balances, and payouts.
- **Skill (`quidli-connect`):** Workflow and safety guardrails for balance checks, chain rules (EVM, Solana, Arc), and confirmation before onchain sends.

## Auth

Lookup, reputation checks, trust reads, and chain discovery work out of the box. Add your [Connect API key](https://connect.quidli.xyz) (`x-api-key` or `CONNECT_API_KEY`) to enable `connect_me`, payouts (`connect_drop`), and trust writes. Payouts also need **Payments** turned on and a funded Agent wallet on the [Agents page](https://connect.quidli.xyz/agents); trust writes need **Trust** there.
