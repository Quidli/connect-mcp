# Quidli

Identity, reputation and trust for agents, by social handle.

This plugin lets Claude find and check who an agent is dealing with. Starting from a handle on X, Farcaster, Telegram, Discord, GitHub, LinkedIn, email or phone, it reads the public Connect profile that person has chosen to expose (linked accounts, EVM and Solana wallets), reads social reputation, and reads EAS trust graphs. It is read-only: it has no tool that sends funds, writes onchain or creates a wallet.

## Skills

| Skill | Ask for it like this |
| --- | --- |
| **lookup** | "What has @alice on X made public on Connect?" · "Which accounts has bob linked?" |
| **reputation** | "Check the social reputation of these 20 handles" · "Who clears 0.7 on Neynar?" |
| **trust** | "Who does @alice trust?" · "Is @bob in this trust graph for team:quidli?" |
| **setup** | "Is Quidli working?" · "Which chains are supported?" |

## What the plugin runs and connects to

- **One connector:** the read-only endpoint of the hosted Quidli Connect MCP server, `https://mcp.connect.quid.li/read`, operated by Quidli. It exposes eight tools: exposed accounts, three social reputation tools, trust check, trust graph, chains and prices.
- **No tools that write.** The endpoint does not offer a tool that sends tokens or NFTs, reads a wallet balance, creates or revokes an attestation, or creates a wallet for anyone.
- **No local code.** The plugin contains Markdown skills, a manifest and an icon. Nothing is installed or executed on your machine.
- **No account or key.** It works without a Quidli account or an API key, on a shared anonymous quota.
- **What is sent:** the handles, emails and phone numbers you ask Claude to look up, and the wallet addresses you ask it to score or check for trust, go to the Connect server. The plugin sends nothing else and reads no credentials from your machine.
- **Handles in, public profiles out.** A lookup starts from a social handle or a Connect username and returns only what that person has made public on Connect. It does not accept a wallet address, and a handle with no public profile comes back empty.

## Read-only by design

This plugin does not send funds, read balances, write attestations or create wallets, and it has no setting that turns those on.

## Supported chains

Ethereum, Base, Polygon, OP Mainnet, Arbitrum One, Avalanche, World Chain, Arc, Celo, Monad, Robinhood Chain and Solana. Ask "which chains does Quidli support?" for the live list.

## Links

- Quidli: https://connect.quid.li
- Source: https://github.com/Quidli/connect-mcp/tree/main/plugins/claude-directory
- Issues: https://github.com/Quidli/connect-mcp/issues
- Privacy policy: https://quidli.xyz/privacy

MIT licensed.
