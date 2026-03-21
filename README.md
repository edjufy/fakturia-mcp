# edjufy Fakturia API MCP

MCP (Model Context Protocol) server for the [Fakturia](https://www.fakturia.de) billing and subscription management API. Exposes all Fakturia REST API endpoints as MCP tools for use with Claude Code and other MCP-compatible clients.

## Features

- **123 tools** covering all Fakturia API endpoints across 14 domains
- Domains: Customers, Contracts, Invoices, Items, Orders, Accounts, Subscriptions, Credit Notes, Webhooks, Reports, Activities, User Logins, Discounts/Coupons, Projects
- Full CRUD operations, contract lifecycle management, billing, reporting, and more
- Comprehensive tool descriptions and parameter documentation via Zod schemas

## API Hosts

| Environment | API Host | Backoffice |
|-------------|----------|------------|
| Production  | `https://api.fakturia.de` | [backoffice.fakturia.de](https://backoffice.fakturia.de) |
| Sandbox     | `https://api.sandbox.fakturia.de` | [backoffice.sandbox.fakturia.de](https://backoffice.sandbox.fakturia.de) |

API documentation is available at `/documentation/` on each API host (e.g. `https://api.fakturia.de/documentation/`).

## Getting an API Key

1. Log in to the Fakturia backoffice ([backoffice.fakturia.de](https://backoffice.fakturia.de) or [backoffice.sandbox.fakturia.de](https://backoffice.sandbox.fakturia.de) for sandbox)
2. Make sure your Fakturia plan includes API access
3. Navigate to your project settings and configure the API interface (*API-Schnittstelle konfigurieren*)
4. Activate the API for the project
5. Generate an API key
6. Configure the IP whitelist for the project (add your client's IP address, or leave empty to allow all)

For more details, see the [Fakturia Wiki: REST API](https://wiki.fakturia.de/wiki/REST%20API/).

## Prerequisites

- Node.js 24+ (see `.nvmrc`)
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
        "FAKTURIA_API_HOST": "https://api.sandbox.fakturia.de",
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
| `FAKTURIA_API_HOST` | Yes | API base URL (`https://api.fakturia.de` or `https://api.sandbox.fakturia.de`) |
| `FAKTURIA_API_KEY` | Yes | Your Fakturia API key |
| `FAKTURIA_API_INSECURE` | No | Set to `1` to disable TLS certificate validation (local dev only) |

## API Reference

- [Fakturia API Documentation](https://api.fakturia.de/documentation/)
- [OpenAPI Spec](docs/api/fakturia-openapi.json) (OpenAPI 3.0.1)
