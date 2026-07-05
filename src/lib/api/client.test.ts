import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, expenseApi, getHealth, importFile, pageQuery } from './client';

describe('pageQuery', () => {
	it('returns empty string for no params', () => {
		expect(pageQuery({})).toBe('');
	});

	it('serializes page, size and sort', () => {
		expect(pageQuery({ page: 2, size: 50, sort: 'amount,desc' })).toBe(
			'?page=2&size=50&sort=amount%2Cdesc'
		);
	});

	it('keeps page 0 explicit', () => {
		expect(pageQuery({ page: 0 })).toBe('?page=0');
	});
});

function mockFetch(response: Response) {
	const spy = vi.fn().mockResolvedValue(response);
	vi.stubGlobal('fetch', spy);
	return spy;
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('request handling', () => {
	it('parses JSON success responses', async () => {
		const body = { content: [], totalElements: 0, totalPages: 0, number: 0 };
		mockFetch(
			new Response(JSON.stringify(body), {
				status: 200,
				headers: { 'content-type': 'application/json' }
			})
		);
		const page = await expenseApi.list({ page: 0 });
		expect(page.totalElements).toBe(0);
	});

	it('throws ApiError with backend error body on 404', async () => {
		const errorBody = {
			timestamp: '2026-07-05T10:00:00',
			status: 404,
			error: 'Not Found',
			message: 'Expense not found with id: 99',
			path: '/api/expense'
		};
		mockFetch(new Response(JSON.stringify(errorBody), { status: 404 }));
		const err = await expenseApi.get(99).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(ApiError);
		expect((err as ApiError).status).toBe(404);
		expect((err as ApiError).message).toBe('Expense not found with id: 99');
	});

	it('returns undefined for 204 delete', async () => {
		mockFetch(new Response(null, { status: 204 }));
		await expect(expenseApi.remove(1)).resolves.toBeUndefined();
	});

	it('returns plain text for import responses', async () => {
		const spy = mockFetch(
			new Response('Imported 3 records', { status: 200, headers: { 'content-type': 'text/plain' } })
		);
		const file = new File(['a,b\n1,2'], 'export.csv', { type: 'text/csv' });
		const result = await importFile('trading212', file);
		expect(result).toBe('Imported 3 records');
		const [url, init] = spy.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('/api/import/trading212');
		expect(init.body).toBeInstanceOf(FormData);
	});
});

describe('getHealth', () => {
	it('maps UP status', async () => {
		mockFetch(
			new Response(JSON.stringify({ status: 'UP' }), {
				status: 200,
				headers: { 'content-type': 'application/json' }
			})
		);
		await expect(getHealth()).resolves.toBe('UP');
	});

	it('maps network failure to DOWN', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
		await expect(getHealth()).resolves.toBe('DOWN');
	});
});
