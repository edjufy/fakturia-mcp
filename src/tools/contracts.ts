import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult, buildParams } from './util.js';
import { z } from 'zod';

export function registerContractTools(server: McpServer, client: FakturiaApiClient) {
    // ── List / CRUD ─────────────────────────────────────────────────────

    server.tool(
        'list_contracts',
        'Retrieve all contracts from Fakturia. Optionally filter by name to narrow results. Returns contract details including status, customer, dates, and subscription information.',
        {
            name: z
                .string()
                .optional()
                .describe('Optional name filter to search for contracts by name.'),
        },
        async ({ name }) => {
            try {
                const params = buildParams({ name });
                const data = await client.get('/Contracts', params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract',
        'Create a new contract in Fakturia. Requires at minimum a customerNumber. The contract can be configured with billing recurrence, trial periods, payment methods, tax settings, and custom text for invoices, credit notes, and emails.',
        {
            accountNumber: z.string().optional().describe('The billing account number to associate with this contract.'),
            customerNumber: z.string().describe('The customer number who owns this contract. Required.'),
            projectName: z.string().optional().describe('The project name to associate with this contract.'),
            name: z.string().optional().describe('A human-readable name for the contract.'),
            issueDate: z.string().optional().describe('The issue date of the contract in YYYY-MM-DD format.'),
            recur: z.number().optional().describe('The recurrence interval (e.g. 1 for monthly if recurUnit is MONTH).'),
            recurUnit: z.string().optional().describe('The recurrence unit (e.g. MONTH, YEAR).'),
            duePeriod: z.number().optional().describe('The payment due period value.'),
            dueUnit: z.string().optional().describe('The payment due period unit.'),
            paymentMethod: z.string().optional().describe('The payment method for this contract (e.g. INVOICE, DIRECT_DEBIT).'),
            trialPeriod: z.number().optional().describe('The trial period length.'),
            trialUnit: z.string().optional().describe('The trial period unit.'),
            trialPeriodEndAction: z.string().optional().describe('Action to take when the trial period ends.'),
            hasTrialperiod: z.boolean().optional().describe('Whether this contract has a trial period.'),
            couponCode: z.string().optional().describe('A coupon code to apply to this contract.'),
            ccDisallowTermination: z.boolean().optional().describe('Whether to disallow termination from the customer center.'),
            taxConfig: z.string().optional().describe('Tax configuration for this contract.'),
            documentDeliveryMode: z.string().optional().describe('How documents should be delivered (e.g. EMAIL, MAIL).'),
            zugferdProfile: z.string().optional().describe('The ZUGFeRD e-invoice profile to use.'),
            extraTextInvoiceHeader: z.string().optional().describe('Extra text to include in the invoice header.'),
            extraTextInvoiceFooter: z.string().optional().describe('Extra text to include in the invoice footer.'),
            extraTextInvoiceEmail: z.string().optional().describe('Extra text to include in the invoice email.'),
            extraTextCreditnoteHeader: z.string().optional().describe('Extra text to include in the credit note header.'),
            extraTextCreditnoteFooter: z.string().optional().describe('Extra text to include in the credit note footer.'),
            extraTextCreditnoteEmail: z.string().optional().describe('Extra text to include in the credit note email.'),
        },
        async (args) => {
            try {
                const data = await client.post('/Contracts', args);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_contract',
        'Retrieve a single contract by its contract number. Returns full contract details including status, customer information, billing configuration, subscription items, and metadata.',
        {
            contractNumber: z.number().describe('The unique contract number to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_contract',
        'Update an existing contract in Fakturia. Only the provided fields will be changed. Can modify billing settings, payment methods, trial configuration, text overrides, and other contract properties.',
        {
            contractNumber: z.number().describe('The unique contract number to update.'),
            accountNumber: z.string().optional().describe('The billing account number to associate with this contract.'),
            customerNumber: z.string().optional().describe('The customer number who owns this contract.'),
            projectName: z.string().optional().describe('The project name to associate with this contract.'),
            name: z.string().optional().describe('A human-readable name for the contract.'),
            issueDate: z.string().optional().describe('The issue date of the contract in YYYY-MM-DD format.'),
            recur: z.number().optional().describe('The recurrence interval (e.g. 1 for monthly if recurUnit is MONTH).'),
            recurUnit: z.string().optional().describe('The recurrence unit (e.g. MONTH, YEAR).'),
            duePeriod: z.number().optional().describe('The payment due period value.'),
            dueUnit: z.string().optional().describe('The payment due period unit.'),
            paymentMethod: z.string().optional().describe('The payment method for this contract (e.g. INVOICE, DIRECT_DEBIT).'),
            trialPeriod: z.number().optional().describe('The trial period length.'),
            trialUnit: z.string().optional().describe('The trial period unit.'),
            trialPeriodEndAction: z.string().optional().describe('Action to take when the trial period ends.'),
            hasTrialperiod: z.boolean().optional().describe('Whether this contract has a trial period.'),
            couponCode: z.string().optional().describe('A coupon code to apply to this contract.'),
            ccDisallowTermination: z.boolean().optional().describe('Whether to disallow termination from the customer center.'),
            taxConfig: z.string().optional().describe('Tax configuration for this contract.'),
            documentDeliveryMode: z.string().optional().describe('How documents should be delivered (e.g. EMAIL, MAIL).'),
            zugferdProfile: z.string().optional().describe('The ZUGFeRD e-invoice profile to use.'),
            extraTextInvoiceHeader: z.string().optional().describe('Extra text to include in the invoice header.'),
            extraTextInvoiceFooter: z.string().optional().describe('Extra text to include in the invoice footer.'),
            extraTextInvoiceEmail: z.string().optional().describe('Extra text to include in the invoice email.'),
            extraTextCreditnoteHeader: z.string().optional().describe('Extra text to include in the credit note header.'),
            extraTextCreditnoteFooter: z.string().optional().describe('Extra text to include in the credit note footer.'),
            extraTextCreditnoteEmail: z.string().optional().describe('Extra text to include in the credit note email.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.put(`/Contracts/${contractNumber}`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Lifecycle ───────────────────────────────────────────────────────

    server.tool(
        'activate_contract',
        'Activate a contract, transitioning it from draft to active status. Optionally sends an order confirmation email to the customer upon activation.',
        {
            contractNumber: z.number().describe('The unique contract number to activate.'),
            sendOrderConfirmation: z
                .boolean()
                .optional()
                .describe('Whether to send an order confirmation email to the customer upon activation.'),
        },
        async ({ contractNumber, sendOrderConfirmation }) => {
            try {
                const params = buildParams({ sendOrderConfirmation });
                const data = await client.post(`/Contracts/${contractNumber}/activate`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'cancel_contract',
        'Cancel a contract. This reverts the contract, typically moving it back to a non-active state. Use this to undo an activation or abandon a contract that has not yet been billed.',
        {
            contractNumber: z.number().describe('The unique contract number to cancel.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/cancel`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'terminate_contract',
        'Terminate an active contract. Supports ordinary and extraordinary termination, with options to notify the customer, auto-downgrade subscription items, and skip invoice corrections. The terminationDate controls when the contract ends.',
        {
            contractNumber: z.number().describe('The unique contract number to terminate.'),
            terminationDate: z
                .string()
                .optional()
                .describe('The date the contract should be terminated, in YYYY-MM-DD format. If omitted, the earliest possible date is used.'),
            sendMailToCustomer: z
                .boolean()
                .optional()
                .describe('Whether to send a termination notification email to the customer.'),
            extraordinaryTermination: z
                .boolean()
                .optional()
                .describe('Whether this is an extraordinary (immediate) termination, bypassing the normal notice period.'),
            autoDowngradeSubscriptionItems: z
                .boolean()
                .optional()
                .describe('Whether to automatically downgrade subscription items upon termination.'),
            skipInvoiceCorrection: z
                .boolean()
                .optional()
                .describe('Whether to skip generating invoice corrections during termination.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/terminate`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'calculate_contract_termination',
        'Calculate and preview a contract termination without actually executing it. Returns information such as the effective termination date and any financial impacts. Useful for showing customers what would happen if they terminate.',
        {
            contractNumber: z.number().describe('The unique contract number to preview termination for.'),
            terminationDate: z
                .string()
                .optional()
                .describe('The desired termination date in YYYY-MM-DD format. If omitted, the earliest possible date is calculated.'),
        },
        async ({ contractNumber, terminationDate }) => {
            try {
                const params = buildParams({ terminationDate });
                const data = await client.get(`/Contracts/${contractNumber}/calculateTermination`, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Billing ─────────────────────────────────────────────────────────

    server.tool(
        'create_interim_invoice',
        'Create an interim invoice and/or credit note for a contract. This triggers an off-cycle billing run for the contract, generating invoices and/or credit notes for the current period.',
        {
            contractNumber: z.number().describe('The unique contract number to create an interim invoice for.'),
            includeInvoices: z
                .boolean()
                .optional()
                .describe('Whether to include invoices in the interim billing.'),
            includeCreditNotes: z
                .boolean()
                .optional()
                .describe('Whether to include credit notes in the interim billing.'),
        },
        async ({ contractNumber, includeInvoices, includeCreditNotes }) => {
            try {
                const params = buildParams({ includeInvoices, includeCreditNotes });
                const data = await client.post(`/Contracts/${contractNumber}/interimBilling`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Upgrades / Downgrades ───────────────────────────────────────────

    server.tool(
        'small_upgrade_contract',
        'Perform a small upgrade or downgrade on a contract by adding or removing individual subscription items. This does not change the subscription template, only the items within it. Useful for adding add-ons or removing optional line items.',
        {
            contractNumber: z.number().describe('The unique contract number to upgrade/downgrade.'),
            upgradeDate: z
                .string()
                .optional()
                .describe('The date the upgrade should take effect, in YYYY-MM-DD format.'),
            itemsToRemove: z
                .array(z.string())
                .optional()
                .describe('Array of item numbers to remove from the contract.'),
            itemsToAdd: z
                .array(z.object({}).passthrough())
                .optional()
                .describe('Array of item objects to add to the contract. Each object describes a subscription item.'),
            hintTextCustomer: z
                .string()
                .optional()
                .describe('A hint or note text visible to the customer regarding this upgrade.'),
            copyCustomPrices: z
                .boolean()
                .optional()
                .describe('Whether to copy custom prices from the current contract to the upgraded items.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/smallUpgrade`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'big_upgrade_contract',
        'Perform a big upgrade or downgrade on a contract by switching to a different subscription template entirely. This replaces the contract\'s subscription plan and can optionally inherit settings from the existing contract.',
        {
            contractNumber: z.number().describe('The unique contract number to upgrade/downgrade.'),
            upgradeDate: z
                .string()
                .optional()
                .describe('The date the upgrade should take effect, in YYYY-MM-DD format.'),
            hintTextCustomer: z
                .string()
                .optional()
                .describe('A hint or note text visible to the customer regarding this upgrade.'),
            contractSubscriptionTemplate: z
                .string()
                .optional()
                .describe('The UUID or identifier of the new subscription template to switch to.'),
            inheritContractStart: z
                .boolean()
                .optional()
                .describe('Whether to keep the original contract start date on the new contract.'),
            copyCustomPrices: z
                .boolean()
                .optional()
                .describe('Whether to copy custom prices from the old contract to the new one.'),
            copyDiscounts: z
                .boolean()
                .optional()
                .describe('Whether to copy discount configurations from the old contract to the new one.'),
            copyComissionRules: z
                .boolean()
                .optional()
                .describe('Whether to copy commission rules from the old contract to the new one.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/bigUpgrade`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Custom Fields ───────────────────────────────────────────────────

    server.tool(
        'get_contract_custom_fields',
        'Retrieve all custom fields associated with a contract. Custom fields are user-defined key-value pairs that can store arbitrary metadata on a contract.',
        {
            contractNumber: z.number().describe('The unique contract number whose custom fields to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/CustomFields`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'set_contract_custom_fields',
        'Set custom fields on a contract, replacing all existing custom fields. Pass a complete object of key-value pairs. Any existing custom fields not included will be removed.',
        {
            contractNumber: z.number().describe('The unique contract number whose custom fields to set.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('An object of key-value pairs representing the complete set of custom fields.'),
        },
        async ({ contractNumber, customFields }) => {
            try {
                const data = await client.put(`/Contracts/${contractNumber}/CustomFields`, customFields);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'patch_contract_custom_fields',
        'Partially update custom fields on a contract. Only the specified key-value pairs will be added or updated; existing custom fields not included in the request are left unchanged.',
        {
            contractNumber: z.number().describe('The unique contract number whose custom fields to patch.'),
            customFields: z
                .record(z.string(), z.unknown())
                .describe('An object of key-value pairs representing the custom fields to add or update.'),
        },
        async ({ contractNumber, customFields }) => {
            try {
                const data = await client.patch(`/Contracts/${contractNumber}/CustomFields`, customFields);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Discounts ───────────────────────────────────────────────────────

    server.tool(
        'get_contract_discounts',
        'Retrieve all discount configurations currently assigned to a contract. Returns details about each discount including the percentage, validity period, and the underlying discount configuration name.',
        {
            contractNumber: z.number().describe('The unique contract number whose discounts to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/ContractDiscounts`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_discount',
        'Assign a discount configuration to a contract. The discount is identified by its configuration name and can be customized with a specific percentage and validity period.',
        {
            contractNumber: z.number().describe('The unique contract number to assign the discount to.'),
            discountConfigName: z.string().describe('The name of the discount configuration to assign.'),
            discountPercent: z
                .number()
                .optional()
                .describe('The discount percentage to apply. If omitted, the default from the discount configuration is used.'),
            validFrom: z
                .string()
                .optional()
                .describe('The start date of the discount validity in YYYY-MM-DD format.'),
            validTo: z
                .string()
                .optional()
                .describe('The end date of the discount validity in YYYY-MM-DD format.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/ContractDiscounts`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_contract_discount',
        'Update an existing discount assigned to a contract. The discount is identified by its UUID. Can modify the discount configuration name, percentage, and validity period.',
        {
            contractNumber: z.number().describe('The unique contract number that owns the discount.'),
            discountUUID: z.string().describe('The UUID of the discount assignment to update.'),
            discountConfigName: z.string().describe('The name of the discount configuration.'),
            discountPercent: z
                .number()
                .optional()
                .describe('The discount percentage to apply.'),
            validFrom: z
                .string()
                .optional()
                .describe('The start date of the discount validity in YYYY-MM-DD format.'),
            validTo: z
                .string()
                .optional()
                .describe('The end date of the discount validity in YYYY-MM-DD format.'),
        },
        async ({ contractNumber, discountUUID, ...body }) => {
            try {
                const data = await client.put(
                    `/Contracts/${contractNumber}/ContractDiscounts/${encodeURIComponent(discountUUID)}`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Recurring Payment Configs ───────────────────────────────────────

    server.tool(
        'get_contract_recurring_payment_configs',
        'Retrieve all recurring payment configurations for a contract. Returns details about payment providers, methods, reference IDs, and whether automatic payment booking is enabled.',
        {
            contractNumber: z.number().describe('The unique contract number whose recurring payment configs to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/ContractRecurringPaymentConfigs`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_recurring_payment_config',
        'Create a recurring payment configuration for a contract. Configures how automatic recurring payments are collected, including the payment provider, method, and reference ID.',
        {
            contractNumber: z.number().describe('The unique contract number to add the recurring payment config to.'),
            paymentMethod: z.string().optional().describe('The payment method (e.g. DIRECT_DEBIT, CREDIT_CARD).'),
            paymentProvider: z.string().optional().describe('The payment service provider name.'),
            referenceId: z.string().optional().describe('The external reference ID at the payment provider (e.g. subscription ID, mandate reference).'),
            pspPaymentMethod: z.string().optional().describe('The payment method identifier at the PSP.'),
            active: z.boolean().optional().describe('Whether this recurring payment config is active.'),
            bookIncomingPayment: z.boolean().optional().describe('Whether to automatically book incoming payments.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/ContractRecurringPaymentConfigs`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'update_contract_recurring_payment_config',
        'Update the recurring payment configuration for a contract. Can modify the payment provider, method, reference ID, active status, and auto-booking settings.',
        {
            contractNumber: z.number().describe('The unique contract number whose recurring payment config to update.'),
            paymentMethod: z.string().optional().describe('The payment method (e.g. DIRECT_DEBIT, CREDIT_CARD).'),
            paymentProvider: z.string().optional().describe('The payment service provider name.'),
            referenceId: z.string().optional().describe('The external reference ID at the payment provider.'),
            pspPaymentMethod: z.string().optional().describe('The payment method identifier at the PSP.'),
            active: z.boolean().optional().describe('Whether this recurring payment config is active.'),
            bookIncomingPayment: z.boolean().optional().describe('Whether to automatically book incoming payments.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.put(`/Contracts/${contractNumber}/ContractRecurringPaymentConfigs`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Pricing ─────────────────────────────────────────────────────────

    server.tool(
        'calculate_contract_item_price',
        'Calculate the price of an item in a non-recurring (one-time) context within a contract. Useful for previewing what an item would cost given a specific performance period, currency, and quantity.',
        {
            contractNumber: z.number().describe('The unique contract number to calculate the item price for.'),
            itemNumber: z.string().describe('The item number to calculate the price for.'),
            performanceDateStart: z
                .string()
                .optional()
                .describe('The start of the performance period in YYYY-MM-DD format.'),
            performanceDateEnd: z
                .string()
                .optional()
                .describe('The end of the performance period in YYYY-MM-DD format.'),
            currency: z.string().optional().describe('The currency code (e.g. EUR, USD) for the price calculation.'),
            quantity: z.number().optional().describe('The quantity of items to calculate the price for.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/calculateItemPrice`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_contract_prices',
        'Retrieve the current prices for a contract or subscription. Returns detailed pricing for all subscription items, optionally filtered by date and item status.',
        {
            contractNumber: z.number().describe('The unique contract number whose prices to retrieve.'),
            date: z
                .string()
                .optional()
                .describe('The date for which to retrieve prices in YYYY-MM-DD format. Defaults to today.'),
            subscriptionItemStatus: z
                .string()
                .optional()
                .describe('Filter by subscription item status (e.g. ACTIVE, INACTIVE).'),
        },
        async ({ contractNumber, date, subscriptionItemStatus }) => {
            try {
                const params = buildParams({ date, subscriptionItemStatus });
                const data = await client.get(`/Contracts/${contractNumber}/prices`, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Commission Rules ────────────────────────────────────────────────

    server.tool(
        'get_contract_commission_rules',
        'Retrieve all commission rules configured for a contract. Commission rules define how and when commissions are calculated and paid for this contract.',
        {
            contractNumber: z.number().describe('The unique contract number whose commission rules to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/ContractCommissionRules`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_commission_rule',
        'Create a new commission rule for a contract. Defines the commission percentage, validity period, applicable item types, and which contract/item receives the commission payment.',
        {
            contractNumber: z.number().describe('The unique contract number to add the commission rule to.'),
            commissionPercent: z.number().describe('The commission percentage.'),
            validFrom: z.string().optional().describe('The start date of the commission rule validity in YYYY-MM-DD format.'),
            validTo: z.string().optional().describe('The end date of the commission rule validity in YYYY-MM-DD format.'),
            commissionItemNumber: z.string().optional().describe('The item number used for commission billing.'),
            commissionContractNumber: z.number().optional().describe('The contract number that receives the commission.'),
            applyRecurrItems: z.boolean().optional().describe('Whether the commission applies to recurring items.'),
            applyOneTimeItems: z.boolean().optional().describe('Whether the commission applies to one-time items.'),
            applyMode: z.string().optional().describe('The commission apply mode.'),
            items: z.array(z.unknown()).optional().describe('Array of specific items the commission rule applies to.'),
            useItems: z.boolean().optional().describe('Whether to use the items array to restrict which items the rule applies to.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/ContractCommissionRules`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Email Recipients ────────────────────────────────────────────────

    server.tool(
        'get_contract_email_recipients',
        'Retrieve all additional email recipients configured for a contract. These are extra email addresses that receive copies of contract-related communications such as invoices or notifications.',
        {
            contractNumber: z.number().describe('The unique contract number whose email recipients to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/EmailReceipients`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'add_contract_email_recipient',
        'Add an additional email recipient to a contract. The recipient will receive copies of contract-related communications for the specified use case (e.g. invoices, credit notes).',
        {
            contractNumber: z.number().describe('The unique contract number to add the email recipient to.'),
            usecase: z.string().describe('The use case for which this recipient should receive emails (e.g. INVOICE, CREDITNOTE).'),
            email: z.string().describe('The email address of the additional recipient.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/EmailReceipients`, {
                    contractNumber,
                    ...body,
                });
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Templates ───────────────────────────────────────────────────────

    server.tool(
        'list_contract_templates',
        'Retrieve all contract/subscription templates from Fakturia. Templates define pre-configured subscription plans with items, pricing, and billing settings that can be used to quickly create new contracts.',
        {},
        async () => {
            try {
                const data = await client.get('/ContractSubscriptionTemplates');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_from_template',
        'Create a new contract from a subscription template. Uses a pre-configured template to set up the contract with predefined items, pricing, and billing configuration. Optionally activates the contract and sends an order confirmation immediately.',
        {
            uuid: z.string().describe('The UUID of the subscription template to create the contract from.'),
            customerNumber: z.string().describe('The customer number who will own the new contract.'),
            issueDate: z.string().optional().describe('The issue date of the contract in YYYY-MM-DD format.'),
            activateContract: z
                .boolean()
                .optional()
                .describe('Whether to immediately activate the contract after creation.'),
            sendOrderConfirmation: z
                .boolean()
                .optional()
                .describe('Whether to send an order confirmation email to the customer.'),
        },
        async ({ uuid, ...body }) => {
            try {
                const data = await client.post(
                    `/ContractSubscriptionTemplates/${encodeURIComponent(uuid)}/createContract`,
                    body,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Attachments ─────────────────────────────────────────────────────

    server.tool(
        'get_contract_attachments',
        'Retrieve all attachments associated with a contract. Returns metadata about each attachment including file name, MIME type, and visibility settings.',
        {
            contractNumber: z.number().describe('The unique contract number whose attachments to retrieve.'),
        },
        async ({ contractNumber }) => {
            try {
                const data = await client.get(`/Contracts/${contractNumber}/ContractAttachments`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'create_contract_attachment',
        'Upload and attach a document to a contract. The document must be provided as a base64-encoded string. Can be configured to be sent to the customer with invoices and/or shown in the customer center.',
        {
            contractNumber: z.number().describe('The unique contract number to attach the document to.'),
            document: z.string().describe('The document content as a base64-encoded string.'),
            fileName: z.string().describe('The file name of the attachment (e.g. "terms.pdf").'),
            mimeType: z.string().describe('The MIME type of the attachment (e.g. "application/pdf").'),
            sendToCustomer: z
                .boolean()
                .optional()
                .describe('Whether to send this attachment to the customer with invoice emails.'),
            sendPermanently: z
                .boolean()
                .optional()
                .describe('Whether to send this attachment permanently with every invoice email.'),
            showInCustomercenter: z
                .boolean()
                .optional()
                .describe('Whether to show this attachment in the customer center portal.'),
        },
        async ({ contractNumber, ...body }) => {
            try {
                const data = await client.post(`/Contracts/${contractNumber}/ContractAttachments`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'download_contract_attachment',
        'Download a specific contract attachment by its document ID. Returns the attachment content as a base64-encoded string.',
        {
            contractNumber: z.number().describe('The unique contract number that owns the attachment.'),
            documentId: z.string().describe('The unique document ID of the attachment to download.'),
        },
        async ({ contractNumber, documentId }) => {
            try {
                const data = await client.get(
                    `/Contracts/${contractNumber}/ContractAttachments/${encodeURIComponent(documentId)}`,
                );
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    // ── Account Change ──────────────────────────────────────────────────

    server.tool(
        'change_contract_account',
        'Change the owning billing account of a contract. Moves the contract from its current account to a different target account. This is useful when a customer restructures their billing or merges accounts.',
        {
            contractNumber: z.number().describe('The unique contract number to move to a different account.'),
            targetAccountNo: z.string().describe('The target account number to transfer the contract to.'),
        },
        async ({ contractNumber, targetAccountNo }) => {
            try {
                const params = buildParams({ targetAccountNo });
                const data = await client.post(`/Contracts/${contractNumber}/changeBillingAccount`, undefined, params);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
