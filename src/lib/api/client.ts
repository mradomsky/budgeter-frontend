import type {
	AccountResponse,
	ApiErrorBody,
	PortfolioHistoryResponse,
	PriceSyncResult,
	ExpenseRequest,
	ExpenseResponse,
	ImportSource,
	IncomeRequest,
	IncomeResponse,
	NetWorthResponse,
	Page,
	PageParams
} from './types';

/** Error carrying the backend's JSON error body (GlobalExceptionHandler shape). */
export class ApiError extends Error {
	status: number;
	body: ApiErrorBody | null;

	constructor(status: number, body: ApiErrorBody | null, fallback: string) {
		super(body?.message ?? fallback);
		this.status = status;
		this.body = body;
	}
}

export function pageQuery(params: PageParams): string {
	const q = new URLSearchParams();
	if (params.page !== undefined) q.set('page', String(params.page));
	if (params.size !== undefined) q.set('size', String(params.size));
	if (params.sort) q.set('sort', params.sort);
	const s = q.toString();
	return s ? `?${s}` : '';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const res = await fetch(path, init);
	if (!res.ok) {
		let body: ApiErrorBody | null = null;
		try {
			body = (await res.json()) as ApiErrorBody;
		} catch {
			// non-JSON error body (e.g. proxy failure)
		}
		throw new ApiError(res.status, body, `${res.status} ${res.statusText}`);
	}
	if (res.status === 204) return undefined as T;
	const contentType = res.headers.get('content-type') ?? '';
	if (contentType.includes('application/json')) return (await res.json()) as T;
	return (await res.text()) as T;
}

function jsonInit(method: string, body: unknown): RequestInit {
	return {
		method,
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	};
}

function crud<Req, Res>(base: string) {
	return {
		list: (params: PageParams = {}) => request<Page<Res>>(`${base}${pageQuery(params)}`),
		get: (id: number) => request<Res>(`${base}/${id}`),
		create: (body: Req) => request<Res>(base, jsonInit('POST', body)),
		update: (id: number, body: Req) => request<Res>(`${base}/${id}`, jsonInit('PUT', body)),
		remove: (id: number) => request<void>(`${base}/${id}`, { method: 'DELETE' })
	};
}

export const expenseApi = crud<ExpenseRequest, ExpenseResponse>('/api/expense');
export const incomeApi = crud<IncomeRequest, IncomeResponse>('/api/income');

export function importFile(source: ImportSource, file: File): Promise<string> {
	const form = new FormData();
	form.append('file', file);
	return request<string>(`/api/import/${source}`, { method: 'POST', body: form });
}

export function getNetWorth(): Promise<NetWorthResponse> {
	return request<NetWorthResponse>('/api/net-worth');
}

export function getAccounts(): Promise<AccountResponse[]> {
	return request<AccountResponse[]>('/api/accounts');
}

export function getPortfolioHistory(): Promise<PortfolioHistoryResponse> {
	return request<PortfolioHistoryResponse>('/api/portfolio/history');
}

export function syncPrices(): Promise<PriceSyncResult> {
	return request<PriceSyncResult>('/api/prices/sync', { method: 'POST' });
}

export async function getHealth(): Promise<'UP' | 'DOWN'> {
	try {
		const res = await fetch('/actuator/health');
		if (!res.ok) return 'DOWN';
		const body = (await res.json()) as { status?: string };
		return body.status === 'UP' ? 'UP' : 'DOWN';
	} catch {
		return 'DOWN';
	}
}
