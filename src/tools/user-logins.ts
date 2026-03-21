import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult } from './util.js';
import { z } from 'zod';

export function registerUserLoginTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'create_user_login',
        'Create a new user login for the Fakturia customer center. A user login allows a customer to access the self-service customer center where they can view invoices, manage subscriptions, and update their profile. Requires a login name and customer number. Optionally set an initial password and send a notification email to the user.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) for the new user login. Must be unique across all user logins.'),
            customerNumber: z
                .string()
                .describe('The customer number to associate this user login with. The user will have access to this customer\'s data in the customer center.'),
            password: z
                .string()
                .optional()
                .describe('The initial password for the user login. If omitted, the user will need to set a password through the activation process.'),
            notifyMail: z
                .boolean()
                .optional()
                .describe('When true, a notification email is sent to the customer informing them about the new login credentials.'),
        },
        async ({ userLoginName, customerNumber, password, notifyMail }) => {
            try {
                const body: Record<string, unknown> = { userLoginName, customerNumber };
                if (password !== undefined) body.password = password;
                if (notifyMail !== undefined) body.notifyMail = notifyMail;
                const data = await client.post('/UserLogins', body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_user_login',
        'Retrieve a single user login by its login name. Returns full details of the user login including the associated customer number, login status (active, locked), and metadata such as creation and last login dates.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) of the user login to retrieve.'),
        },
        async ({ userLoginName }) => {
            try {
                const data = await client.get(`/UserLogins/${encodeURIComponent(userLoginName)}`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'activate_user_login',
        'Activate a user login for the customer center. Changes the login status from locked or inactive to active, allowing the user to sign in. Optionally send a notification email to inform the user that their account has been activated.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) of the user login to activate.'),
            notifyMail: z
                .boolean()
                .optional()
                .describe('When true, a notification email is sent to the customer informing them that their login has been activated.'),
        },
        async ({ userLoginName, notifyMail }) => {
            try {
                const body: Record<string, unknown> = {};
                if (notifyMail !== undefined) body.notifyMail = notifyMail;
                const data = await client.post(`/UserLogins/${encodeURIComponent(userLoginName)}/activate`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'lock_user_login',
        'Lock a user login for the customer center. Changes the login status to locked, preventing the user from signing in. The login can be reactivated later using the activate endpoint. Optionally send a notification email to inform the user that their account has been locked.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) of the user login to lock.'),
            notifyMail: z
                .boolean()
                .optional()
                .describe('When true, a notification email is sent to the customer informing them that their login has been locked.'),
        },
        async ({ userLoginName, notifyMail }) => {
            try {
                const body: Record<string, unknown> = {};
                if (notifyMail !== undefined) body.notifyMail = notifyMail;
                const data = await client.post(`/UserLogins/${encodeURIComponent(userLoginName)}/lock`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'change_user_login_password',
        'Change the password of a user login for the customer center. Sets a new password for the specified user login. Optionally send a notification email to inform the user that their password has been changed.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) of the user login whose password should be changed.'),
            password: z
                .string()
                .describe('The new password for the user login.'),
            notifyMail: z
                .boolean()
                .optional()
                .describe('When true, a notification email is sent to the customer informing them that their password has been changed.'),
        },
        async ({ userLoginName, password, notifyMail }) => {
            try {
                const body: Record<string, unknown> = { password };
                if (notifyMail !== undefined) body.notifyMail = notifyMail;
                const data = await client.post(`/UserLogins/${encodeURIComponent(userLoginName)}/password`, body);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_user_login_session_token',
        'Create a session token for a user login, enabling single sign-on (SSO) into the Fakturia customer center. Returns a temporary session token that can be used to authenticate the user directly into the customer center without requiring them to enter their credentials. Useful for embedding customer center access within your own application.',
        {
            userLoginName: z
                .string()
                .describe('The login name (username) of the user login to create a session token for.'),
        },
        async ({ userLoginName }) => {
            try {
                const data = await client.get(`/UserLogins/${encodeURIComponent(userLoginName)}/sessionToken`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
