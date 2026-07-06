import { describe, expect, it } from 'vitest';
import { formatDateTime, formatMoney, formatUnits, humanize } from './format';

describe('formatMoney', () => {
	it('formats EUR with two decimals', () => {
		// de-DE uses non-breaking spaces; compare digits and symbol loosely
		expect(formatMoney(45.99)).toContain('45,99');
		expect(formatMoney(45.99)).toContain('€');
	});
});

describe('formatDateTime', () => {
	it('trims ISO timestamp to minutes', () => {
		expect(formatDateTime('2026-06-13T10:00:00')).toBe('2026-06-13 10:00');
	});

	it('handles empty string', () => {
		expect(formatDateTime('')).toBe('');
	});
});

describe('humanize', () => {
	it('lowercases and replaces underscores', () => {
		expect(humanize('BARS_AND_RESTAURANTS')).toBe('bars and restaurants');
	});
});

describe('formatUnits', () => {
	it('caps at four fraction digits', () => {
		expect(formatUnits(197.5544235)).toBe('197.5544');
	});
});
