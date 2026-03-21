import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

const currencyEnum = z.enum([
    'EUR', 'USD', 'CHF', 'GBP', 'DKK', 'NOK', 'SEK',
    'BGN', 'BYN', 'CZK', 'HRK', 'HUF', 'ISK', 'PLN',
    'RON', 'RUB', 'UAH', 'TRY',
]);

const documentDeliveryModeEnum = z.enum(['EMAIL', 'NONE']);

export function registerInvoiceTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_invoices',
        'Retrieve a list of invoices from Fakturia with optional filters. Supports filtering by customer, contract, date range, currency, delivery mode, and payment status. Use extendedData to include pay-items and additional details (slower).',
        {
            customerNumber: z
                .string()
                .optional()
                .describe('Filter by customer number to retrieve invoices for a specific customer.'),
            contractNumber: z
                .number()
                .optional()
                .describe('Filter by contract number to retrieve invoices linked to a specific contract.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the date range filter in YYYY-MM-DD format. Only invoices on or after this date are returned.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the date range filter in YYYY-MM-DD format. Only invoices on or before this date are returned.'),
            currency: currencyEnum
                .optional()
                .describe('Filter by invoice currency (e.g. EUR, USD, CHF).'),
            documentDeliveryMode: documentDeliveryModeEnum
                .optional()
                .describe('Filter by document delivery mode. EMAIL means the invoice is sent via email, NONE means no automatic delivery.'),
            unpaidOnly: z
                .boolean()
                .optional()
                .describe('When true, only unpaid invoices are returned.'),
            extendedData: z
                .boolean()
                .optional()
                .describe('When true, loads additional data such as pay-items for each invoice. Increases execution time significantly.'),
        },
        async ({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, unpaidOnly, extendedData }) => {
            try {
                const params = buildParams({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, unpaidOnly, extendedData });
                const data = await client.get('/Invoices', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_invoice',
        'Retrieve a single invoice by its invoice number from Fakturia. Returns complete invoice details including status, amounts, line items, customer information, and payment data.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice to retrieve.'),
        },
        async ({ invoiceNumber }) => {
            try {
                const data = await client.get(`/Invoices/${encodeURIComponent(invoiceNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_invoice_document',
        'Retrieve the PDF document for a specific invoice from Fakturia. Returns the invoice PDF as base64 encoded data, which can be decoded and saved as a PDF file.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice whose PDF document should be retrieved.'),
        },
        async ({ invoiceNumber }) => {
            try {
                const data = await client.get(`/Invoices/${encodeURIComponent(invoiceNumber)}/Document`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'pay_invoice',
        'Mark an invoice as paid in Fakturia. Optionally specify the payment date and amount. If no pay date is provided, the current date is used. If no amount is provided, the full outstanding amount is assumed.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice to mark as paid.'),
            payDate: z
                .string()
                .optional()
                .describe('The date when payment was received in YYYY-MM-DD format. Defaults to the current date if not specified.'),
            payAmount: z
                .number()
                .optional()
                .describe('The amount paid. If not specified, the full outstanding invoice amount is used.'),
        },
        async ({ invoiceNumber, payDate, payAmount }) => {
            try {
                const body: Record<string, unknown> = {};
                if (payDate !== undefined) body.payDate = payDate;
                if (payAmount !== undefined) body.payAmount = payAmount;
                const data = await client.post(`/Invoices/${encodeURIComponent(invoiceNumber)}/Pay`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'cancel_invoice',
        'Cancel an invoice in Fakturia. This creates a cancellation (credit note) for the invoice. Optionally control whether a cancellation email is sent to the customer and whether to use the invoice address for the cancellation document.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice to cancel.'),
            sendMailToCustomer: z
                .boolean()
                .optional()
                .describe('When true, sends a cancellation notification email to the customer.'),
            useInvoiceAddress: z
                .boolean()
                .optional()
                .describe('When true, uses the original invoice address for the cancellation document instead of the current customer address.'),
        },
        async ({ invoiceNumber, sendMailToCustomer, useInvoiceAddress }) => {
            try {
                const params = buildParams({ sendMailToCustomer, useInvoiceAddress });
                const data = await client.post(`/Invoices/${encodeURIComponent(invoiceNumber)}/Cancel`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'reopen_invoice',
        'Reopen a previously paid or cancelled invoice in Fakturia, setting it back to unpaid status. Optionally skip creating a debit entry when reopening.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice to reopen.'),
            skipDebit: z
                .boolean()
                .optional()
                .describe('When true, skips creating a debit entry when reopening the invoice. Useful when the debit should not be recorded.'),
        },
        async ({ invoiceNumber, skipDebit }) => {
            try {
                const params = buildParams({ skipDebit });
                const data = await client.post(`/Invoices/${encodeURIComponent(invoiceNumber)}/Reopen`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'rebill_invoice',
        'Rebill an existing invoice in Fakturia. This generates a new invoice based on the original one. Use the interimBilling flag to indicate whether this is an interim billing cycle.',
        {
            invoiceNumber: z
                .string()
                .describe('The unique invoice number identifying the invoice to rebill.'),
            interimBilling: z
                .boolean()
                .optional()
                .describe('When true, treats the rebilling as an interim (mid-cycle) billing rather than a full billing cycle.'),
        },
        async ({ invoiceNumber, interimBilling }) => {
            try {
                const params = buildParams({ interimBilling });
                const data = await client.post(`/Invoices/${encodeURIComponent(invoiceNumber)}/Rebill`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'list_invoice_corrections',
        'Retrieve a list of invoice corrections from Fakturia with optional filters. Invoice corrections are adjustments made to existing invoices. Supports filtering by customer, contract, date range, currency, and delivery mode.',
        {
            customerNumber: z
                .string()
                .optional()
                .describe('Filter by customer number to retrieve invoice corrections for a specific customer.'),
            contractNumber: z
                .number()
                .optional()
                .describe('Filter by contract number to retrieve invoice corrections linked to a specific contract.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start of the date range filter in YYYY-MM-DD format. Only corrections on or after this date are returned.'),
            dateTo: z
                .string()
                .optional()
                .describe('End of the date range filter in YYYY-MM-DD format. Only corrections on or before this date are returned.'),
            currency: currencyEnum
                .optional()
                .describe('Filter by invoice correction currency (e.g. EUR, USD, CHF).'),
            documentDeliveryMode: documentDeliveryModeEnum
                .optional()
                .describe('Filter by document delivery mode. EMAIL means the correction is sent via email, NONE means no automatic delivery.'),
            extendedData: z
                .boolean()
                .optional()
                .describe('When true, loads additional data for each invoice correction. Increases execution time significantly.'),
        },
        async ({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, extendedData }) => {
            try {
                const params = buildParams({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, extendedData });
                const data = await client.get('/InvoiceCorrections', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_invoice_correction',
        'Retrieve a single invoice correction by its number from Fakturia. Returns complete details of the correction including adjusted amounts, line items, and the reference to the original invoice.',
        {
            invoiceCorrectionNumber: z
                .string()
                .describe('The unique invoice correction number identifying the correction to retrieve.'),
        },
        async ({ invoiceCorrectionNumber }) => {
            try {
                const data = await client.get(`/InvoiceCorrections/${encodeURIComponent(invoiceCorrectionNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_invoice_correction_document',
        'Retrieve the PDF document for a specific invoice correction from Fakturia. Returns the correction PDF as base64 encoded data, which can be decoded and saved as a PDF file.',
        {
            invoiceCorrectionNumber: z
                .string()
                .describe('The unique invoice correction number identifying the correction whose PDF document should be retrieved.'),
        },
        async ({ invoiceCorrectionNumber }) => {
            try {
                const data = await client.get(`/InvoiceCorrections/${encodeURIComponent(invoiceCorrectionNumber)}/Document`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
