# Quidli Connect

Open agentic payments built on social identity. Resolve any social handle to an EVM or Solana wallet with no recipient signup.

This plugin gives Claude the Quidli Connect tools and five skills that know how to use them: resolving a handle on X, Twitch, Farcaster, ATProto (Bluesky or any PDS), Lens, Telegram, Discord, GitHub, LinkedIn, email, phone, or an onchain name (`.eth`, `.base.eth`, `.sol` / `.sns`) to an EVM and Solana wallet, reading social reputation, working with EAS trust graphs, and preparing token or NFT sends across 12 chains.

## Install

```
/plugin install quidli-connect --marketplace Quidli/connect-mcp
```

Or, in Claude, upload a zip of this folder under **Customize → Plugins**.

## Skills

| Skill | Ask for it like this |
| --- | --- |
| **lookup** | "What's the wallet for @alice on X?" · "Which accounts has bob linked?" |
| **reputation** | "Check the social reputation of these 20 handles" · "Who clears 0.7 on Neynar?" |
| **trust** | "Who does @alice trust?" · "Is @bob in my trust graph for team:quidli?" |
| **send** | "Send 5 USDC to @alice and @bob on Arbitrum" · "Pay out this contributor list" |
| **setup** | "Is Connect working?" · "Why can't I send?" |

## What the plugin runs and connects to

- **One connector:** the hosted Connect MCP server at `https://mcp.connect.quid.li`, operated by Quidli. It exposes 15 tools.
- **No local code.** The plugin contains Markdown skills, a manifest and an icon. Nothing is installed or executed on your machine.
- **What is sent:** the identities, wallet addresses and send details you ask Claude to look up or prepare go to the Connect server. The plugin sends nothing else, and reads no credentials from your machine.
- **A side effect to know:** looking up a handle that has no wallet yet creates one for that person.

## Keyless by default

The connector runs without an API key. Lookups, social reputation, trust reads and the chain list work out of the box.

Sends, balances, your own profile and trust writes need a [Connect API key](https://connect.quidli.xyz/developers) (created on the Developers page), which this plugin does not carry. Sending also needs **Payments** turned on and a funded Agent wallet; trust writes need **Trust**. To use them, configure the Connect server with your key as described in the [main README](https://github.com/Quidli/connect-mcp#readme). Until then those tools answer "API key missing".

## Human in the loop

Sends and trust writes are irreversible onchain actions. The skills require Claude to show the recipients, amount, token, chain and total, and to wait for an explicit yes, before any send or attestation. Connect also has onchain limits for sends that run through an onchain rule (an EIP-7702 delegation, added under **Onchain rules** on the Agents page): when signing one on an EVM chain, the wallet owner can optionally cap the amount per transfer for a token, restrict the recipients and set an expiry. Those limits bind only sends executed through that delegation. They are per transfer, not a cap on total spend, and they do not apply to sends made through **Payments**, or to Solana sends.

## Supported chains

Ethereum, Base, Polygon, OP Mainnet, Arbitrum One, Avalanche, World Chain, Arc, Celo, Monad, Robinhood Chain and Solana. Ask "which chains does Connect support?" for the live list.

## Links

- Connect: https://connect.quidli.xyz
- Companion wallet: https://wallet.quidli.xyz
- Docs: https://docs.quidli.xyz
- GitHub Action (PR payouts): https://github.com/Quidli/connect-payout-action
- Server source: https://github.com/Quidli/connect-mcp
- Issues: https://github.com/Quidli/connect-mcp/issues
- Privacy policy: https://quidli.xyz/privacy

MIT licensed.
