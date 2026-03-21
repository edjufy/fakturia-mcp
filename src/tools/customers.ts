import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

const addressSchema = z
    .object({
        addressLine1: z.string().optional().describe('Primary address line (e.g. street and house number).'),
        addressLine2: z.string().optional().describe('Secondary address line (e.g. apartment, suite, floor).'),
        addressLine3: z.string().optional().describe('Tertiary address line for additional address details.'),
        coRecipient: z.string().optional().describe('Care-of recipient name.'),
        zipCode: z.string().optional().describe('Postal / ZIP code.'),
        cityName: z.string().optional().describe('City name.'),
        state: z.string().optional().describe('State or province.'),
        country: z.string().optional().describe('Country code (ISO 3166-1 alpha-2, e.g. "DE", "US").'),
    })
    .optional();

const customerBodySchema = {
    salutation: z.string().optional().describe('Salutation / title (e.g. "Herr", "Frau", "Mr.", "Ms.").'),
    firstName: z.string().optional().describe('First name of the customer.'),
    lastName: z.string().optional().describe('Last name of the customer.'),
    companyName: z.string().optional().describe('Company name, if the customer is a business.'),
    locale: z.string().optional().describe('Locale for the customer (e.g. "de_DE", "en_US"). Controls language of invoices and communications.'),
    websiteUri: z.string().optional().describe('Website URL of the customer.'),
    phone1: z.string().optional().describe('Primary phone number.'),
    phone2: z.string().optional().describe('Secondary phone number.'),
    telefax: z.string().optional().describe('Fax number.'),
    mobile: z.string().optional().describe('Mobile phone number.'),
    email: z.string().optional().describe('Primary email address of the customer. Used for invoice delivery and communications.'),
    birthdate: z.string().optional().describe('Date of birth in ISO 8601 format (YYYY-MM-DD).'),
    euTaxId: z.string().optional().describe('EU VAT identification number (e.g. "DE123456789").'),
    taxNumber: z.string().optional().describe('Tax number (national tax ID).'),
    noteText: z.string().optional().describe('Internal note or comment about the customer. Not visible to the customer.'),
    postalAddress: addressSchema.describe('Postal / mailing address of the customer.'),
    billingAddress: addressSchema.describe('Billing address of the customer. If not set, the postal address is used for billing.'),
    bankAccountIban: z.string().optional().describe('IBAN of the customer bank account.'),
    bankAccountBic: z.string().optional().describe('BIC / SWIFT code of the customer bank account.'),
    bankAccountOwner: z.string().optional().describe('Name of the bank account owner.'),
    taxRegion: z.string().optional().describe('Tax region for the customer (determines tax rates applied).'),
    duePeriod: z.number().optional().describe('Payment due period value (combined with dueUnit, e.g. 14 days).'),
    dueUnit: z.string().optional().describe('Payment due period unit (e.g. "days", "months").'),
    paymentMethod: z.string().optional().describe('Default payment method for the customer (e.g. "invoice", "sepa_debit").'),
    emailInvoice: z.boolean().optional().describe('Whether invoices should be sent via email.'),
    orderNumber: z.string().optional().describe('Customer-side order or reference number to include on invoices.'),
    customFields: z.record(z.string(), z.unknown()).optional().describe('Custom fields as key-value pairs for storing additional metadata on the customer.'),
    dunningDisabled: z.boolean().optional().describe('Whether dunning (payment reminder) processing is disabled for this customer.'),
};

