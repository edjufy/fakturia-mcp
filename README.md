# edjufy Fakturia API MCP

MCP (Model Context Protocol) server for the [Fakturia](https://www.fakturia.de) billing and subscription management API. Exposes all Fakturia REST API endpoints as MCP tools for use with Claude Code and other MCP-compatible clients.

## Features

- **123 tools** covering all Fakturia API endpoints across 14 domains
- Domains: Customers, Contracts, Invoices, Items, Orders, Accounts, Subscriptions, Credit Notes, Webhooks, Reports, Activities, User Logins, Discounts/Coupons, Projects
- Full CRUD operations, contract lifecycle management, billing, reporting, and more
- Comprehensive tool descriptions and parameter documentation via Zod schemas

## API Hosts

| Environment | Host |
|-------------|------|
| Production  | `https://api.fakturia.de` |
| Sandbox     | `https://sandbox.fakturia.de` |

## Getting an API Key

1. Log in to your Fakturia account at [app.fakturia.de](https://app.fakturia.de)
2. Navigate to **Settings > API** in the backend
3. Make sure your Fakturia plan includes API access
4. Activate the API for at least one project
5. Generate an API key
6. Add your client's IP address to the IP whitelist for the project

For more details, see the [Fakturia API documentation](https://api.fakturia.de/documentation/) and the [Fakturia Wiki: REST API](https://wiki.fakturia.de/wiki/REST%20API/).

## Prerequisites

- Node.js 22+ (see `.nvmrc`)
- pnpm

## Setup

```bash
pnpm install
pnpm bundle
```

## Claude Code Setup

Add the following to your `.mcp.json` (project-level or `~/.claude/.mcp.json` for global):

```json
{
  "mcpServers": {
    "fakturia": {
      "command": "node",
      "args": ["<path-to-repo>/bundle/fakturia-mcp.mjs"],
      "env": {
        "FAKTURIA_API_HOST": "https://sandbox.fakturia.de",
        "FAKTURIA_API_KEY": "<your-api-key>"
      }
    }
  }
}
```

Replace `<path-to-repo>` with the absolute path to this repository and `<your-api-key>` with your Fakturia API key.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `FAKTURIA_API_HOST` | Yes | API base URL (`https://api.fakturia.de` or `https://sandbox.fakturia.de`) |
| `FAKTURIA_API_KEY` | Yes | Your Fakturia API key |
| `FAKTURIA_API_INSECURE` | No | Set to `1` to disable TLS certificate validation (local dev only) |

## API Reference

- [Fakturia API Documentation](https://api.fakturia.de/documentation/)
- [OpenAPI Spec](docs/api/fakturia-openapi.json) (OpenAPI 3.0.1)
