import { z } from 'zod';

const lookupSocialTypeSchema = z.enum([
  'email',
  'phone',
  'telegram',
  'discord',
  'farcaster',
  'twitter',
  'github',
  'linkedin',
  'slack',
  'bluesky',
  'lens',
  'twitch',
]);

const recipientTypeSchema = z.enum([
  ...lookupSocialTypeSchema.options,
  'wallet',
  'username',
]);

const exposureRecipientTypeSchema = recipientTypeSchema;

const dropSocialTypeSchema = z.enum([
  'email',
  'phone',
  'telegram',
  'discord',
  'farcaster',
  'twitter',
  'github',
  'bluesky',
  'lens',
  'twitch',
]);

const dropRecipientTypeSchema = z.enum([...dropSocialTypeSchema.options, 'wallet']);

const dropRecipientSchema = z
  .object({
    type: dropRecipientTypeSchema,
    id: z.string().optional(),
    username: z.string().optional(),
    tokenId: z
      .string()
      .regex(/^\d+$/)
      .optional()
      .describe('ERC-721 or ERC-1155 token id. Required on every recipient when tokenStandard is erc721 or erc1155.'),
    tokenAmount: z
      .string()
      .regex(/^\d+$/)
      .optional()
      .describe('ERC-1155 quantity of tokenId. Required on every recipient when tokenStandard is erc1155. At least 1. The same id may be sent to several recipients.'),
  })
  .passthrough();

/** Unified recipient — API validates fully; MCP forwards JSON. */
export const linkedAccountSchema = z
  .object({
    type: recipientTypeSchema,
    id: z.string().optional(),
    username: z.string().optional(),
  })
  .passthrough();

const lookupRecipientSchema = z
  .object({
    type: z.enum([...lookupSocialTypeSchema.options, 'wallet']),
    id: z.string().optional(),
    username: z.string().optional(),
  })
  .passthrough();

const exposureRecipientSchema = z
  .object({
    type: exposureRecipientTypeSchema,
    id: z.string().optional(),
    username: z.string().optional(),
  })
  .passthrough();

export const lookupInputSchema = {
  recipients: z
    .array(lookupRecipientSchema)
    .min(1)
    .describe('Social recipients or wallet onchain names (.eth, .base.eth, .sol, .sns) to resolve to EVM/Solana wallets'),
};

export const lookupExposedInputSchema = {
  recipient: exposureRecipientSchema.describe(
    'Social identity, exposed wallet (EVM/Solana/smart wallet), or Connect username whose exposed linked accounts and Connect profile should be listed',
  ),
};

/**
 * Read-only mode (`/read`): the recipient is a social identity or a Connect
 * username. A wallet address is not accepted there, so the tool cannot be used
 * to go from an address to the person behind it.
 */
const readOnlyExposureRecipientSchema = z
  .object({
    type: z.enum([...lookupSocialTypeSchema.options, 'username']),
    id: z.string().optional(),
    username: z.string().optional(),
  })
  .passthrough();

export const lookupExposedReadOnlyInputSchema = {
  recipient: readOnlyExposureRecipientSchema.describe(
    'Social identity or Connect username whose exposed linked accounts and Connect profile should be listed',
  ),
};

export const scoresBatchInputSchema = {
  users: z.array(linkedAccountSchema).min(1).describe('Users to fetch scores for'),
  filter: z
    .object({
      type: z.enum([
        'quidli_score',
        'lens_score',
        'neynar_score',
        'ethos_twitter_reputation',
        'ethos_wallet_reputation',
      ]),
      minScore: z
        .number()
        .describe('quidli_score: 0–100; neynar/lens: 0–1; ethos_twitter/wallet: 0–2800'),
    })
    .optional(),
};

export const scoresByAccountInputSchema = {
  platform: z.enum([
    'wallet',
    'email',
    'phone',
    'telegram',
    'discord',
    'farcaster',
    'twitter',
    'github',
    'linkedin',
    'slack',
    'bluesky',
    'lens',
    'twitch',
  ]),
  identifier: z.string().min(1),
};

export const scoresByUsernameInputSchema = {
  username: z.string().min(1),
};

export const dropBalanceInputSchema = {
  chainId: z.number().int().describe('EVM chain ID or 1399811149 for Solana mainnet'),
};

export const dropStatusInputSchema = {
  id: z
    .string()
    .uuid()
    .describe('Payout ID returned by connect_drop (for example when status is awaiting_approval)'),
};

