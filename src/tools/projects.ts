import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { FakturiaApiClient } from '../client.js';
import { errorResult, jsonResult } from './util.js';
import { z } from 'zod';

export function registerProjectTools(server: McpServer, client: FakturiaApiClient) {
    server.tool(
        'list_projects',
        'Retrieve all projects from Fakturia. Returns a list of every project configured in the account, including their names, short names, and associated metadata.',
        {},
        async () => {
            try {
                const data = await client.get('/Projects');
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );

    server.tool(
        'get_contracts_by_project',
        'Retrieve all contracts associated with a specific project. Looks up the project by its unique short name and returns all contracts linked to it, including contract details such as status, dates, and related customer information.',
        {
            shortName: z
                .string()
                .describe(
                    'The unique short name identifier of the project whose contracts should be retrieved.',
                ),
        },
        async ({ shortName }) => {
            try {
                const data = await client.get(`/Projects/${encodeURIComponent(shortName)}/Contracts`);
                return jsonResult(data);
            } catch (err) {
                return errorResult(err);
            }
        },
    );
}
