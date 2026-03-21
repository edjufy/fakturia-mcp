import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerActivityTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_activities',
        'Retrieve all activities from Fakturia, optionally filtered by customer, performance date range, scheduled date range, or billing status. Activities represent billable usage or consumption records that can be invoiced. Use dateFrom/dateTo to filter by when the activity was performed, and scheduledFrom/scheduledTo to filter by when it is scheduled for billing. Set unbilledOnly to true to find activities that have not yet been included on an invoice.',
        {
            customerNumber: z
                .string()
                .optional()
                .describe('Filter activities by customer number. Only activities belonging to this customer will be returned.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the performance date range filter in YYYY-MM-DD format. Only activities performed on or after this date are returned.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the performance date range filter in YYYY-MM-DD format. Only activities performed on or before this date are returned.'),
            scheduledFrom: z
                .string()
                .optional()
                .describe('Start of the scheduled date range filter in YYYY-MM-DD format. Only activities scheduled on or after this date are returned.'),
            scheduledTo: z
                .string()
                .optional()
                .describe('End of the scheduled date range filter in YYYY-MM-DD format. Only activities scheduled on or before this date are returned.'),
            unbilledOnly: z
                .boolean()
                .optional()
                .describe('When true, only activities that have not yet been billed (i.e. not yet included on an invoice) are returned.'),
        },
        async ({ customerNumber, dateFrom, dateTo, scheduledFrom, scheduledTo, unbilledOnly }) => {
            try {
                const params = buildParams({ customerNumber, dateFrom, dateTo, scheduledFrom, scheduledTo, unbilledOnly });
                const data = await client.get('/Activities', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_contract_activities',
        'Retrieve all activities for a specific contract, optionally filtered by performance date range. Returns all billable usage and consumption records associated with the given contract number. Use dateFrom and dateTo to narrow results to a specific time period.',
        {
            contractNumber: z
                .number()
                .describe('The contract number whose activities should be retrieved.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the performance date range filter in YYYY-MM-DD format. Only activities performed on or after this date are returned.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the performance date range filter in YYYY-MM-DD format. Only activities performed on or before this date are returned.'),
        },
        async ({ contractNumber, dateFrom, dateTo }) => {
            try {
                const params = buildParams({ dateFrom, dateTo });
                const data = await client.get(`/Contracts/${encodeURIComponent(contractNumber)}/Activities`, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_activity',
        'Create a new activity record for a contract. An activity represents a billable usage or consumption event (e.g. API calls, hours worked, units consumed) that will be included on a future invoice. Requires an item number and quantity at minimum. Optionally override the unit price, add a description, set the performance date range, or schedule the activity for a specific billing date.',
        {
            contractNumber: z
                .number()
                .describe('The contract number to create the activity for.'),
            itemNumber: z
                .string()
                .describe('The item number (product/service SKU) that this activity records usage for.'),
            quantity: z
                .number()
                .describe('The quantity of the item consumed or used in this activity.'),
            individualPrice: z
                .number()
                .optional()
                .describe('Override the default unit price for this activity. If omitted, the price from the item catalog is used.'),
            description: z
                .string()
                .optional()
                .describe('A free-text description for the activity, providing additional context about what was consumed or performed.'),
            performanceDateStart: z
                .string()
                .optional()
                .describe('The start date of the performance period in YYYY-MM-DD format. Indicates when the service or usage began.'),
            performanceDateEnd: z
                .string()
                .optional()
                .describe('The end date of the performance period in YYYY-MM-DD format. Indicates when the service or usage ended.'),
            scheduled: z
                .string()
                .optional()
                .describe('The scheduled billing date in YYYY-MM-DD format. If set, the activity will be included on the next invoice generated on or after this date.'),
        },
        async ({ contractNumber, itemNumber, quantity, individualPrice, description, performanceDateStart, performanceDateEnd, scheduled }) => {
            try {
                const body: Record<string, unknown> = { itemNumber, quantity };
                if (individualPrice !== undefined) body.individualPrice = individualPrice;
                if (description !== undefined) body.description = description;
                if (performanceDateStart !== undefined) body.performanceDateStart = performanceDateStart;
                if (performanceDateEnd !== undefined) body.performanceDateEnd = performanceDateEnd;
                if (scheduled !== undefined) body.scheduled = scheduled;
                const data = await client.post(`/Contracts/${encodeURIComponent(contractNumber)}/Activities`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'delete_activity',
        'Delete an activity by its UUID. Permanently removes the activity record from the system. Only unbilled activities can be deleted; activities that have already been included on an invoice cannot be removed.',
        {
            uuid: z
                .string()
                .describe('The unique UUID identifier of the activity to delete.'),
        },
        async ({ uuid }) => {
            try {
                const data = await client.delete(`/Activities/${encodeURIComponent(uuid)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
