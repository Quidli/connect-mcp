import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { dropInputSchema, lookupExposedInputSchema, lookupInputSchema, scoresByAccountInputSchema } from './schemas';

describe('Lens recipients', () => {
  it('lookup, exposed lookup and scores accept lens', () => {
    expect(z.object(lookupInputSchema).safeParse({ recipients: [{ type: 'lens', username: 'stani' }] }).success).toBe(true);
    expect(z.object(lookupExposedInputSchema).safeParse({ recipient: { type: 'lens', username: 'stani' } }).success).toBe(true);
    expect(z.object(scoresByAccountInputSchema).safeParse({ platform: 'lens', identifier: 'stani' }).success).toBe(true);
  });

  it('drop does not take lens: the API does not pay Lens recipients', () => {
    const r = z.object(dropInputSchema).safeParse({ recipients: [{ type: 'lens', username: 'stani' }] });
    const typeIssue = r.success ? undefined : r.error.issues.find((i) => i.path.join('.') === 'recipients.0.type');
    expect(typeIssue).toBeDefined();
  });
});
