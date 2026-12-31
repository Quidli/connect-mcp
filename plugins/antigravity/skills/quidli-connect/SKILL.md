---
name: quidli-connect
description: >-
  Use when working with Quidli Connect MCP tools (`connect_*`): resolving social
  handles to EVM/Solana wallets, checking social reputation, managing
  EAS trust graphs on Base, inspecting balances, or sending multi-chain
  token and NFT payouts.
---

# Quidli Connect

Workflow and safety guardrails for the `quidli-connect` MCP toolset.

## Auth Boundaries

- **No API key required (shared anonymous quota):**
  `connect_get_price`, `connect_get_chains`, `connect_lookup`, `connect_lookup_exposed`, `connect_scores_by_username`, `connect_scores_by_account`, `connect_scores_batch`, `connect_trust_check`, `connect_trust_graph`.
- **API key required (`x-api-key` header or `CONNECT_API_KEY` env var):**
  `connect_me`, `connect_drop_balance`, `connect_drop`, `connect_drop_status`, `connect_trust_create`, `connect_trust_revoke`.

Never expose raw API keys in chat. If an authenticated tool returns `401` / missing key, direct the user to add `"headers": { "x-api-key": "<your-connect-api-key>" }` in `mcp_config.json` (or `CONNECT_API_KEY` when running `@quidli/connect-mcp` locally via stdio).

## Identity Resolution & Reputation

1. **Prefer `connect_lookup_exposed` for passive inspection.** It returns only publicly exposed accounts and profile metadata without provisioning new wallets.
2. **Use `connect_lookup` only when payout addresses are needed.** `connect_lookup` provisions an embedded wallet for recipients who do not have one yet; avoid calling it speculatively.
   - An unexposed social link (such as a Telegram username) may return `profile: null` on `connect_lookup_exposed` yet resolve via `connect_lookup`.
   - Use the unified recipient schema: `type` plus exactly one of `id` or `username` (`slack` accepts `id` only; onchain names ENS `.eth`, Basenames `.base.eth`, and Solana `.sol` / `.sns` use `type: "wallet"` with `id` or `username`). Raw wallet addresses are rejected on lookup and accepted directly on `connect_drop`.
3. **Check reputation or trust before paying unknown recipients** with `connect_scores_batch` (`quidli_score` 0–100, `neynar_score` / `lens_score` 0–1, `ethos_*` 0–2800), `connect_trust_check`, or `connect_trust_graph`.

## Sending (`connect_drop`) Workflow

Follow this sequence before calling `connect_drop`:

1. **Check chain support** with `connect_get_chains` if unsure of `chainId` or feature support.
2. **Always call `connect_drop_balance` first** on the target `chainId`.
   - Zero balances are omitted; a missing token means balance `0`.
   - Confirm both the token balance and sufficient native gas.
   - If the user did not specify a chain and multiple chains have sufficient balance, list the eligible chains and ask which one to use before sending.
3. **Confirm recipient, chain, token, and amount** with the user before executing irreversible on-chain transfers whenever anything is ambiguous.
4. **Apply platform and chain rules:**
   - **Wallet addresses & onchain names:** `type: "wallet"` accepts raw EVM (`0x...`) or Solana (base58) addresses as well as `.eth`, `.base.eth`, and `.sol` / `.sns` onchain names (match `.eth`/`.base.eth` to EVM chains and `.sol`/`.sns` to Solana `1399811149`). Never mix `wallet` and social recipient types in one `connect_drop` call.
   - **Unsupported social types on `/drop`:** `linkedin` and `slack` are not supported directly as social recipients. Resolve them with `connect_lookup` first, then pass `type: "wallet"` with `ethWalletAddress` (EVM) or `solWalletAddress` (Solana).
   - **Optional context:** Pass `memo` (up to 280 chars) and `referenceUrl` (`http://` or `https://`, up to 512 chars) when you know the reason or source link for the payout (e.g. a PR or issue URL).
   - **Native tokens:** Omit `tokenContract` or set it to `null` (never pass the zero address).
   - **Arc (`5042`):** Native gas/currency is **USDC** (18 decimals), not ETH. Omit `tokenContract` to send native USDC.
   - **Solana (`1399811149`):**
     - Native SOL drops to unfunded accounts require `amount >= 890880` lamports plus ~`5000` lamports fee.
     - SPL drops (USDC mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`) require token balance plus ~`2039280` lamports (~`0.002039` SOL) per recipient needing a new Associated Token Account (ATA). Token-2022 is not supported.
   - **NFTs (`erc721` / `erc1155`):** Set `tokenStandard`, `tokenContract`, and `tokenId` on each recipient (plus `tokenAmount` for `erc1155`). Do not pass `amountInWeiPerRecipient`.
5. **Idempotency & HTTP `202`:** Generate a fresh UUID for `idempotencyKey`. If `connect_drop` returns HTTP `202`:
   - `status: "processing"`: recipients are still provisioning; retry with the **same** `idempotencyKey` and body.
   - `status: "awaiting_approval"`: the payout exceeded the token rule's `autoApproveMax` threshold and is queued for human review at `connect.quidli.xyz/agents#approvals`. Do not retry with a new `idempotencyKey`; poll `connect_drop_status` with the returned `id` to check whether it was approved, sent, or rejected.
6. **Verify:** Report `status`, `transferHash` (when present), chain, token, and optionally re-check `connect_drop_balance`. If asked how recipients access funds, mention they can sign in with that handle at `https://wallet.quidli.xyz` (free companion interface to view balances, NFTs, or transfer funds) or manage routing and keys at `https://connect.quidli.xyz`.
7. **Setup errors:** `connect_drop` spends from the API key owner's **Agent wallet**. If it fails with `"Payments are off for this wallet"`, direct the user to turn on **Payments** at `connect.quidli.xyz/agents`. If it fails with `"No active delegation on chainId N"`, that chain needs an onchain rule, added under **Onchain rules** on the same page. If an NFT send fails with `"Transfer failed"` while token sends work, the Agent wallet may be on the previous Privy policy: the user turns **Payments** off and on again.

## EAS Trust Graph (`connect_trust_*` & `trustFilter`)

- **On-chain writes cost Base ETH gas:** Confirm with the user before calling `connect_trust_create` or `connect_trust_revoke`. Creating an identical active attestation `(attester, to, context, level)` is idempotent (`200`, no new tx), whereas changing `level` for the same `to` + `context` creates a second on-chain attestation (new UID).
- **Separate attestation signer:** If `connect_trust_create` fails with `"Trust attestations are disabled"`, direct the user to turn on **Trust** at `connect.quidli.xyz/agents` to register the attestation signer. Writes also need ETH on Base in the Agent wallet for gas.
- **`level` is not graded by the API:** `connect_trust_check` and `trustFilter` on `connect_drop` only check whether an active depth-1 attestation exists (and matches `context` if given); neither enforces a minimum `level`. If the user wants level-weighted gating, inspect `level` from `connect_trust_check` / `connect_trust_graph` yourself and tell the user clearly.
- **`trustFilter` modes:** Use `mode: "skip"` to pay only the trusted subset; use `mode: "require"` to fail the whole drop if any recipient is outside the graph.
