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

const orderItemSchema = z.object({
    quantity: z.number().describe('The quantity of this item in the order.'),
    itemNumber: z.string().describe('The item number / SKU identifying the product or service.'),
    itemType: z.string().optional().describe('The type of the item (e.g. "product", "service").'),
    name: z.string().optional().describe('Display name of the item.'),
    description: z.string().optional().describe('Description or additional details for the item.'),
    unit: z.string().optional().describe('Unit of measure (e.g. "pcs", "hours", "licenses").'),
});

export function registerOrderTools(server: McpServer, client: FakturiaApiClient) {
    // 1. List orders
    server.tool(
        'list_orders',
        'Retrieve orders created by signup pages from Fakturia. Optionally filter by email, first name, last name, or company name. Returns all matching orders with their full details including order items, addresses, and status information.',
        {
            email: z.string().optional().describe('Filter orders by the email address of the person who placed the order.'),
            firstName: z.string().optional().describe('Filter orders by the first name of the person who placed the order.'),
            lastName: z.string().optional().describe('Filter orders by the last name of the person who placed the order.'),
            companyName: z.string().optional().describe('Filter orders by the company name associated with the order.'),
        },
        async ({ email, firstName, lastName, companyName }) => {
            try {
                const params = buildParams({ email, firstName, lastName, companyName });
                const data = await client.get('/Orders', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 2. Create order
    server.tool(
        'create_order',
        'Create a new order in Fakturia. Orders represent purchases made through signup pages and contain customer information, billing/postal addresses, payment details, and ordered items. After creation, the order can be converted into a customer record and/or a contract.',
        {
            salutation: z.string().optional().describe('Salutation / title (e.g. "Herr", "Frau", "Mr.", "Ms.").'),
            firstName: z.string().optional().describe('First name of the person placing the order.'),
            lastName: z.string().optional().describe('Last name of the person placing the order.'),
            companyName: z.string().optional().describe('Company name, if the order is placed by a business.'),
            phone1: z.string().optional().describe('Primary phone number.'),
            phone2: z.string().optional().describe('Secondary phone number.'),
            telefax: z.string().optional().describe('Fax number.'),
            mobile: z.string().optional().describe('Mobile phone number.'),
            email: z.string().optional().describe('Email address of the person placing the order. Used for order confirmation and communications.'),
            birthdate: z.string().optional().describe('Date of birth in ISO 8601 format (YYYY-MM-DD).'),
            euTaxId: z.string().optional().describe('EU VAT identification number (e.g. "DE123456789").'),
            taxNumber: z.string().optional().describe('Tax number (national tax ID).'),
            bankAccountIban: z.string().optional().describe('IBAN of the customer bank account for SEPA payments.'),
            bankAccountBic: z.string().optional().describe('BIC / SWIFT code of the customer bank account.'),
            bankAccountOwner: z.string().optional().describe('Name of the bank account owner.'),
            locale: z.string().optional().describe('Locale for the order (e.g. "de_DE", "en_US"). Controls language of order communications.'),
            billingAddress: addressSchema.describe('Billing address for the order.'),
            postalAddress: addressSchema.describe('Postal / mailing address for the order.'),
            paymentMethod: z.string().optional().describe('Payment method for the order (e.g. "invoice", "sepa_debit", "credit_card").'),
            orderTemplatePageId: z.string().optional().describe('The ID of the signup page template used to create this order.'),
            ipAddress: z.string().optional().describe('IP address of the client that placed the order, for fraud prevention and logging.'),
            referer: z.string().optional().describe('HTTP referer URL indicating where the order originated from.'),
            orderReference: z.string().optional().describe('An external reference identifier for the order (e.g. from an external system).'),
            couponCode: z.string().optional().describe('A coupon or discount code to apply to the order.'),
            orderItems: z
                .array(orderItemSchema)
                .optional()
                .describe('List of items included in the order. Each item specifies a quantity and item number at minimum.'),
            customerType: z.string().optional().describe('Type of customer placing the order (e.g. "private", "business").'),
            orderComment: z.string().optional().describe('A comment or note attached to the order by the customer.'),
            sepaMandateAgreement: z.boolean().optional().describe('Whether the customer has agreed to the SEPA direct debit mandate.'),
            orderCurrency: z.string().optional().describe('Currency for the order in ISO 4217 format (e.g. "EUR", "USD").'),
            customFields: z.record(z.string(), z.unknown()).optional().describe('Custom fields as key-value pairs for storing additional metadata on the order.'),
        },
        async (params) => {
            try {
                const data = await client.post('/Orders', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 3. Get order
    server.tool(
        'get_order',
        'Retrieve a single order by its order number. Returns the full order record including customer information, addresses, payment details, order items, and status.',
        {
            orderNumber: z
                .string()
                .describe('The unique order number identifying the order in Fakturia.'),
        },
        async ({ orderNumber }) => {
            try {
                const data = await client.get(`/Orders/${encodeURIComponent(orderNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 4. Create customer from order
    server.tool(
        'create_customer_from_order',
        'Create a new customer record from an existing order. This takes the customer information (name, address, email, payment details, etc.) from the order and creates a corresponding customer in Fakturia. Useful for converting signup page orders into permanent customer records.',
        {
            orderNumber: z
                .string()
                .describe('The unique order number of the order to create a customer from.'),
        },
        async ({ orderNumber }) => {
            try {
                const data = await client.post(`/Orders/${encodeURIComponent(orderNumber)}/createCustomer`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 5. Create contract from order
    server.tool(
        'create_contract_from_order',
        'Create a new contract from an existing order. This converts the order items and details into a billing contract in Fakturia, enabling recurring billing and subscription management for the ordered products or services.',
        {
            orderNumber: z
                .string()
                .describe('The unique order number of the order to create a contract from.'),
        },
        async ({ orderNumber }) => {
            try {
                const data = await client.post(`/Orders/${encodeURIComponent(orderNumber)}/createContract`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 6. List order templates
    server.tool(
        'list_order_templates',
        'Retrieve all signup page templates from Fakturia. Order templates define the structure and available items for signup pages. Returns a list of all configured templates with their details.',
        {},
        async () => {
            try {
                const data = await client.get('/OrderTemplates');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 7. Calculate order template prices
    server.tool(
        'calculate_order_template_prices',
        'Calculate prices for a signup page order based on a specific template. Computes pricing including taxes, discounts, and currency conversion based on the provided customer details and selected items. Useful for previewing order totals before submission.',
        {
            pageId: z
                .string()
                .describe('The unique ID of the signup page template to calculate prices for.'),
            country: z.string().optional().describe('Country code (ISO 3166-1 alpha-2, e.g. "DE", "US") used to determine applicable tax rates.'),
            customerType: z.string().optional().describe('Type of customer (e.g. "private", "business"). Affects tax calculation and pricing rules.'),
            euTaxId: z.string().optional().describe('EU VAT identification number. If provided for a business customer, may result in reverse-charge (tax-free) pricing.'),
            currency: z.string().optional().describe('Desired currency for price calculation in ISO 4217 format (e.g. "EUR", "USD").'),
            couponCode: z.string().optional().describe('A coupon or discount code to apply when calculating prices.'),
            items: z
                .array(
                    z.object({
                        quantity: z.number().describe('The quantity of this item to include in the price calculation.'),
                        itemNumber: z.string().describe('The item number / SKU identifying the product or service.'),
                        itemType: z.string().optional().describe('The type of the item (e.g. "product", "service").'),
                    }),
                )
                .optional()
                .describe('List of items with quantities to calculate prices for. If omitted, default template items may be used.'),
        },
        async ({ pageId, ...body }) => {
            try {
                const data = await client.post(
                    `/OrderTemplates/${encodeURIComponent(pageId)}/calculatePrices`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
