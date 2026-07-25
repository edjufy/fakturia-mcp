import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerDiscountTools(server: McpServer, client: FakturiaApiClient) {
    // 1. List discount configurations
    server.tool(
        'list_discount_configs',
        'Retrieve all discount configurations from Fakturia. Returns a list of every discount configuration in the account, including their names, discount percentages, validity periods, and item applicability settings. Discount configurations define reusable discount rules that can be applied to contracts and invoices.',
        {},
        async () => {
            try {
                const data = await client.get('/DiscountConfigs');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 2. Create discount configuration
    server.tool(
        'create_discount_config',
        'Create a new discount configuration in Fakturia. A discount configuration defines a reusable discount rule specifying the discount percentage, which item types it applies to (recurring, one-time, or specific items), and an optional validity period. Once created, the discount configuration can be referenced by coupon configurations or applied directly to contracts.',
        {
            projectName: z
                .string()
                .optional()
                .describe('Name of the project to associate this discount configuration with.'),
            name: z
                .string()
                .describe('Unique name for the discount configuration. Used to reference this discount in coupon configurations and elsewhere.'),
            description: z
                .string()
                .optional()
                .describe('Human-readable description of the discount configuration explaining its purpose or conditions.'),
            discountPercent: z
                .number()
                .describe('The discount percentage to apply (e.g. 10 for a 10% discount). Must be a positive number.'),
            createInvoicePosition: z
                .boolean()
                .optional()
                .describe('Whether to create a separate invoice line item (position) for the discount. If true, the discount appears as its own line on invoices rather than being applied inline.'),
            validityPeriod: z
                .number()
                .optional()
                .describe('Duration for which the discount remains valid after being applied. Used together with validityUnit to define the full validity window (e.g. 3 months).'),
            validityUnit: z
                .string()
                .optional()
                .describe('Time unit for the validity period (e.g. "month", "year", "day"). Used together with validityPeriod.'),
            applyRecurrItems: z
                .boolean()
                .optional()
                .describe('Whether this discount applies to recurring (subscription) items on the contract.'),
            applyOneTimeItems: z
                .boolean()
                .optional()
                .describe('Whether this discount applies to one-time items on the contract.'),
            items: z
                .array(
                    z
                        .object({
                            itemNumber: z
                                .string()
                                .describe('Item number (SKU). For creating a discount config, only itemNumber is required.'),
                        })
                        .passthrough(),
                )
                .optional()
                .describe('Items this discount applies to (only relevant when useItems is true). Each entry needs at least an itemNumber, e.g. [{ "itemNumber": "wpd-basis-annual" }].'),
            useItems: z
                .boolean()
                .optional()
                .describe('Whether to restrict this discount to only the items specified in the items list. If false, the discount applies based on the applyRecurrItems and applyOneTimeItems flags instead.'),
        },
        async ({ projectName, ...rest }) => {
            try {
                const params = buildParams({ projectName });
                const body = { projectName, ...rest };
                const data = await client.post('/DiscountConfigs', body, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 3. List coupon configurations
    server.tool(
        'list_coupon_configs',
        'Retrieve all coupon configurations from Fakturia. Returns a list of every coupon configuration in the account, including their names, validity dates, linked discount configurations, credit settings, and usage rules. Coupon configurations define the templates from which individual coupon codes are generated.',
        {},
        async () => {
            try {
                const data = await client.get('/CouponConfigs');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 4. Create coupon configuration
    server.tool(
        'create_coupon_config',
        'Create a new coupon configuration in Fakturia. A coupon configuration serves as a template for generating coupon codes. It defines the validity window, the linked discount configuration, optional starting credits, and whether the coupon is single-use. Coupon codes generated from this configuration inherit its settings.',
        {
            projectName: z
                .string()
                .optional()
                .describe('Name of the project to associate this coupon configuration with.'),
            name: z
                .string()
                .describe('Unique name for the coupon configuration. Used to identify and reference this coupon template.'),
            description: z
                .string()
                .optional()
                .describe('Human-readable description of the coupon configuration explaining its purpose, target audience, or promotion details.'),
            validFrom: z
                .string()
                .optional()
                .describe('Start date from which coupon codes generated from this configuration become valid, in ISO 8601 format (YYYY-MM-DD).'),
            validTo: z
                .string()
                .optional()
                .describe('End date after which coupon codes generated from this configuration are no longer valid, in ISO 8601 format (YYYY-MM-DD).'),
            discountConfigName: z
                .string()
                .optional()
                .describe('Name of the discount configuration to link to this coupon. When a coupon code is redeemed, the linked discount configuration determines the discount percentage and applicability rules.'),
            startCredits: z
                .number()
                .optional()
                .describe('Initial credit amount granted when a coupon code from this configuration is redeemed. Used for credit-based coupons rather than percentage discounts.'),
            startCreditsCurrency: z
                .string()
                .optional()
                .describe('Currency code (ISO 4217, e.g. "EUR", "USD") for the startCredits amount.'),
            oneTimeUse: z
                .boolean()
                .optional()
                .describe('Whether coupon codes generated from this configuration can only be redeemed once. If true, a code becomes invalid after its first redemption.'),
            couponCodes: z
                .array(
                    z.object({
                        code: z
                            .string()
                            .describe('The coupon code string, e.g. "SHIFT26".'),
                        status: z
                            .enum(['CREATED', 'RESERVED', 'REDEEMED'])
                            .optional(),
                    }),
                )
                .optional()
                .describe('Coupon codes to create for this configuration (unique). Each code inherits the config settings, e.g. [{ "code": "SHIFT26" }].'),
        },
        async ({ projectName, ...rest }) => {
            try {
                const params = buildParams({ projectName });
                const body = { projectName, ...rest };
                const data = await client.post('/CouponConfigs', body, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 5. Validate coupon code
    server.tool(
        'validate_coupon_code',
        'Validate a coupon code without redeeming it. Checks whether the given coupon code is valid and can be redeemed, considering the coupon configuration validity dates and usage limits. This is a non-destructive check — the coupon code remains unredeemed and available for future use. Use this before presenting redemption options to a customer.',
        {
            couponCode: z
                .string()
                .describe('The coupon code string to validate.'),
            validationDate: z
                .string()
                .optional()
                .describe('The date to check validity against, in ISO 8601 format (YYYY-MM-DD). Defaults to today if not specified.'),
            projectShortName: z
                .string()
                .optional()
                .describe('Short name of the project to validate the coupon code against. Limits validation to coupons associated with a specific project.'),
        },
        async (body) => {
            try {
                const data = await client.post('/CouponConfigs/validateCouponCode', body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // 6. Redeem coupon code
    server.tool(
        'redeem_coupon_code',
        'Redeem a coupon code, applying its associated discount or credits. This is a destructive operation — once redeemed, a one-time-use coupon code cannot be used again. The redemption applies the linked discount configuration or credits as defined in the coupon configuration. Always validate the coupon code first using validate_coupon_code before redeeming.',
        {
            couponCode: z
                .string()
                .describe('The coupon code string to redeem.'),
            redemptionDate: z
                .string()
                .optional()
                .describe('The date of redemption, in ISO 8601 format (YYYY-MM-DD). Defaults to today if not specified.'),
            projectShortName: z
                .string()
                .optional()
                .describe('Short name of the project to redeem the coupon code against. Limits redemption to coupons associated with a specific project.'),
        },
        async (body) => {
            try {
                const data = await client.post('/CouponConfigs/redeemCouponCode', body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
