import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ConnectClient } from '../client.js';
import { CONNECT_MCP_READ_ONLY_TOOL_NAMES, CONNECT_MCP_TOOL_NAMES, registerTools } from './register.js';

type ToolHandler = (args: Record<string, unknown>) => Promise<unknown>;
type ToolAnnotations = { title?: string; readOnlyHint?: boolean; destructiveHint?: boolean };
type ToolConfig = {
  title?: string;
  description?: string;
  inputSchema?: unknown;
  annotations?: ToolAnnotations;
};

function createMockServer(): {
  server: McpServer;
  handlers: Map<string, ToolHandler>;
  annotations: Map<string, ToolAnnotations>;
  titles: Map<string, string | undefined>;
  schemas: Map<string, unknown>;
  descriptions: Map<string, string | undefined>;
} {
  const schemas = new Map<string, unknown>();
  const descriptions = new Map<string, string | undefined>();
  const handlers = new Map<string, ToolHandler>();
  const annotations = new Map<string, ToolAnnotations>();
  const titles = new Map<string, string | undefined>();
  const server = {
    registerTool: vi.fn((name: string, config: ToolConfig, handler: ToolHandler) => {
      handlers.set(name, handler);
      annotations.set(name, config.annotations ?? {});
      titles.set(name, config.title);
      schemas.set(name, config.inputSchema);
      descriptions.set(name, config.description);
    }),
  } as unknown as McpServer;
  return { server, handlers, annotations, titles, schemas, descriptions };
}

