import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerAccountTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_accounts',
        'Retrieve all accounts from Fakturia. Returns a list of every account in the system, including account numbers, associated customers, balances, credit limits, and booking account configuration.',
        {},
        async () => {
            try {
                const data = await client.get('/Accounts');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_account',
        'Create a new account in Fakturia. An account tracks financial transactions for a customer, such as prepaid balances or credit. Requires at minimum a customer number to associate the account with. Optionally set a credit limit, minimum charge, currency, and booking account references.',
        {
            accountNumber: z
                .string()
                .optional()
                .describe('Custom account number. If omitted, Fakturia will auto-generate one.'),
            customerNumber: z
                .string()
                .describe('The customer number to associate this account with.'),
            description: z
                .string()
                .optional()
                .describe('A human-readable description for the account.'),
            type: z
                .string()
                .optional()
                .describe('The account type (e.g. prepaid, credit).'),
            currency: z
                .string()
                .optional()
                .describe('The currency code for the account (e.g. EUR, USD).'),
            creditLimit: z
                .number()
                .optional()
                .describe('The maximum credit limit for the account.'),
            minimumCharge: z
                .number()
                .optional()
                .describe('The minimum charge amount for the account.'),
            debitAccount: z
                .string()
                .optional()
                .describe('The debit booking account reference for accounting purposes.'),
            creditAccount: z
                .string()
                .optional()
                .describe('The credit booking account reference for accounting purposes.'),
        },
        async ({ accountNumber, customerNumber, description, type, currency, creditLimit, minimumCharge, debitAccount, creditAccount }) => {
            try {
                const body: Record<string, unknown> = { customerNumber };
                if (accountNumber !== undefined) body.accountNumber = accountNumber;
                if (description !== undefined) body.description = description;
                if (type !== undefined) body.type = type;
                if (currency !== undefined) body.currency = currency;
                if (creditLimit !== undefined) body.creditLimit = creditLimit;
                if (minimumCharge !== undefined) body.minimumCharge = minimumCharge;
                if (debitAccount !== undefined) body.debitAccount = debitAccount;
                if (creditAccount !== undefined) body.creditAccount = creditAccount;
                const data = await client.post('/Accounts', body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_account',
        'Retrieve a single account by its account number. Returns full account details including the associated customer, balance, credit limit, currency, and booking account configuration.',
        {
            accountNumber: z
                .string()
                .describe('The unique account number of the account to retrieve.'),
        },
        async ({ accountNumber }) => {
            try {
                const data = await client.get(`/Accounts/${encodeURIComponent(accountNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_account',
        'Update an existing account in Fakturia. Allows modifying account properties such as the description, type, currency, credit limit, minimum charge, and booking account references. Only the fields provided will be updated.',
        {
            accountNumber: z
                .string()
                .describe('The unique account number of the account to update.'),
            customerNumber: z
                .string()
                .optional()
                .describe('The customer number to associate this account with.'),
            description: z
                .string()
                .optional()
                .describe('A human-readable description for the account.'),
            type: z
                .string()
                .optional()
                .describe('The account type (e.g. prepaid, credit).'),
            currency: z
                .string()
                .optional()
                .describe('The currency code for the account (e.g. EUR, USD).'),
            creditLimit: z
                .number()
                .optional()
                .describe('The maximum credit limit for the account.'),
            minimumCharge: z
                .number()
                .optional()
                .describe('The minimum charge amount for the account.'),
            debitAccount: z
                .string()
                .optional()
                .describe('The debit booking account reference for accounting purposes.'),
            creditAccount: z
                .string()
                .optional()
                .describe('The credit booking account reference for accounting purposes.'),
        },
        async ({ accountNumber, customerNumber, description, type, currency, creditLimit, minimumCharge, debitAccount, creditAccount }) => {
            try {
                const body: Record<string, unknown> = {};
                if (customerNumber !== undefined) body.customerNumber = customerNumber;
                if (description !== undefined) body.description = description;
                if (type !== undefined) body.type = type;
                if (currency !== undefined) body.currency = currency;
                if (creditLimit !== undefined) body.creditLimit = creditLimit;
                if (minimumCharge !== undefined) body.minimumCharge = minimumCharge;
                if (debitAccount !== undefined) body.debitAccount = debitAccount;
                if (creditAccount !== undefined) body.creditAccount = creditAccount;
                const data = await client.put(`/Accounts/${encodeURIComponent(accountNumber)}`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_account_transactions',
        'Retrieve transactions for a specific account within an optional date range. Returns a list of all transactions (charges, credits, adjustments) posted to the account. Use the date filters to narrow results to a specific period.',
        {
            accountNumber: z
                .string()
                .describe('The unique account number whose transactions should be retrieved.'),
            transactionsFrom: z
                .string()
                .optional()
                .describe('Start date for the transaction filter in YYYY-MM-DD format. Only transactions on or after this date will be returned.'),
            transactionsTo: z
                .string()
                .optional()
                .describe('End date for the transaction filter in YYYY-MM-DD format. Only transactions on or before this date will be returned.'),
        },
        async ({ accountNumber, transactionsFrom, transactionsTo }) => {
            try {
                const params = buildParams({ transactionsFrom, transactionsTo });
                const data = await client.get(`/Accounts/${encodeURIComponent(accountNumber)}/Transactions`, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_account_transaction',
        'Create a new transaction on an account. Posts a financial transaction (e.g. a charge, credit, or adjustment) to the specified account. The amount is required; optionally specify the date/time, transaction type, descriptive info, and origin.',
        {
            accountNumber: z
                .string()
                .describe('The unique account number to post the transaction to.'),
            amount: z
                .number()
                .describe('The transaction amount. Positive values for credits, negative for debits.'),
            dateTime: z
                .string()
                .optional()
                .describe('The date and time of the transaction. If omitted, the current time is used.'),
            type: z
                .string()
                .optional()
                .describe('The transaction type (e.g. charge, credit, adjustment).'),
            info: z
                .string()
                .optional()
                .describe('Additional descriptive information about the transaction.'),
            origin: z
                .string()
                .optional()
                .describe('The origin or source system that initiated the transaction.'),
        },
        async ({ accountNumber, amount, dateTime, type, info, origin }) => {
            try {
                const body: Record<string, unknown> = { amount };
                if (dateTime !== undefined) body.dateTime = dateTime;
                if (type !== undefined) body.type = type;
                if (info !== undefined) body.info = info;
                if (origin !== undefined) body.origin = origin;
                const data = await client.post(`/Accounts/${encodeURIComponent(accountNumber)}/Transactions`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'change_account_customer',
        'Change the customer associated with an account. Reassigns the account from its current customer to a different customer, identified by customer number. This is useful when transferring account ownership.',
        {
            accountNumber: z
                .string()
                .describe('The unique account number of the account to reassign.'),
            customerNumber: z
                .string()
                .describe('The customer number of the new customer to associate with the account.'),
        },
        async ({ accountNumber, customerNumber }) => {
            try {
                const params = buildParams({ customerNumber });
                const data = await client.post(`/Accounts/${encodeURIComponent(accountNumber)}/changeCustomer`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
