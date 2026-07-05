import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ErrorStrip from './ErrorStrip.svelte';
import { ApiError } from '$lib/api/client';

describe('ErrorStrip', () => {
	it('renders a plain Error message', async () => {
		const screen = render(ErrorStrip, { error: new Error('fetch failed') });
		await expect.element(screen.getByText('fetch failed')).toBeInTheDocument();
	});

	it('renders backend error body details for ApiError', async () => {
		const err = new ApiError(
			404,
			{
				timestamp: '2026-07-05T10:00:00',
				status: 404,
				error: 'Not Found',
				message: 'Expense not found with id: 99',
				path: '/api/expense'
			},
			'404'
		);
		const screen = render(ErrorStrip, { error: err });
		await expect.element(screen.getByText('Expense not found with id: 99')).toBeInTheDocument();
		await expect.element(screen.getByText(/404\s+Not Found/)).toBeInTheDocument();
	});
});
