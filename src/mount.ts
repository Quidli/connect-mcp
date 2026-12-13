import type { IRouter, Request, Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { AnonymousToolQuota } from './anonymous-quota.js';
import { createHostedClientConfig, loadAnonymousQuotaConfig } from './config.js';
import { createMcpServer } from './create-mcp-server.js';
import { gateHostedMcpRequest } from './hosted-gate.js';
import { resolveRequestHost } from './request-host.js';

export { resolveRequestHost } from './request-host.js';

/**
 * Path of the read-only endpoint: same server, but only the tools in
 * CONNECT_MCP_READ_ONLY_TOOL_NAMES. For clients and directories that must not
 * be offered a tool that can move funds.
 */
export const CONNECT_MCP_READ_ONLY_PATH = '/read';

export interface ConnectMcpMountOptions {
  baseUrl: string;
  env?: NodeJS.ProcessEnv;
  anonymousQuota?: AnonymousToolQuota;
}

function sendJsonRpcError(
  res: Response,
  status: number,
  message: string,
  options?: { code?: number; retryAfterSec?: number },
): void {
  if (res.headersSent) {
    return;
  }
  if (options?.retryAfterSec) {
    res.setHeader('Retry-After', String(options.retryAfterSec));
  }
  res.status(status).json({
    jsonrpc: '2.0',
    error: {
      code: options?.code ?? -32001,
      message,
    },
    id: null,
  });
}

export function resolveEmbeddedApiBaseUrl(port: number, env: NodeJS.ProcessEnv = process.env): string {
  const fromEnv = env.CONNECT_MCP_API_BASE_URL?.trim() || env.CONNECT_API_BASE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }
  return `http://127.0.0.1:${port}`;
}

export function isConnectMcpHost(hostname: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const configured = env.CONNECT_MCP_HOSTS?.split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);

  const normalized = hostname.toLowerCase();
  if (configured?.length) {
    return configured.includes(normalized);
  }

  return (
    normalized === 'mcp.connect.quid.li' ||
    normalized === 'mcp.staging.connect.quid.li' ||
    normalized.endsWith('.mcp.connect.quid.li')
  );
}

// The MCP SDK's StreamableHTTPServerTransport requires the Accept header to
// name BOTH application/json and text/event-stream literally, and rejects
// anything else with 406. That is stricter than HTTP content negotiation: a
// wildcard Accept (the default for curl, fetch and most HTTP libraries, and
// for clients that omit the header entirely) does accept both, but is still
// refused. Directory health checkers and plain HTTP integrators hit this.
//
// So rewrite the header to the canonical form whenever the client's own Accept
// already permits both types (absent, wildcard, or the relevant type
// wildcards). A client that genuinely accepts neither is left alone and still
// gets its 406.
const CANONICAL_ACCEPT = 'application/json, text/event-stream';

type NormalizableRequest = Pick<Request, 'headers'> & { rawHeaders?: string[] };

// The SDK's StreamableHTTPServerTransport (>= 1.26) is a wrapper that converts the
// Node request into a web-standard Request using @hono/node-server. That converter
// rebuilds the header set from `req.rawHeaders` and never reads `req.headers`, so
// writing only `req.headers.accept` is invisible to the transport and the 406 still
// fires. Write both: `headers` for anything else in the stack, `rawHeaders` for the
// SDK. Duplicate Accept entries are collapsed, because `new Headers()` would comma
// join them back into a value we did not intend.
function setAcceptHeader(req: NormalizableRequest, value: string): void {
  req.headers.accept = value;

  const raw = req.rawHeaders;
  if (!Array.isArray(raw)) {
    return;
  }

  const rebuilt: string[] = [];
  let written = false;
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const key = raw[i]!;
    if (key.toLowerCase() === 'accept') {
      if (!written) {
        rebuilt.push(key, value);
        written = true;
      }
      continue;
    }
    rebuilt.push(key, raw[i + 1]!);
  }
  if (!written) {
    rebuilt.push('Accept', value);
  }

  raw.length = 0;
  raw.push(...rebuilt);
}

export function normalizeAcceptHeader(req: NormalizableRequest): void {
  const raw = req.headers.accept;
  const value = Array.isArray(raw) ? raw.join(',') : (raw ?? '');

  // No Accept header means "anything" per RFC 9110.
  if (!value.trim()) {
    setAcceptHeader(req, CANONICAL_ACCEPT);
    return;
  }

  const types = value
    .split(',')
    .map((part) => part.split(';')[0]!.trim().toLowerCase())
    .filter(Boolean);

  const permits = (type: string): boolean =>
    types.includes(type) || types.includes('*/*') || types.includes(`${type.split('/')[0]}/*`);

  if (permits('application/json') && permits('text/event-stream')) {
    setAcceptHeader(req, CANONICAL_ACCEPT);
  }
}

// A browser refuses a cross-origin MCP call unless the server opts in, which is
// why a page cannot call this endpoint today. Only the anonymous surface is
// opened: x-api-key and authorization are deliberately absent from the allowed
// headers, so a browser cannot send a key at all, and credentials are never allowed, so cookies
// are not attached either. Keyed calls stay server-side, where they belong.
const CORS_ALLOW_HEADERS = 'content-type, accept, mcp-protocol-version';

export function applyCorsHeaders(res: Pick<Response, 'setHeader'>): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', CORS_ALLOW_HEADERS);
  res.setHeader('Access-Control-Max-Age', '86400');
}

export function mountConnectMcpHttp(router: IRouter, options: ConnectMcpMountOptions): void {
  const { baseUrl } = options;
  const env = options.env ?? process.env;
  const anonymousQuota = options.anonymousQuota ?? AnonymousToolQuota.fromConfig(loadAnonymousQuotaConfig(env));

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'quidli-connect-mcp' });
  });

  // Answered before the hosted gate on purpose: a preflight carries no body and
  // no key, so running it through the gate would spend anonymous quota on a
  // request that is not a tool call, and could answer it with a 429.
  const preflight = (_req: Request, res: Response) => {
    applyCorsHeaders(res);
    res.status(204).end();
  };
  router.options('/', preflight);
  router.options(CONNECT_MCP_READ_ONLY_PATH, preflight);

  // Stateless mode: each request creates a fresh server+transport.
  // No in-memory session map, so Cloud Run restarts / multiple instances
  // never cause "Missing or invalid MCP session" errors.
  const handle = (readOnly: boolean) => async (req: Request, res: Response) => {
    normalizeAcceptHeader(req);
    applyCorsHeaders(res);

    const gate = gateHostedMcpRequest(req, { env, anonymousQuota });
    if (!gate.ok) {
      sendJsonRpcError(res, gate.status, gate.message, {
        code: gate.code,
        retryAfterSec: gate.retryAfterSec,
      });
      return;
    }

    try {
      const server = createMcpServer(createHostedClientConfig(gate.apiKey, baseUrl), { readOnly });
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined, // stateless — no session tracking
        enableJsonResponse: true,
      });

      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);

      res.on('close', () => {
        transport.close().catch(() => undefined);
        server.close().catch(() => undefined);
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      console.error('MCP HTTP error:', message);
      sendJsonRpcError(res, 500, message);
    }
  };

  // Registered before '/' so the full tool set is never served on this path.
  router.all(CONNECT_MCP_READ_ONLY_PATH, handle(true));
  router.all('/', handle(false));
}
