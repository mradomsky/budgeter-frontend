const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

export function formatMoney(value: number): string {
	return eur.format(value);
}

/** "2026-06-13T10:00:00" → "2026-06-13 10:00" */
export function formatDateTime(iso: string): string {
	if (!iso) return '';
	return iso.slice(0, 16).replace('T', ' ');
}

/** "BARS_AND_RESTAURANTS" → "bars and restaurants" */
export function humanize(value: string): string {
	return value.toLowerCase().replaceAll('_', ' ');
}

export function formatUnits(value: number): string {
	return value.toLocaleString('en-US', { maximumFractionDigits: 4 });
}
