# Chains, amounts and NFTs

Details for building a `connect_drop` payload. Read `connect_get_chains` for the live chain list; do not hardcode it.

## Amounts

Amounts are integer strings in the token's smallest unit.

| Token | Decimals | 1 token is |
| --- | --- | --- |
| ETH and other EVM native tokens | 18 | `1000000000000000000` |
| SOL | 9 | `1000000000` |
| USDC | usually 6 | `1000000` |
| USDC on Arc (chain `5042`), where it is the native token | 18 | `1000000000000000000` |
| Any other ERC-20 / SPL | read from `connect_drop_balance` | |

- Uniform amount: `amountInWeiPerRecipient`.
- Different amounts: `amountInWei` on each recipient, and omit `amountInWeiPerRecipient`.
- Do the conversion with exact string or integer arithmetic. Never use floating point for token amounts.

## Native versus token

- Native token: omit `tokenContract` or set it to `null`. Never pass the zero address. On Arc the native token is USDC, so a native send there is a USDC send.
- ERC-20: `tokenContract` is the token contract. The sender needs the token **and** native gas.
- SPL: `tokenContract` is the mint. USDC on Solana is `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`. Token-2022 mints are not supported.

## Solana (`chainId: 1399811149`)

- A transaction packs up to 20 native recipients or 10 SPL recipients.
- **Native SOL to a fresh account:** the amount itself must be at least `890880` lamports (rent-exempt minimum), or the transaction fails. That SOL stays with the recipient. The sender also pays about `5000` lamports in fees.
- **SPL tokens:** recipients do not need to hold the token already. The sender pays about `2039280` lamports (≈0.00204 SOL) for each recipient token account that has to be created, plus fees, on top of the token amount.
- Before an SPL send, check: token balance ≥ total, and SOL ≥ fees + 2039280 × (recipients who may need a new token account). Assume every recipient may need one unless known otherwise.
- The SOL figure in `connect_drop_balance` is spendable lamports. Rent locked in existing token accounts is not included.

## NFTs

| Standard | Set | Per recipient |
| --- | --- | --- |
| ERC-721 | `tokenStandard: "erc721"`, `tokenContract` = collection | `tokenId`. No amount. One NFT per recipient, and each `tokenId` only once. |
| ERC-1155 | `tokenStandard: "erc1155"`, `tokenContract` = contract | `tokenId` and `tokenAmount` (≥ 1). The same id can go to several recipients. |

NFT sends are EVM only; they are not supported on Solana. The wallet must own each token it sends. In the confirmation, list each token id next to its recipient.

If a send fails with "Payments are off for this wallet" (older servers: "Smart Send is disabled") or "No active delegation on chainId N", the Agent wallet is not set up to send on that chain. On the Agents page, https://connect.quidli.xyz/agents, the owner turns on **Payments**, or, for a chain that needs one, adds an onchain rule for it under **Onchain rules**. That is not done through a tool.

## Balances

`connect_drop_balance` omits zero balances. Some chains return native plus featured tokens only, so a token the user holds may not be listed there. If the user says they hold a token that is not shown, say it was not returned for that chain and ask for the contract address before going further.
