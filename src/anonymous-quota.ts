import type { AnonymousQuotaConfig } from './config.js';
import { getJsonRpcMessages } from './jsonrpc.js';

export const ANON_QUOTA_EXEMPT_TOOLS = new Set(['connect_get_price', 'connect_get_chains']);
export const ANON_AGENT_TOOL = 'connect_agent_prompt';

const GLOBAL_QUOTA_MESSAGE =
  'Anonymous MCP quota exceeded. Get a Connect API key at https://connect.quidli.xyz/developers for higher limits.';
const AGENT_QUOTA_MESSAGE =
  'Anonymous MCP agent quota exceeded. Get a Connect API key at https://connect.quidli.xyz/developers for higher limits.';

export interface QuotaDecision {
  allowed: boolean;
  retryAfterSec?: number;
  message?: string;
}

export class SlidingWindowLimiter {
  private hits: number[] = [];

  constructor(
    private readonly limit: number,
    private readonly windowMs = 60_000,
    private readonly now: () => number = Date.now,
  ) {}

  private prune(now: number): void {
    const cutoff = now - this.windowMs;
    while (this.hits.length > 0 && this.hits[0]! <= cutoff) {
      this.hits.shift();
    }
  }

  wouldExceed(count = 1): { exceeded: boolean; retryAfterSec: number } {
    if (count <= 0) {
      return { exceeded: false, retryAfterSec: 0 };
    }
    const now = this.now();
    this.prune(now);
    if (this.hits.length + count > this.limit) {
      const oldestNeededIndex = Math.max(0, this.hits.length + count - this.limit - 1);
      const oldestTimestamp = this.hits[oldestNeededIndex];
      const retryAfterSec =
        oldestTimestamp !== undefined
          ? Math.max(1, Math.ceil((oldestTimestamp + this.windowMs - now) / 1000))
          : Math.max(1, Math.ceil(this.windowMs / 1000));
      return { exceeded: true, retryAfterSec };
    }
    return { exceeded: false, retryAfterSec: 0 };
  }

  record(count = 1): void {
    const now = this.now();
    for (let i = 0; i < count; i += 1) {
      this.hits.push(now);
    }
  }
}

export class AnonymousToolQuota {
  constructor(
    private readonly global: SlidingWindowLimiter,
    private readonly agent: SlidingWindowLimiter,
  ) {}

  static fromConfig(config: AnonymousQuotaConfig, now?: () => number): AnonymousToolQuota {
    return new AnonymousToolQuota(
      new SlidingWindowLimiter(config.rpm, 60_000, now),
      new SlidingWindowLimiter(config.agentRpm, 60_000, now),
    );
  }

  consume(body: unknown): QuotaDecision {
    const messages = getJsonRpcMessages(body);
    let globalCount = 0;
    let agentCount = 0;

    for (const msg of messages) {
      if (msg.method !== 'tools/call') {
        continue;
      }
      if (msg.toolName && ANON_QUOTA_EXEMPT_TOOLS.has(msg.toolName)) {
        continue;
      }
      globalCount += 1;
      if (msg.toolName === ANON_AGENT_TOOL) {
        agentCount += 1;
      }
    }

    if (globalCount === 0) {
      return { allowed: true };
    }

    if (agentCount > 0) {
      const agentLimit = this.agent.wouldExceed(agentCount);
      if (agentLimit.exceeded) {
        return {
          allowed: false,
          retryAfterSec: agentLimit.retryAfterSec,
          message: AGENT_QUOTA_MESSAGE,
        };
      }
    }

    const globalLimit = this.global.wouldExceed(globalCount);
    if (globalLimit.exceeded) {
      return {
        allowed: false,
        retryAfterSec: globalLimit.retryAfterSec,
        message: GLOBAL_QUOTA_MESSAGE,
      };
    }

    if (agentCount > 0) {
      this.agent.record(agentCount);
    }
    this.global.record(globalCount);
    return { allowed: true };
  }
}
