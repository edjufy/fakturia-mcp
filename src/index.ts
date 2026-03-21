import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { FakturiaApiClient } from './client.js';
import { registerProjectTools } from './tools/projects.js';
import { registerCustomerTools } from './tools/customers.js';
import { registerContractTools } from './tools/contracts.js';
import { registerInvoiceTools } from './tools/invoices.js';
import { registerCreditNoteTools } from './tools/credit-notes.js';
import { registerAccountTools } from './tools/accounts.js';
import { registerItemTools } from './tools/items.js';
import { registerOrderTools } from './tools/orders.js';
import { registerActivityTools } from './tools/activities.js';
import { registerSubscriptionTools } from './tools/subscriptions.js';
import { registerUserLoginTools } from './tools/user-logins.js';
import { registerWebhookTools } from './tools/webhooks.js';
import { registerReportTools } from './tools/reports.js';
import { registerDiscountTools } from './tools/discounts.js';

const LOG_PREFIX = '[fakturia-mcp]';

try {
    const apiHost = process.env.FAKTURIA_API_HOST;
    const apiKey = process.env.FAKTURIA_API_KEY;

    if (!apiHost) {
        console.error(`${LOG_PREFIX} FAKTURIA_API_HOST environment variable is required`);
        process.exit(1);
    }
    if (!apiKey) {
        console.error(`${LOG_PREFIX} FAKTURIA_API_KEY environment variable is required`);
        process.exit(1);
    }

    if (process.env.FAKTURIA_API_INSECURE === '1') {
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    }

    const client = new FakturiaApiClient(apiHost, apiKey);

    const server = new McpServer({
        name: 'fakturia',
        version: '1.0.0',
    });

    registerProjectTools(server, client);
    registerCustomerTools(server, client);
    registerContractTools(server, client);
    registerInvoiceTools(server, client);
    registerCreditNoteTools(server, client);
    registerAccountTools(server, client);
    registerItemTools(server, client);
    registerOrderTools(server, client);
    registerActivityTools(server, client);
    registerSubscriptionTools(server, client);
    registerUserLoginTools(server, client);
    registerWebhookTools(server, client);
    registerReportTools(server, client);
    registerDiscountTools(server, client);

    const transport = new StdioServerTransport();
    await server.connect(transport);
} catch (err) {
    console.error(`${LOG_PREFIX} Fatal error:`, err);
    process.exit(1);
}
