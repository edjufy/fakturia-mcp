import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerReportTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'create_customer_report',
        'Create a new customer report export in Fakturia. Generates an export file containing all customer data in the account. The report is processed asynchronously; use list_export_results or get_export_result to check the status and retrieve the generated document once ready.',
        {},
        async () => {
            try {
                const data = await client.post('/ReportCustomer');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_report',
        'Create a new contract report export in Fakturia. Generates an export file containing contract data, optionally filtered by date range. The report is processed asynchronously; use list_export_results or get_export_result to check the status and retrieve the generated document once ready.',
        {
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the date range filter in YYYY-MM-DD format. Only contracts active on or after this date are included.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the date range filter in YYYY-MM-DD format. Only contracts active on or before this date are included.'),
        },
        async ({ dateFrom, dateTo }) => {
            try {
                const params = buildParams({ dateFrom, dateTo });
                const data = await client.post('/ReportContracts', undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_mrr_report',
        'Create a new MRR (Monthly Recurring Revenue) report in Fakturia. Generates an export analyzing recurring revenue metrics. Optionally filter by date, currency, and whether to include draft contracts or activity-based revenue. The report can be contract-based (per-contract breakdown) or aggregated. Processed asynchronously; use list_export_results or get_export_result to check status and retrieve the document.',
        {
            dateTo: z
                .string()
                .optional()
                .describe('The reference date for the MRR calculation in YYYY-MM-DD format. MRR is calculated as of this date. If omitted, the current date is used.'),
            currency: z
                .string()
                .optional()
                .describe('Filter by currency code (e.g. EUR, USD). Only subscriptions billed in this currency are included in the MRR calculation.'),
            contractBased: z
                .boolean()
                .optional()
                .describe('When true, the report provides a per-contract breakdown of MRR. When false, MRR is aggregated across all contracts.'),
            includeDraft: z
                .boolean()
                .optional()
                .describe('When true, draft contracts (not yet activated) are included in the MRR calculation.'),
            includeActivities: z
                .boolean()
                .optional()
                .describe('When true, activity-based (usage/consumption) revenue is included in the MRR calculation in addition to subscription revenue.'),
        },
        async ({ dateTo, currency, contractBased, includeDraft, includeActivities }) => {
            try {
                const params = buildParams({ dateTo, currency, contractBased, includeDraft, includeActivities });
                const data = await client.post('/ReportMrr', undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_invoice_report',
        'Create a new invoice report export in Fakturia. Generates an export file containing invoice data for the specified date range. Optionally choose whether to include regular invoices, invoice corrections, or both. The report is processed asynchronously; use list_export_results or get_export_result to check the status and retrieve the generated document.',
        {
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the date range filter in YYYY-MM-DD format. Only invoices dated on or after this date are included.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the date range filter in YYYY-MM-DD format. Only invoices dated on or before this date are included.'),
            includeInvoices: z
                .boolean()
                .optional()
                .describe('When true, regular invoices are included in the report. Defaults to true if omitted.'),
            includeInvoiceCorrections: z
                .boolean()
                .optional()
                .describe('When true, invoice corrections (credit notes applied to invoices) are included in the report. Defaults to true if omitted.'),
        },
        async ({ dateFrom, dateTo, includeInvoices, includeInvoiceCorrections }) => {
            try {
                const params = buildParams({ dateFrom, dateTo, includeInvoices, includeInvoiceCorrections });
                const data = await client.post('/ReportInvoices', undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'list_export_results',
        'Retrieve all report export results from Fakturia. Returns metadata for every generated report export, including the report type, creation date, processing status (pending, completed, failed), and the UUID needed to download the document. Use this to check on the status of previously requested reports.',
        {},
        async () => {
            try {
                const data = await client.get('/ExportResults');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_export_result',
        'Retrieve a single export result by its UUID. Returns the metadata for a specific report export, including its type, creation date, processing status, file size, and download information. Use this to check if a specific report has finished processing before attempting to download the document.',
        {
            uuid: z
                .string()
                .describe('The unique UUID identifier of the export result to retrieve.'),
        },
        async ({ uuid }) => {
            try {
                const data = await client.get(`/ExportResults/${encodeURIComponent(uuid)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_export_result_document',
        'Retrieve the binary document for an export result. Downloads the actual report file (e.g. CSV, Excel) generated by a previous report request. The document content is returned as base64-encoded data. Only available after the export result status shows the report has completed processing.',
        {
            uuid: z
                .string()
                .describe('The unique UUID identifier of the export result whose document should be downloaded.'),
        },
        async ({ uuid }) => {
            try {
                const data = await client.get(`/ExportResults/${encodeURIComponent(uuid)}/Document`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