export function registerCustomerTools(server: McpServer, client: FakturiaApiClient) {
    // 1. List customers
    server.tool(
        'list_customers',
        'Retrieve a list of customers from Fakturia. Optionally filter by email, first name, last name, or company name. Returns all matching customers with their full details including addresses, payment settings, and custom fields.',
        {
            email: z.string().optional().describe('Filter customers by email address (exact match).'),
            firstName: z.string().optional().describe('Filter customers by first name.'),
            lastName: z.string().optional().describe('Filter customers by last name.'),
            companyName: z.string().optional().describe('Filter customers by company name.'),
        },
        async ({ email, firstName, lastName, companyName }) => {
            try {
                const params = buildParams({ email, firstName, lastName, companyName });
                const data = await client.get('/Customers', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 2. Create customer
    server.tool(
        'create_customer',
        'Create a new customer in Fakturia. At minimum an email address should be provided. Returns the newly created customer object including the assigned customer number.',
        {
            ...customerBodySchema,
            email: z.string().describe('Primary email address of the customer. Required for creating a new customer.'),
        },
        async (params) => {
            try {
                const data = await client.post('/Customers', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 3. Get customer
    server.tool(
        'get_customer',
        'Retrieve a single customer by their customer number. Returns the full customer record including personal information, addresses, payment settings, and custom fields.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number identifying the customer in Fakturia.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 4. Update customer
    server.tool(
        'update_customer',
        'Update an existing customer in Fakturia. Only the fields provided will be changed; all fields are optional. Uses PUT semantics so omitted fields may be reset to defaults — include all fields you want to preserve.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number of the customer to update.'),
            ...customerBodySchema,
        },
        async ({ customerNumber, ...body }) => {
            try {
                const data = await client.put(`/Customers/${encodeURIComponent(customerNumber)}`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 5. Get customer contracts
    server.tool(
        'get_customer_contracts',
        'Retrieve all contracts associated with a specific customer. Returns a list of contracts including their status, start and end dates, items, and billing details.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose contracts should be retrieved.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}/Contracts`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 6. Get customer accounts
    server.tool(
        'get_customer_accounts',
        'Retrieve all accounts for a specific customer. Accounts track financial balances and transactions associated with the customer.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose accounts should be retrieved.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}/Accounts`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 7. Get customer email recipients
    server.tool(
        'get_customer_email_recipients',
        'Retrieve all additional email recipients configured for a customer. These are extra email addresses that receive copies of invoices or other communications beyond the primary email.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose email recipients should be retrieved.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}/EmailReceipients`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 8. Add customer email recipient
    server.tool(
        'add_customer_email_recipient',
        'Add a new email recipient to a customer. This allows additional email addresses to receive invoices or other communications for specific use cases.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number to add the email recipient to.'),
            usecase: z
                .string()
                .describe('The use case for this email recipient (e.g. "invoice", "dunning"). Determines which types of emails are sent to this address.'),
            email: z
                .string()
                .describe('The email address to add as a recipient.'),
        },
        async ({ customerNumber, usecase, email }) => {
            try {
                const data = await client.post(
                    `/Customers/${encodeURIComponent(customerNumber)}/EmailReceipients`,
                    { usecase, email },
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 9. Get customer custom fields
    server.tool(
        'get_customer_custom_fields',
        'Retrieve all custom fields for a specific customer. Custom fields are user-defined key-value pairs that store additional metadata on the customer record.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose custom fields should be retrieved.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}/CustomFields`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 10. Set customer custom fields (replace all)
    server.tool(
        'set_customer_custom_fields',
        'Set all custom fields on a customer, replacing any existing custom fields entirely. Any custom fields not included in the request body will be removed. Use patch_customer_custom_fields instead if you only want to update specific fields.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose custom fields should be replaced.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('The complete set of custom fields as key-value pairs. This replaces all existing custom fields.'),
        },
        async ({ customerNumber, customFields }) => {
            try {
                const data = await client.put(
                    `/Customers/${encodeURIComponent(customerNumber)}/CustomFields`,
                    customFields,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 11. Patch customer custom fields (partial update)
    server.tool(
        'patch_customer_custom_fields',
        'Partially update custom fields on a customer. Only the fields specified in the request body are updated; existing custom fields not included in the request are left unchanged. Use set_customer_custom_fields if you want to replace all custom fields entirely.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose custom fields should be patched.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('The custom fields to update as key-value pairs. Only the specified fields are changed.'),
        },
        async ({ customerNumber, customFields }) => {
            try {
                const data = await client.patch(
                    `/Customers/${encodeURIComponent(customerNumber)}/CustomFields`,
                    customFields,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 12. Get customer SEPA mandates
    server.tool(
        'get_customer_sepa_mandates',
        'Retrieve all SEPA debit mandates for a specific customer. SEPA mandates authorize direct debit payments from the customer bank account and include details such as mandate number, type, status, and validity dates.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose SEPA debit mandates should be retrieved.'),
        },
        async ({ customerNumber }) => {
            try {
                const data = await client.get(`/Customers/${encodeURIComponent(customerNumber)}/SepaDebitMandates`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 13. Create customer SEPA mandate
    server.tool(
        'create_customer_sepa_mandate',
        'Create a new SEPA debit mandate for a customer. A SEPA mandate authorizes direct debit payments from the customer bank account. The mandate details include type, status, and validity period.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number to create the SEPA mandate for.'),
            debitType: z.string().optional().describe('The SEPA debit type (e.g. "CORE", "B2B").'),
            mandateType: z.string().optional().describe('The mandate type (e.g. "RECURRENT", "ONE_OFF").'),
            status: z.string().optional().describe('The status of the mandate (e.g. "ACTIVE", "INACTIVE").'),
            mandateNumber: z.string().optional().describe('A unique mandate reference number. If not provided, one may be auto-generated.'),
            issueDate: z.string().optional().describe('The date the mandate was issued, in ISO 8601 format (YYYY-MM-DD).'),
            validTo: z.string().optional().describe('The expiration date of the mandate, in ISO 8601 format (YYYY-MM-DD).'),
        },
        async ({ customerNumber, ...body }) => {
            try {
                const data = await client.post(
                    `/Customers/${encodeURIComponent(customerNumber)}/SepaDebitMandates`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 14. Update customer SEPA mandate
    server.tool(
        'update_customer_sepa_mandate',
        'Update an existing SEPA debit mandate for a customer. Allows modifying mandate details such as type, status, and validity period.',
        {
            customerNumber: z
                .string()
                .describe('The unique customer number whose SEPA mandate should be updated.'),
            debitType: z.string().optional().describe('The SEPA debit type (e.g. "CORE", "B2B").'),
            mandateType: z.string().optional().describe('The mandate type (e.g. "RECURRENT", "ONE_OFF").'),
            status: z.string().optional().describe('The status of the mandate (e.g. "ACTIVE", "INACTIVE").'),
            mandateNumber: z.string().optional().describe('The unique mandate reference number.'),
            issueDate: z.string().optional().describe('The date the mandate was issued, in ISO 8601 format (YYYY-MM-DD).'),
            validTo: z.string().optional().describe('The expiration date of the mandate, in ISO 8601 format (YYYY-MM-DD).'),
        },
        async ({ customerNumber, ...body }) => {
            try {
                const data = await client.put(
                    `/Customers/${encodeURIComponent(customerNumber)}/SepaDebitMandates`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
