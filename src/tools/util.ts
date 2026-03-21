import { FakturiaApiError } from '../client.js';

export function errorResult(err: unknown) {
    if (err instanceof FakturiaApiError) {
        let text = `Error (${err.statusCode}): ${err.message}`;
        if (err.errors.length > 0) {
            for (const e of err.errors) {
                const msg = e.errorMessage ?? e.message;
                if (msg && msg !== err.message) {
                    text += `\n  - ${msg}`;
                }
            }
        }
        return { content: [{ type: 'text' as const, text }], isError: true };
    }
    const message = err instanceof Error ? err.message : String(err);
    return { content: [{ type: 'text' as const, text: `Unexpected error: ${message}` }], isError: true };
}

export function jsonResult(data: unknown) {
    return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

export function optStr(value: string | undefined): Record<string, string> {
    const params: Record<string, string> = {};
    return params;
}

export function buildParams(obj: Record<string, unknown>): Record<string, string> {
    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined && value !== null && value !== '') {
            params[key] = String(value);
        }
    }
    return params;
}
