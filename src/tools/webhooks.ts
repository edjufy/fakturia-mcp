import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult } from './util.js';
import { z } from 'zod';

export function registerWebhookTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_webhooks',
        'Retrieve all webhook configurations from Fakturia. Returns a list of every webhook endpoint configured in the account, including their URLs, descriptions, active/inactive status, and the events they are subscribed to. Webhooks are used to receive real-time notifications when events occur in Fakturia (e.g. invoice created, payment received, contract changed).',
        {},
        async () => {
            try {
                const data = await client.get('/Webhooks');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_webhook',
        'Create a new webhook configuration in Fakturia. A webhook sends HTTP POST notifications to your specified URL whenever subscribed events occur (e.g. invoice created, payment received, subscription changed). Optionally specify an email address for error notifications, a description, whether the webhook is active, and which events to subscribe to.',
        {
            hookUrl: z
                .string()
                .describe('The URL that Fakturia will send HTTP POST webhook notifications to. Must be a publicly accessible HTTPS endpoint.'),
            hookEmail: z
                .string()
                .optional()
                .describe('An email address to receive notifications when webhook delivery fails (e.g. endpoint unreachable, HTTP errors).'),
            description: z
                .string()
                .optional()
                .describe('A human-readable description for this webhook configuration, helping to identify its purpose.'),
            active: z
                .boolean()
                .optional()
                .describe('When true, the webhook is active and will send notifications. When false, the webhook is paused and no notifications are sent. Defaults to true if omitted.'),
            events: z
                .array(z.string())
                .optional()
                .describe('List of event types to subscribe to (e.g. "invoice.created", "payment.received", "contract.changed"). If omitted, the webhook receives all event types.'),
        },
        async ({ hookUrl, hookEmail, description, active, events }) => {
            try {
                const body: Record<string, unknown> = { hookUrl };
                if (hookEmail !== undefined) body.hookEmail = hookEmail;
                if (description !== undefined) body.description = description;
                if (active !== undefined) body.active = active;
                if (events !== undefined) body.events = events;
                const data = await client.post('/Webhooks', body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'disable_webhook',
        'Disable a webhook configuration by its UUID. Sets the webhook to inactive so it stops sending HTTP POST notifications. The webhook configuration is preserved and can be re-enabled later. Use this to temporarily pause notifications without deleting the webhook.',
        {
            uuid: z
                .string()
                .describe('The unique UUID identifier of the webhook configuration to disable.'),
        },
        async ({ uuid }) => {
            try {
                const data = await client.post(`/Webhooks/${encodeURIComponent(uuid)}/disable`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_webhook_job',
        'Retrieve a single webhook notification job by its UUID. Returns the full details of a webhook delivery attempt, including the event that triggered it, the request payload sent to the endpoint, the HTTP response received, delivery status (success, failed, pending), and timestamps. Useful for debugging webhook delivery issues.',
        {
            uuid: z
                .string()
                .describe('The unique UUID identifier of the webhook job (notification) to retrieve.'),
        },
        async ({ uuid }) => {
            try {
                const data = await client.get(`/WebhookJobs/${encodeURIComponent(uuid)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
