import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { dropInputSchema, lookupExposedInputSchema, lookupInputSchema, scoresByAccountInputSchema } from './schemas';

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