describe('registerTools', () => {
  it('registers exactly 15 tools without agent routes', () => {
    const { server, handlers } = createMockServer();
    const client = { request: vi.fn() } as unknown as ConnectClient;

    registerTools(server, client);

    expect([...handlers.keys()].sort()).toEqual([...CONNECT_MCP_TOOL_NAMES].sort());
    expect(handlers.has('connect_agent_prompt')).toBe(false);
    expect(handlers.has('connect_agent_feedback')).toBe(false);
    expect(handlers.has('connect_lookup_exposed')).toBe(true);
    expect(handlers.has('connect_get_chains')).toBe(true);
  });

  it('connect_get_price calls GET /price without auth', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_get_price')!({});

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/price',
      authenticated: false,
    });
  });

  it('connect_get_chains calls GET /chains without auth', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_get_chains')!({});

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/chains',
      authenticated: false,
    });
  });

  it('connect_lookup POSTs recipients with auth', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    const recipients = [{ type: 'farcaster', id: '42' }];
    await handlers.get('connect_lookup')!({ recipients });

    expect(request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/lookup',
      body: { recipients },
    });
  });

  it('connect_lookup_exposed POSTs recipient to /lookup/exposed', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    const recipient = { type: 'farcaster', username: 'luso' };
    await handlers.get('connect_lookup_exposed')!({ recipient });

    expect(request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/lookup/exposed',
      body: { recipient },
    });
  });

  it('connect_me GETs /account/me with auth', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_me')!({});

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/account/me',
    });
  });

  it('connect_drop_balance GETs /drop/balance with chainId query', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_drop_balance')!({ chainId: 8453 });

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/drop/balance',
      requireApiKey: true,
      query: { chainId: '8453' },
    });
  });

  it('connect_drop_status GETs /drop/:id with requireApiKey', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_drop_status')!({ id: '550e8400-e29b-41d4-a716-446655440000' });

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/drop/550e8400-e29b-41d4-a716-446655440000',
      requireApiKey: true,
    });
  });

  it('connect_drop POSTs body and ignoreFailedRecipients query', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_drop')!({
      idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
      chainId: 8453,
      recipients: [{ type: 'wallet', id: '0xabc' }],
      ignoreFailedRecipients: true,
    });

    expect(request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/drop',
      requireApiKey: true,
      body: {
        idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
        chainId: 8453,
        recipients: [{ type: 'wallet', id: '0xabc' }],
      },
      query: { ignoreFailedRecipients: 'true' },
    });
  });

  it('connect_scores_by_account encodes path segments', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    await handlers.get('connect_scores_by_account')!({
      platform: 'farcaster',
      identifier: '42/alt',
    });

    expect(request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/scores/farcaster/42%2Falt',
    });
  });

  it('connect_scores_batch POSTs users with optional filter', async () => {
    const { server, handlers } = createMockServer();
    const request = vi.fn().mockResolvedValue({ content: [] });
    registerTools(server, { request } as unknown as ConnectClient);

    const users = [{ type: 'farcaster', id: '1' }];
    const filter = { type: 'quidli_score', minScore: 50 };
    await handlers.get('connect_scores_batch')!({ users, filter });

    expect(request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/scores',
      body: { users, filter },
    });
  });
  // Clients auto-register Connect tools by readOnlyHint instead of a
  // hand-maintained allowlist. An unannotated tool is not offered to a model at
  // all, so a missing annotation is a capability that silently disappears — and
  // a wrong one on connect_drop puts the money path in front of the model.
  it('annotates every registered tool with an explicit readOnlyHint', () => {
    const { server, annotations } = createMockServer();
    registerTools(server, { request: vi.fn() } as unknown as ConnectClient);

    for (const name of CONNECT_MCP_TOOL_NAMES) {
      expect(annotations.get(name), `${name} has no annotations`).toBeDefined();
      expect(
        typeof annotations.get(name)!.readOnlyHint,
        `${name} has no readOnlyHint`,
      ).toBe('boolean');
    }
  });

  // The Anthropic Connectors Directory requires a title on every tool, and the
  // submission portal rejects a server that is missing one.
  it('gives every tool a non-empty title, top-level and in annotations', () => {
    const { server, titles, annotations } = createMockServer();
    const client = { request: vi.fn() } as unknown as ConnectClient;

    registerTools(server, client);

    for (const name of CONNECT_MCP_TOOL_NAMES) {
      expect(titles.get(name), `${name} top-level title`).toBeTruthy();
      expect(annotations.get(name)?.title, `${name} annotations.title`).toBeTruthy();
    }
  });

  it('marks spend tools as non-read-only', () => {
    const { server, annotations } = createMockServer();
    registerTools(server, { request: vi.fn() } as unknown as ConnectClient);

    const writers = [...annotations.entries()]
      .filter(([, anno]) => anno.readOnlyHint !== true)
      .map(([name]) => name);

    expect(writers.sort()).toEqual(['connect_drop', 'connect_trust_create', 'connect_trust_revoke'].sort());
    expect(annotations.get('connect_drop')!.destructiveHint).toBe(true);
  });

  describe('read-only mode', () => {
    const SPEND_TOOLS = ['connect_drop', 'connect_trust_create', 'connect_trust_revoke'];

    it('is off by default: the full tool set is unchanged', () => {
      const { server, handlers } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient);

      expect(handlers.size).toBe(15);
      for (const name of SPEND_TOOLS) {
        expect(handlers.has(name), `${name} missing from the default set`).toBe(true);
      }
    });

    it('registers exactly the read-only list', () => {
      const { server, handlers } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient, { readOnly: true });

      expect([...handlers.keys()].sort()).toEqual([...CONNECT_MCP_READ_ONLY_TOOL_NAMES].sort());
      expect(handlers.size).toBe(8);
    });

    it('leaves out connect_lookup, which provisions a wallet for a recipient who has none', () => {
      const { server, handlers } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient, { readOnly: true });

      expect(handlers.has('connect_lookup')).toBe(false);
      expect(handlers.has('connect_lookup_exposed')).toBe(true);
    });

    it('does not accept a wallet address in connect_lookup_exposed', () => {
      const exposedSchema = (readOnly: boolean) => {
        const { server, schemas } = createMockServer();
        registerTools(server, { request: vi.fn() } as unknown as ConnectClient, { readOnly });
        return z.object(schemas.get('connect_lookup_exposed') as z.ZodRawShape);
      };
      const wallet = { recipient: { type: 'wallet', id: '0x503a04D04E00d9b0C0898e2D7A16B857BE6cdAF0' } };
      const handle = { recipient: { type: 'twitter', username: 'alice' } };
      const connectUser = { recipient: { type: 'username', id: 'alice' } };

      expect(exposedSchema(true).safeParse(wallet).success).toBe(false);
      expect(exposedSchema(true).safeParse(handle).success).toBe(true);
      expect(exposedSchema(true).safeParse(connectUser).success).toBe(true);
      // The full server is unchanged.
      expect(exposedSchema(false).safeParse(wallet).success).toBe(true);
    });

    it('does not mention wallet input in the read-only connect_lookup_exposed description', () => {
      const { server, descriptions } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient, { readOnly: true });

      expect(descriptions.get('connect_lookup_exposed')).toContain('a wallet address is not accepted');
      expect(descriptions.get('connect_lookup_exposed')).not.toContain('exposed wallet');
    });

    it('never registers a tool that spends funds or needs a key', () => {
      const { server, handlers } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient, { readOnly: true });

      for (const name of [...SPEND_TOOLS, 'connect_me', 'connect_drop_balance', 'connect_drop_status']) {
        expect(handlers.has(name), `${name} must not be offered read-only`).toBe(false);
      }
    });

    it('only lists tools annotated readOnlyHint', () => {
      const { server, annotations } = createMockServer();
      registerTools(server, { request: vi.fn() } as unknown as ConnectClient);

      for (const name of CONNECT_MCP_READ_ONLY_TOOL_NAMES) {
        expect(annotations.get(name)?.readOnlyHint, `${name} is listed read-only but not annotated`).toBe(true);
      }
    });

    it('still calls the same API as the full set', async () => {
      const { server, handlers } = createMockServer();
      const request = vi.fn().mockResolvedValue({ content: [] });
      registerTools(server, { request } as unknown as ConnectClient, { readOnly: true });

      await handlers.get('connect_get_chains')!({});
      expect(request).toHaveBeenCalledWith({ method: 'GET', path: '/chains', authenticated: false });
    });
  });

  it('keeps connect_drop_balance and connect_drop_status read-only despite their /drop paths', () => {
    const { server, annotations } = createMockServer();
    registerTools(server, { request: vi.fn() } as unknown as ConnectClient);

    expect(annotations.get('connect_drop_balance')!.readOnlyHint).toBe(true);
    expect(annotations.get('connect_drop_status')!.readOnlyHint).toBe(true);
  });
});
