import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

const priceSchema = z.object({
    cost: z.number().describe('The unit cost / price amount.'),
    currency: z.string().describe('Currency code (ISO 4217, e.g. "EUR", "USD").'),
    validFrom: z.string().optional().describe('Date from which this price is valid, in ISO 8601 format (YYYY-MM-DD).'),
    minimumQuantity: z.number().optional().describe('Minimum quantity required for this price tier to apply.'),
});

const itemBodySchema = {
    name: z.string().describe('Display name of the item shown on invoices and in the UI.'),
    nameInternal: z.string().optional().describe('Internal name for the item, used for internal reference only and not shown on invoices.'),
    itemNumber: z.string().optional().describe('Unique item number / SKU. If not provided, one may be auto-generated.'),
    description: z.string().optional().describe('Plain-text description of the item.'),
    htmlDescription: z.string().optional().describe('HTML-formatted description of the item, used where rich text is supported.'),
    unit: z.string().optional().describe('Unit of measure for the item (e.g. "piece", "hour", "license", "month").'),
    prices: z.array(priceSchema).optional().describe('List of prices for the item. Each price specifies a cost, currency, and optionally a validity date and minimum quantity tier.'),
    customFields: z.record(z.string(), z.unknown()).optional().describe('Custom fields as key-value pairs for storing additional metadata on the item.'),
};

const itemBodySchemaAllOptional = {
    name: z.string().optional().describe('Display name of the item shown on invoices and in the UI.'),
    nameInternal: z.string().optional().describe('Internal name for the item, used for internal reference only and not shown on invoices.'),
    description: z.string().optional().describe('Plain-text description of the item.'),
    htmlDescription: z.string().optional().describe('HTML-formatted description of the item, used where rich text is supported.'),
    unit: z.string().optional().describe('Unit of measure for the item (e.g. "piece", "hour", "license", "month").'),
    prices: z.array(priceSchema).optional().describe('List of prices for the item. Each price specifies a cost, currency, and optionally a validity date and minimum quantity tier.'),
    customFields: z.record(z.string(), z.unknown()).optional().describe('Custom fields as key-value pairs for storing additional metadata on the item.'),
};

export function registerItemTools(server: McpServer, client: FakturiaApiClient) {
    // 1. List items
    server.tool(
        'list_items',
        'Retrieve all items from Fakturia. Returns a list of every item (product, service, or billable unit) configured in the account, including their names, item numbers, descriptions, prices, and custom fields.',
        {},
        async () => {
            try {
                const data = await client.get('/Items');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 2. Create item
    server.tool(
        'create_item',
        'Create a new item in Fakturia. An item represents a product, service, or billable unit that can be added to contracts and invoices. At minimum a name must be provided. Optionally assign the item to a category by specifying itemCategoryName. Returns the newly created item object including the assigned item number.',
        {
            itemCategoryName: z.string().optional().describe('Name of the item category to assign this item to. The category must already exist in Fakturia.'),
            ...itemBodySchema,
        },
        async ({ itemCategoryName, ...body }) => {
            try {
                const params = buildParams({ itemCategoryName });
                const data = await client.post('/Items', body, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 3. Get item
    server.tool(
        'get_item',
        'Retrieve a single item by its item number. Returns the full item record including name, description, prices, unit, and custom fields.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) identifying the item in Fakturia.'),
        },
        async ({ itemNumber }) => {
            try {
                const data = await client.get(`/Items/${encodeURIComponent(itemNumber)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 4. Update item
    server.tool(
        'update_item',
        'Update an existing item in Fakturia. Uses PUT semantics so omitted fields may be reset to defaults — include all fields you want to preserve. Optionally change the item category by specifying itemCategoryName. Returns the updated item object.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) of the item to update.'),
            itemCategoryName: z.string().optional().describe('Name of the item category to assign this item to. The category must already exist in Fakturia.'),
            ...itemBodySchemaAllOptional,
        },
        async ({ itemNumber, itemCategoryName, ...body }) => {
            try {
                const params = buildParams({ itemCategoryName });
                const data = await client.put(`/Items/${encodeURIComponent(itemNumber)}`, body, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 5. Update item price
    server.tool(
        'update_item_price',
        'Update a specific price entry on an item. Each item can have multiple prices (e.g. different currencies or quantity tiers), each identified by a unique price UUID. Use get_item to find the price UUIDs first. Returns the updated price object.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) of the item whose price should be updated.'),
            priceUUID: z
                .string()
                .describe('The UUID of the specific price entry to update. Retrieve price UUIDs via get_item.'),
            cost: z.number().describe('The new unit cost / price amount.'),
            currency: z.string().describe('Currency code (ISO 4217, e.g. "EUR", "USD").'),
            validFrom: z.string().optional().describe('Date from which this price is valid, in ISO 8601 format (YYYY-MM-DD).'),
            minimumQuantity: z.number().optional().describe('Minimum quantity required for this price tier to apply.'),
        },
        async ({ itemNumber, priceUUID, ...body }) => {
            try {
                const data = await client.put(
                    `/Items/${encodeURIComponent(itemNumber)}/Prices/${encodeURIComponent(priceUUID)}`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 6. List item categories
    server.tool(
        'list_item_categories',
        'Retrieve all item categories from Fakturia. Item categories are used to group and organize items. Returns a list of every category including its name and metadata.',
        {},
        async () => {
            try {
                const data = await client.get('/ItemCategories');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 7. Get item custom fields
    server.tool(
        'get_item_custom_fields',
        'Retrieve all custom fields for a specific item. Custom fields are user-defined key-value pairs that store additional metadata on the item record.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) whose custom fields should be retrieved.'),
        },
        async ({ itemNumber }) => {
            try {
                const data = await client.get(`/Items/${encodeURIComponent(itemNumber)}/CustomFields`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 8. Set item custom fields (replace all)
    server.tool(
        'set_item_custom_fields',
        'Set all custom fields on an item, replacing any existing custom fields entirely. Any custom fields not included in the request body will be removed. Use patch_item_custom_fields instead if you only want to update specific fields without affecting the rest.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) whose custom fields should be replaced.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('The complete set of custom fields as key-value pairs. This replaces all existing custom fields on the item.'),
        },
        async ({ itemNumber, customFields }) => {
            try {
                const data = await client.put(
                    `/Items/${encodeURIComponent(itemNumber)}/CustomFields`,
                    customFields,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 9. Patch item custom fields (partial update)
    server.tool(
        'patch_item_custom_fields',
        'Partially update custom fields on an item. Only the fields specified in the request body are updated; existing custom fields not included in the request are left unchanged. Use set_item_custom_fields if you want to replace all custom fields entirely.',
        {
            itemNumber: z
                .string()
                .describe('The unique item number (SKU) whose custom fields should be patched.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('The custom fields to update as key-value pairs. Only the specified fields are changed; others remain untouched.'),
        },
        async ({ itemNumber, customFields }) => {
            try {
                const data = await client.patch(
                    `/Items/${encodeURIComponent(itemNumber)}/CustomFields`,
                    customFields,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
