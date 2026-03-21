export interface ApiErrorDetail {
    errorKey?: string;
    errorMessage?: string;
    message?: string;
}

export class FakturiaApiError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number,
        public readonly errors: ApiErrorDetail[] = [],
    ) {
        super(message);
        this.name = 'FakturiaApiError';
    }
}

export class FakturiaApiClient {
    private readonly baseUrl: string;
    private readonly apiKey: string;
    private readonly timeoutMs: number;

    constructor(baseUrl: string, apiKey: string, options?: { timeoutMs?: number }) {
        this.baseUrl = baseUrl.replace(/\/+$/, '');
        this.apiKey = apiKey;
        this.timeoutMs = options?.timeoutMs ?? 30_000;
    }

    async get<T = unknown>(path: string, params?: Record<string, string>): Promise<T> {
        const url = this.buildUrl(path, params);
        return this.request<T>(url, { method: 'GET' });
    }

    async post<T = unknown>(path: string, body?: unknown, params?: Record<string, string>): Promise<T> {
        const url = this.buildUrl(path, params);
        return this.request<T>(url, {
            method: 'POST',
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    }

    async put<T = unknown>(path: string, body: unknown, params?: Record<string, string>): Promise<T> {
        const url = this.buildUrl(path, params);
        return this.request<T>(url, {
            method: 'PUT',
            body: JSON.stringify(body),
        });
    }

    async patch<T = unknown>(path: string, body: unknown, params?: Record<string, string>): Promise<T> {
        const url = this.buildUrl(path, params);
        return this.request<T>(url, {
            method: 'PATCH',
            body: JSON.stringify(body),
        });
    }

    async delete<T = unknown>(path: string, params?: Record<string, string>): Promise<T> {
        const url = this.buildUrl(path, params);
        return this.request<T>(url, { method: 'DELETE' });
    }

    private buildUrl(path: string, params?: Record<string, string>): URL {
        const url = new URL('/api/v1' + path, this.baseUrl);
        if (params) {
            for (const [key, value] of Object.entries(params)) {
                if (value !== undefined && value !== '') {
                    url.searchParams.set(key, value);
                }
            }
        }
        return url;
    }

    private async request<T>(url: URL, init: RequestInit): Promise<T> {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

        try {
            const response = await fetch(url, {
                ...init,
                signal: controller.signal,
                headers: {
                    'api-key': this.apiKey,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
            });

            const text = await response.text();
            let data: T;
            try {
                data = JSON.parse(text) as T;
            } catch {
                if (!response.ok) {
                    throw new FakturiaApiError(
                        `HTTP ${response.status}: ${response.statusText}`,
                        response.status,
                    );
                }
                data = text as unknown as T;
            }

            if (!response.ok) {
                const errors: ApiErrorDetail[] = [];
                if (Array.isArray(data)) {
                    errors.push(...(data as ApiErrorDetail[]));
                } else if (data && typeof data === 'object' && 'errorMessage' in data) {
                    errors.push(data as ApiErrorDetail);
                }
                const msg = errors.map(e => e.errorMessage ?? e.message).filter(Boolean).join('; ');
                throw new FakturiaApiError(
                    msg || `HTTP ${response.status}: ${response.statusText}`,
                    response.status,
                    errors,
                );
            }

            return data;
        } catch (err) {
            if (err instanceof FakturiaApiError) throw err;
            if (err instanceof DOMException && err.name === 'AbortError') {
                throw new FakturiaApiError(`Request timed out after ${this.timeoutMs}ms`, 408);
            }
            throw new FakturiaApiError(
                `Network error: ${err instanceof Error ? err.message : String(err)}`,
                0,
            );
        } finally {
            clearTimeout(timeout);
        }
    }
}
