import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { dropInputSchema, dropStatusInputSchema, lookupExposedInputSchema, lookupExposedReadOnlyInputSchema, lookupInputSchema, scoresByAccountInputSchema, trustGraphInputSchema } from './schemas';

describe('Lens recipients', () => {
  it('lookup, exposed lookup and scores accept lens', () => {
    expect(z.object(lookupInputSchema).safeParse({ recipients: [{ type: 'lens', username: 'stani' }] }).success).toBe(true);
    expect(z.object(lookupExposedInputSchema).safeParse({ recipient: { type: 'lens', username: 'stani' } }).success).toBe(true);
    expect(z.object(scoresByAccountInputSchema).safeParse({ platform: 'lens', identifier: 'stani' }).success).toBe(true);
  });

  it('drop accepts lens by handle or account address', () => {
    const byHandle = z.object(dropInputSchema).safeParse({ recipients: [{ type: 'lens', username: 'stani' }] });
    expect(byHandle.success ? undefined : byHandle.error.issues.find((i) => i.path.join('.') === 'recipients.0.type')).toBeUndefined();
    const byId = z.object(dropInputSchema).safeParse({ recipients: [{ type: 'lens', id: '0xad2c0beade60fb9f7ec5c87bde8e4c126145f6e7' }] });
    expect(byId.success ? undefined : byId.error.issues.find((i) => i.path.join('.') === 'recipients.0.type')).toBeUndefined();
  });
});

describe('Twitch recipients', () => {
  it('lookup, exposed lookup, scores, and trust graph accept twitch', () => {
    expect(z.object(lookupInputSchema).safeParse({ recipients: [{ type: 'twitch', username: 'twitchdev' }] }).success).toBe(true);
    expect(z.object(lookupExposedInputSchema).safeParse({ recipient: { type: 'twitch', username: 'twitchdev' } }).success).toBe(true);
    expect(z.object(scoresByAccountInputSchema).safeParse({ platform: 'twitch', identifier: 'twitchdev' }).success).toBe(true);
    expect(z.object(trustGraphInputSchema).safeParse({ platform: 'twitch', identifier: 'twitchdev' }).success).toBe(true);
  });

  it('drop accepts twitch by handle or numeric id', () => {
    const byHandle = z.object(dropInputSchema).safeParse({ recipients: [{ type: 'twitch', username: 'twitchdev' }] });
    expect(byHandle.success ? undefined : byHandle.error.issues.find((i) => i.path.join('.') === 'recipients.0.type')).toBeUndefined();
    const byId = z.object(dropInputSchema).safeParse({ recipients: [{ type: 'twitch', id: '141981764' }] });
    expect(byId.success ? undefined : byId.error.issues.find((i) => i.path.join('.') === 'recipients.0.type')).toBeUndefined();
  });
});

describe('Drop memo and referenceUrl', () => {
  const validDrop = {
    idempotencyKey: '11111111-1111-4111-8111-111111111111',
    chainId: 8453,
    recipients: [{ type: 'github' as const, username: 'alice' }],
    amountInWeiPerRecipient: '1000000',
  };

  it('accepts optional memo and http/https referenceUrl', () => {
    expect(
      z.object(dropInputSchema).safeParse({
        ...validDrop,
        memo: 'Merged PR #42',
        referenceUrl: 'https://github.com/org/repo/pull/42',
      }).success,
    ).toBe(true);
  });

  it('rejects non-http(s) referenceUrl', () => {
    expect(
      z.object(dropInputSchema).safeParse({
        ...validDrop,
        referenceUrl: 'javascript:alert(1)',
      }).success,
    ).toBe(false);
  });
});

describe('Drop status input', () => {
  it('requires a UUID payout id', () => {
    expect(z.object(dropStatusInputSchema).safeParse({ id: '11111111-1111-4111-8111-111111111111' }).success).toBe(true);
    expect(z.object(dropStatusInputSchema).safeParse({ id: 'not-a-uuid' }).success).toBe(false);
  });
});

describe('Onchain name recipients (.eth, .base.eth, .sol, .sns)', () => {
  it('connect_lookup accepts wallet onchain names while read-only lookup_exposed keeps wallet rejected', () => {
    expect(
      z.object(lookupInputSchema).safeParse({
        recipients: [
          { type: 'wallet', id: 'vitalik.eth' },
          { type: 'wallet', username: 'jesse.base.eth' },
          { type: 'wallet', id: 'toly.sol' },
        ],
      }).success,
    ).toBe(true);

    expect(
      z.object(lookupExposedReadOnlyInputSchema).safeParse({
        recipient: { type: 'wallet', id: 'vitalik.eth' },
      }).success,
    ).toBe(false);
  });
});