export const dropInputSchema = {
  idempotencyKey: z.string().uuid(),
  chainId: z.number().int().describe('EVM chain ID or 1399811149 for Solana mainnet'),
  tokenContract: z
    .string()
    .nullable()
    .optional()
    .describe(
      'EVM ERC-20 contract, ERC-721 collection, ERC-1155 contract, or Solana SPL mint. Omit or null for the native token (ETH/POL/AVAX, or SOL on 1399811149). Do not use the zero address.',
    ),
  tokenStandard: z
    .enum(['erc721', 'erc1155'])
    .optional()
    .describe(
      'Set to erc721 to send one NFT per recipient (tokenId, no amount). Set to erc1155 to send a quantity of one id per recipient (tokenId and tokenAmount). Omit for native, ERC-20, or SPL. An existing EIP-7702 delegation must be replaced first. An Agent wallet enrolled under the previous Privy policy must turn Payments off and on again at https://connect.quidli.xyz/agents.',
    ),
  recipients: z
    .array(dropRecipientSchema)
    .min(1)
    .describe(
      'Wallet or social recipients (all wallet or all social, no mix). Wallet recipients accept raw addresses (EVM 0x on EVM chains, Solana base58 on 1399811149) or onchain names (.eth and .base.eth on EVM chains, .sol and .sns on Solana). Social types: email, phone, telegram, discord, farcaster, twitter, github (numeric id or username), bluesky (DID or handle), lens (handle or account address), twitch (numeric id or username). linkedin and slack are not supported; use connect_lookup first, then type wallet. Optional amountInWei per recipient uses the same smallest-unit rules as amountInWeiPerRecipient. Social lookup payouts use ethWalletAddress on EVM and solWalletAddress on Solana.',
    ),
  amountInWeiPerRecipient: z
    .string()
    .optional()
    .nullable()
    .describe(
      'Uniform amount in smallest units. Native ETH uses 18 decimals; SOL uses 9; ERC-20/SPL uses token decimals from connect_drop_balance (USDC usually 6). Omit when setting amountInWei on each recipient.',
    ),
  ignoreFailedRecipients: z
    .boolean()
    .optional()
    .describe(    'When true, send to recipients that resolved successfully and skip failed lookups.'),
  trustFilter: z
    .object({
      context: z.string().optional().describe('Restrict to this trust context. Omit to match any.'),
      mode: z.enum(['require', 'skip']).describe('require = fail if anyone is outside the graph; skip = drop them'),
    })
    .optional()
    .describe('Keep only recipients in the sender EAS trust graph.'),
  memo: z
    .string()
    .max(280)
    .nullable()
    .optional()
    .describe('Optional short note explaining why this payout was sent (max 280 characters).'),
  referenceUrl: z
    .string()
    .url()
    .max(512)
    .refine((value) => /^https?:\/\//i.test(value), 'referenceUrl must use http:// or https://')
    .nullable()
    .optional()
    .describe('Optional http:// or https:// link to external context such as a PR, issue, or post (max 512 characters).'),
};

export const trustIdentitySchema = linkedAccountSchema;

export const trustCreateInputSchema = {
  to: z
    .array(trustIdentitySchema)
    .min(1)
    .max(50)
    .describe(
      'Identities to trust (wallet, social, or Connect username). Level, context, and expiresIn apply to every entry. Maximum 50.',
    ),
  level: z.number().int().min(1).max(100).describe('Trust level 1–100'),
  context: z.string().max(64).optional().describe('Optional context such as team:quidli'),
  expiresIn: z.number().int().positive().optional().describe('Optional lifetime in seconds'),
};

export const trustRevokeInputSchema = {
  to: trustIdentitySchema.describe('Identity to untrust'),
  context: z.string().max(64).optional().describe('Revoke only this context. Omit to revoke all contexts for the pair.'),
};

export const trustCheckInputSchema = {
  from: trustIdentitySchema.describe('Graph owner'),
  targets: z.array(trustIdentitySchema).min(1).describe('Identities to test'),
  context: z.string().max(64).optional().describe('If set, only this context matches'),
};

export const trustGraphInputSchema = {
  platform: z
    .enum([
      'wallet',
      'email',
      'phone',
      'telegram',
      'discord',
      'farcaster',
      'twitter',
      'github',
      'linkedin',
      'slack',
      'twitch',
      'username',
    ])
    .describe('Identity platform, or username for a Connect username'),
  identifier: z.string().min(1),
  context: z.string().max(64).optional(),
  direction: z.enum(['out', 'in']).optional().describe('out = who they trust (default); in = who trusts them'),
};
