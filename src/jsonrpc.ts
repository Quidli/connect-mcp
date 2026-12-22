export interface JsonRpcMessage {
  method: string;
  toolName?: string;
}

export function getJsonRpcMethod(body: unknown): string | undefined {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return undefined;
  }
  const method = (body as { method?: unknown }).method;
  return typeof method === 'string' ? method : undefined;
}

export function getJsonRpcToolName(body: unknown): string | undefined {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return undefined;
  }
  const params = (body as { params?: { name?: unknown } }).params;
  return typeof params?.name === 'string' ? params.name : undefined;
}

export function getJsonRpcMessages(body: unknown): JsonRpcMessage[] {
  const items = Array.isArray(body) ? body : [body];
  const messages: JsonRpcMessage[] = [];
  for (const item of items) {
    const method = getJsonRpcMethod(item);
    if (!method) {
      continue;
    }
    messages.push({
      method,
      toolName: getJsonRpcToolName(item),
    });
  }
  return messages;
}
