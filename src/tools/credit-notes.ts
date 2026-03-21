import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerCreditNoteTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_credit_notes',
        'Retrieve credit notes from Fakturia with optional filters. Returns a list of credit notes matching the specified criteria, including customer and contract associations, amounts, dates, and payment status. Use filters to narrow results by customer, contract, date range, currency, delivery mode, or payment status.',
        {
            customerNumber: z
                .string()
                .optional()
                .describe('Filter by customer number to retrieve credit notes for a specific customer.'),
            contractNumber: z
                .number()
                .optional()
                .describe('Filter by contract number to retrieve credit notes linked to a specific contract.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start date for filtering credit notes (inclusive). Format: YYYY-MM-DD.'),
            dateTo: z
                .string()
                .optional()
                .describe('End date for filtering credit notes (inclusive). Format: YYYY-MM-DD.'),
            currency: z
                .enum(['EUR', 'USD', 'CHF', 'GBP', 'CAD', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'AUD', 'BRL', 'MXN', 'ARS', 'CLP', 'COP', 'PEN', 'UYU'])
                .optional()
                .describe('Filter by currency code (e.g. EUR, USD, CHF, GBP).'),
            documentDeliveryMode: z
                .enum(['EMAIL', 'NONE'])
                .optional()
                .describe('Filter by document delivery mode. EMAIL = sent via email, NONE = no automatic delivery.'),
            unpaidOnly: z
                .boolean()
                .optional()
                .describe('When true, only return credit notes that are open / not fully paid.'),
        },
        async ({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, unpaidOnly }) => {
            try {
                const params = buildParams({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode, unpaidOnly });
                const data = await client.get('/CreditNotes', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_credit_note',
        'Retrieve a single credit note by its unique credit note number. Returns the full credit note details including line items, amounts, tax information, customer and contract references, payment status, and document metadata.',
        {
            creditNoteNumber: z
                .string()
                .describe('The unique credit note number identifying the credit note to retrieve.'),
        },
        async ({ creditNoteNumber }) => {
            try {
                const data = await client.get(`/CreditNotes/${encodeURIComponent(creditNoteNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_credit_note_document',
        'Retrieve the PDF document for a specific credit note. Returns the credit note document as base64-encoded PDF data, which can be decoded and saved as a PDF file for viewing or printing.',
        {
            creditNoteNumber: z
                .string()
                .describe('The unique credit note number identifying the credit note whose PDF document should be retrieved.'),
        },
        async ({ creditNoteNumber }) => {
            try {
                const data = await client.get(`/CreditNotes/${encodeURIComponent(creditNoteNumber)}/Document`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'list_credit_note_corrections',
        'Retrieve credit note corrections from Fakturia with optional filters. Credit note corrections are issued to amend previously created credit notes. Returns a list of corrections matching the specified criteria, including references to the original credit notes, amounts, and dates.',
        {
            customerNumber: z
                .string()
                .optional()
                .describe('Filter by customer number to retrieve corrections for a specific customer.'),
            contractNumber: z
                .number()
                .optional()
                .describe('Filter by contract number to retrieve corrections linked to a specific contract.'),
            dateFrom: z
                .string()
                .optional()
                .describe('Start date for filtering credit note corrections (inclusive). Format: YYYY-MM-DD.'),
            dateTo: z
                .string()
                .optional()
                .describe('End date for filtering credit note corrections (inclusive). Format: YYYY-MM-DD.'),
            currency: z
                .enum(['EUR', 'USD', 'CHF', 'GBP', 'CAD', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'AUD', 'BRL', 'MXN', 'ARS', 'CLP', 'COP', 'PEN', 'UYU'])
                .optional()
                .describe('Filter by currency code (e.g. EUR, USD, CHF, GBP).'),
            documentDeliveryMode: z
                .enum(['EMAIL', 'NONE'])
                .optional()
                .describe('Filter by document delivery mode. EMAIL = sent via email, NONE = no automatic delivery.'),
        },
        async ({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode }) => {
            try {
                const params = buildParams({ customerNumber, contractNumber, dateFrom, dateTo, currency, documentDeliveryMode });
                const data = await client.get('/CreditNoteCorrections', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_credit_note_correction',
        'Retrieve a single credit note correction by its unique correction number. Returns the full correction details including line items, amounts, tax information, references to the original credit note, customer and contract associations, and document metadata.',
        {
            creditNoteCorrectionNumber: z
                .string()
                .describe('The unique credit note correction number identifying the correction to retrieve.'),
        },
        async ({ creditNoteCorrectionNumber }) => {
            try {
                const data = await client.get(`/CreditNoteCorrections/${encodeURIComponent(creditNoteCorrectionNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_credit_note_correction_document',
        'Retrieve the PDF document for a specific credit note correction. Returns the correction document as base64-encoded PDF data, which can be decoded and saved as a PDF file for viewing or printing.',
        {
            creditNoteCorrectionNumber: z
                .string()
                .describe('The unique credit note correction number identifying the correction whose PDF document should be retrieved.'),
        },
        async ({ creditNoteCorrectionNumber }) => {
            try {
                const data = await client.get(`/CreditNoteCorrections/${encodeURIComponent(creditNoteCorrectionNumber)}/Document`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
