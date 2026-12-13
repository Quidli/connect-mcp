# Quidli

Identity, reputation and trust for agents, by social handle.

This plugin lets Claude find and check who an agent is dealing with. It resolves a handle on X, Farcaster, Telegram, Discord, GitHub, LinkedIn, email or phone to an EVM and Solana wallet, reads social reputation, and reads EAS trust graphs. It is read-only: it has no tool that sends funds or writes onchain.

## Skills

| Skill | Ask for it like this |
| --- | --- |
| **lookup** | "What's the wallet for @alice on X?" · "Which accounts has bob linked?" |
| **reputation** | "Check the social reputation of these 20 handles" · "Who clears 0.7 on Neynar?" |
| **trust** | "Who does @alice trust?" · "Is @bob in this trust graph for team:quidli?" |
| **setup** | "Is Quidli working?" · "Which chains are supported?" |

## What the plugin runs and connects to

- **One connector:** the read-only endpoint of the hosted Quidli Connect MCP server, `https://mcp.connect.quid.li/read`, operated by Quidli. It exposes nine tools: lookup, exposed accounts, three social reputation tools, trust check, trust graph, chains and prices.
- **No transaction tools.** The endpoint does not offer a tool that sends tokens or NFTs, reads a wallet balance, or creates or revokes an attestation.
- **No local code.** The plugin contains Markdown skills, a manifest and an icon. Nothing is installed or executed on your machine.
- **No account or key.** It works without a Quidli account or an API key, on a shared anonymous quota.
- **What is sent:** the handles, emails, phone numbers and wallet addresses you ask Claude to look up go to the Connect server. The plugin sends nothing else and reads no credentials from your machine.
- **A side effect to know:** looking up a handle that has no wallet yet creates one for that person, so they can be reached later. To inspect without creating anything, ask for the accounts a person has exposed.

## Sending by handle

This plugin does not send funds. Paying a person or an agent by social handle is part of Quidli Connect and is set up separately, with your own Connect account and API key. See [connect.quid.li](https://connect.quid.li) and the [Connect documentation](https://github.com/Quidli/connect-mcp#readme).

## Supported chains

Ethereum, Base, Polygon, OP Mainnet, Arbitrum One, Avalanche, World Chain, Arc, Celo, Monad, Robinhood Chain and Solana. Ask "which chains does Quidli support?" for the live list.

## Links

- Connect: https://connect.quid.li
- Server source and docs: https://github.com/Quidli/connect-mcp
- Issues: https://github.com/Quidli/connect-mcp/issues
- Privacy policy: https://quidli.xyz/privacy

MIT licensed.
