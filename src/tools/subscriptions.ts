import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult } from './util.js';
import { z } from 'zod';

const subscriptionItemSchema = z.object({
    itemNumber: z
        .string()
        .describe('The item number (product/service SKU) for this subscription line item.'),
    quantity: z
        .number()
        .describe('The quantity of the item included in this subscription.'),
    extraDescription: z
        .string()
        .optional()
        .describe('Additional description text appended to the item description on invoices.'),
    type: z
        .string()
        .optional()
        .describe('The subscription item type (e.g. recurring, one-time, usage-based).'),
    ccQuantityChange: z
        .boolean()
        .optional()
        .describe('When true, the customer can change the quantity of this item via the customer center.'),
    ccMaxQuantity: z
        .number()
        .optional()
        .describe('The maximum quantity the customer is allowed to set via the customer center.'),
    ccMinQuantity: z
        .number()
        .optional()
        .describe('The minimum quantity the customer is allowed to set via the customer center.'),
});

const subscriptionBodySchema = {
    termPeriod: z
        .number()
        .optional()
        .describe('The initial contract term length (e.g. 12 for a 12-month term). Combined with termUnit.'),
    termUnit: z
        .string()
        .optional()
        .describe('The unit for the initial contract term (e.g. MONTH, YEAR).'),
    noticePeriod: z
        .number()
        .optional()
        .describe('The notice period length required before cancellation. Combined with noticeUnit.'),
    noticeUnit: z
        .string()
        .optional()
        .describe('The unit for the notice period (e.g. MONTH, WEEK, DAY).'),
    continuePeriod: z
        .number()
        .optional()
        .describe('The auto-renewal period length after the initial term expires. Combined with continueUnit.'),
    continueUnit: z
        .string()
        .optional()
        .describe('The unit for the auto-renewal period (e.g. MONTH, YEAR).'),
    billedInAdvance: z
        .boolean()
        .optional()
        .describe('When true, the subscription is billed at the beginning of each billing period (in advance). When false, billing occurs at the end (in arrears).'),
    subscriptionItems: z
        .array(subscriptionItemSchema)
        .optional()
        .describe('The list of items included in this subscription. Each item references a product/service from the item catalog.'),
};

const subscriptionItemBodySchema = {
    itemNumber: z
        .string()
        .describe('The item number (product/service SKU) for this subscription line item.'),
    quantity: z
        .number()
        .describe('The quantity of the item included in this subscription.'),
    extraDescription: z
        .string()
        .optional()
        .describe('Additional plain-text description appended to the item description on invoices.'),
    htmlExtraDescription: z
        .string()
        .optional()
        .describe('Additional HTML-formatted description appended to the item description on invoices. Supports rich text formatting.'),
    type: z
        .string()
        .optional()
        .describe('The subscription item type (e.g. recurring, one-time, usage-based).'),
    ccQuantityChange: z
        .boolean()
        .optional()
        .describe('When true, the customer can change the quantity of this item via the customer center.'),
    ccMaxQuantity: z
        .number()
        .optional()
        .describe('The maximum quantity the customer is allowed to set via the customer center.'),
    ccMinQuantity: z
        .number()
        .optional()
        .describe('The minimum quantity the customer is allowed to set via the customer center.'),
};

function buildSubscriptionBody(params: Record<string, unknown>): Record<string, unknown> {
    const body: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) body[key] = value;
    }
    return body;
}

