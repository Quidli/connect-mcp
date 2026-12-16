# Quidli Connect — Claude Desktop Extension (`.mcpb`)

Packages `@quidli/connect-mcp` as a one-click **Claude Desktop Extension** (`.mcpb`) with the Quidli Connect icon and a native `Connect API Key` configuration field.

## Build the `.mcpb` bundle

From this directory:

```bash
npx -y @anthropic-ai/mcpb validate manifest.json
npx -y @anthropic-ai/mcpb pack
```

## Install in Claude Desktop

1. Open **Claude Desktop → Settings → Extensions → Advanced settings → Install Extension...**
2. Select the generated `.mcpb` file.
3. *(Optional)* Enter your [Connect API key](https://connect.quidli.xyz) when prompted to enable `connect_me`, payouts (`connect_drop`), and trust writes. Payouts also need **Payments** and a funded Agent wallet on the [Agents page](https://connect.quidli.xyz/agents).