export function registerSubscriptionTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'get_subscription',
        'Retrieve the subscription configuration for a contract. Returns the full subscription details including term, notice period, renewal settings, billing mode (advance/arrears), and all subscription items with their quantities and prices.',
        {
            contractNumber: z
                .number()
                .describe('The contract number whose subscription should be retrieved.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_subscription',
        'Create a new subscription for a contract. A subscription defines the recurring billing configuration including the contract term, notice period, auto-renewal behavior, and the list of subscription items (products/services) to bill on each cycle. Optionally specify whether billing occurs in advance or arrears.',
        {
            contractNumber: z
                .number()
                .describe('The contract number to create the subscription for.'),
            ...subscriptionBodySchema,
        },
        async ({ contractNumber, ...rest }) => {
            try {
                const body = buildSubscriptionBody(rest);
                const data = await client.post(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_subscription',
        'Update the subscription configuration for a contract. Allows modifying term lengths, notice periods, renewal settings, billing mode, and subscription items. Only the fields provided will be updated; omitted fields remain unchanged.',
        {
            contractNumber: z
                .number()
                .describe('The contract number whose subscription should be updated.'),
            ...subscriptionBodySchema,
        },
        async ({ contractNumber, ...rest }) => {
            try {
                const body = buildSubscriptionBody(rest);
                const data = await client.put(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_subscription_item',
        'Create a new subscription item (line item) for an existing subscription. Adds a product or service to the subscription that will be billed on each billing cycle. Requires an item number and quantity. Optionally add extra descriptions, set the item type, and configure customer center quantity change permissions.',
        {
            contractNumber: z
                .number()
                .describe('The contract number whose subscription should receive the new item.'),
            ...subscriptionItemBodySchema,
        },
        async ({ contractNumber, ...rest }) => {
            try {
                const body = buildSubscriptionBody(rest);
                const data = await client.post(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_subscription_item',
        'Retrieve a single subscription item by its UUID. Returns full details of the subscription line item including the referenced product/service, quantity, pricing, description, type, and customer center configuration.',
        {
            contractNumber: z
                .number()
                .describe('The contract number that the subscription item belongs to.'),
            subscriptionItemUUID: z
                .string()
                .describe('The unique UUID identifier of the subscription item to retrieve.'),
        },
        async ({ contractNumber, subscriptionItemUUID }) => {
            try {
                const data = await client.get(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems/${encodeURIComponent(subscriptionItemUUID)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_subscription_item',
        'Update an existing subscription item. Allows modifying the item number, quantity, descriptions, type, and customer center quantity change settings. Only the fields provided will be updated; omitted fields remain unchanged.',
        {
            contractNumber: z
                .number()
                .describe('The contract number that the subscription item belongs to.'),
            subscriptionItemUUID: z
                .string()
                .describe('The unique UUID identifier of the subscription item to update.'),
            ...subscriptionItemBodySchema,
        },
        async ({ contractNumber, subscriptionItemUUID, ...rest }) => {
            try {
                const body = buildSubscriptionBody(rest);
                const data = await client.put(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems/${encodeURIComponent(subscriptionItemUUID)}`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_subscription_item_custom_prices',
        'Retrieve all custom prices for a subscription item. Custom prices override the default item catalog price and can be configured per currency, with optional validity dates and quantity-based tiers (minimum quantity thresholds).',
        {
            contractNumber: z
                .number()
                .describe('The contract number that the subscription item belongs to.'),
            subscriptionItemUUID: z
                .string()
                .describe('The unique UUID identifier of the subscription item whose custom prices should be retrieved.'),
        },
        async ({ contractNumber, subscriptionItemUUID }) => {
            try {
                const data = await client.get(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems/${encodeURIComponent(subscriptionItemUUID)}/customPrices`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_subscription_item_price',
        'Create a custom price for a subscription item. Custom prices override the default catalog price for this specific subscription line item. Specify the cost and currency, and optionally set a validity start date and a minimum quantity threshold for tiered pricing.',
        {
            contractNumber: z
                .number()
                .describe('The contract number that the subscription item belongs to.'),
            subscriptionItemUUID: z
                .string()
                .describe('The unique UUID identifier of the subscription item to add a custom price to.'),
            cost: z
                .number()
                .describe('The custom unit price (cost) for this subscription item.'),
            currency: z
                .string()
                .describe('The currency code for this custom price (e.g. EUR, USD, CHF).'),
            validFrom: z
                .string()
                .optional()
                .describe('The date from which this custom price is valid in YYYY-MM-DD format. If omitted, the price is valid immediately.'),
            minimumQuantity: z
                .number()
                .optional()
                .describe('The minimum quantity threshold for this price tier. When set, this price only applies when the billed quantity meets or exceeds this value.'),
        },
        async ({ contractNumber, subscriptionItemUUID, cost, currency, validFrom, minimumQuantity }) => {
            try {
                const body: Record<string, unknown> = { cost, currency };
                if (validFrom !== undefined) body.validFrom = validFrom;
                if (minimumQuantity !== undefined) body.minimumQuantity = minimumQuantity;
                const data = await client.post(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems/${encodeURIComponent(subscriptionItemUUID)}/customPrices`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'calculate_subscription_item_price',
        'Calculate the price of a subscription item for a given period and quantity. Performs a price calculation taking into account the item catalog price, any custom prices, quantity tiers, and pro-rating for partial periods. Useful for previewing what a customer would be charged without actually creating an invoice.',
        {
            contractNumber: z
                .number()
                .describe('The contract number that the subscription item belongs to.'),
            subscriptionItemUUID: z
                .string()
                .describe('The unique UUID identifier of the subscription item to calculate the price for.'),
            performanceDateStart: z
                .string()
                .optional()
                .describe('The start date of the billing period in YYYY-MM-DD format. Used for pro-rating calculations.'),
            performanceDateEnd: z
                .string()
                .optional()
                .describe('The end date of the billing period in YYYY-MM-DD format. Used for pro-rating calculations.'),
            quantity: z
                .number()
                .optional()
                .describe('The quantity to calculate the price for. If omitted, the subscription item\'s configured quantity is used.'),
        },
        async ({ contractNumber, subscriptionItemUUID, performanceDateStart, performanceDateEnd, quantity }) => {
            try {
                const body: Record<string, unknown> = {};
                if (performanceDateStart !== undefined) body.performanceDateStart = performanceDateStart;
                if (performanceDateEnd !== undefined) body.performanceDateEnd = performanceDateEnd;
                if (quantity !== undefined) body.quantity = quantity;
                const data = await client.post(`/Contracts/${encodeURIComponent(contractNumber)}/Subscription/SubscriptionItems/${encodeURIComponent(subscriptionItemUUID)}/calculatePrice`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
