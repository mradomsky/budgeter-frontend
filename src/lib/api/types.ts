// DTOs mirroring budgeter-backend (see backend docs/API.md, docs/DOMAIN_MODEL.md).

export const EXPENSE_CATEGORIES = ['FIXED', 'NEEDS', 'WANTS'] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const INCOME_CATEGORIES = [
	'SALARY',
	'FREELANCE',
	'INVESTMENTS',
	'BUSINESS',
	'GIFTS_AND_BONUSES',
	'RENTAL',
	'GOVERNMENT_BENEFITS',
	'OTHER_INCOME'
] as const;
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

export const TAGS = [
	'FOOD',
	'BARS_AND_RESTAURANTS',
	'TRANSPORT',
	'ENTERTAINMENT',
	'SHOPPING',
	'HEALTH',
	'EDUCATION',
	'HOUSING',
	'CLOTHING',
	'UTILITIES',
	'INSURANCE',
	'PETS',
	'SUBSCRIPTIONS',
	'SPORTS_AND_HOBBIES',
	'PERSONAL_CARE',
	'GIFTS',
	'DONATIONS',
	'BANKING_AND_TAXES',
	'TRAVEL',
	'VICES',
	'DEBT',
	'OTHER'
] as const;
export type Tag = (typeof TAGS)[number];

export interface TransactionRequest<C extends string> {
	amount: number;
	name: string;
	category: C;
	description?: string;
	tags: Tag[];
	accountId?: number;
	transactionDate?: string;
}

export interface TransactionResponse<C extends string> {
	id: number;
	amount: number;
	name: string;
	category: C;
	description?: string;
	tags: Tag[];
	accountId?: number;
	accountName?: string;
	transactionDate: string;
	createdAt: string;
}

export type ExpenseRequest = TransactionRequest<ExpenseCategory>;
export type ExpenseResponse = TransactionResponse<ExpenseCategory>;
export type IncomeRequest = TransactionRequest<IncomeCategory>;
export type IncomeResponse = TransactionResponse<IncomeCategory>;

export interface Page<T> {
	content: T[];
	totalElements: number;
	totalPages: number;
	number: number;
	size: number;
	first: boolean;
	last: boolean;
}

export interface PageParams {
	page?: number;
	size?: number;
	/** Spring sort expression, e.g. "amount,desc" */
	sort?: string;
}

export interface ApiErrorBody {
	timestamp: string;
	status: number;
	error: string;
	message: string;
	path: string;
}

export const IMPORT_SOURCES = ['trading212', 'traderepublic', 'finanzguru'] as const;
export type ImportSource = (typeof IMPORT_SOURCES)[number];

export interface NetWorthPosition {
	ticker: string;
	name: string;
	isin: string;
	assetType: string;
	brokerage: string;
	units: number;
	latestPrice: number;
	priceCurrency: string;
	valueEur: number;
}

export interface NetWorthResponse {
	totalValue: number;
	currency: string;
	byBrokerage: Record<string, number>;
	byAssetType: Record<string, number>;
	positions: NetWorthPosition[];
}

export interface PortfolioHistoryPoint {
	date: string;
	valueEur: number;
	investedEur: number;
	gainEur: number;
	gainPct: number | null;
	realizedEur: number;
	dividendsEur: number;
}

export interface PortfolioHistorySummary {
	currentValueEur: number;
	investedEur: number;
	unrealizedGainEur: number;
	unrealizedGainPct: number | null;
	realizedGainEur: number;
	dividendsEur: number;
	totalReturnPct: number | null;
	/** Risk metrics are null until enough synced market prices exist (>= 30 priced days) */
	sharpe: number | null;
	volatilityPct: number | null;
	maxDrawdownPct: number | null;
}

export interface PriceSyncResult {
	assetsSynced: number;
	pricesStored: number;
	skippedExisting: number;
	fxRatesStored: number;
	unresolvedAssets: string[];
	failedAssets: string[];
}

export interface PortfolioHistoryResponse {
	summary: PortfolioHistorySummary;
	points: PortfolioHistoryPoint[];
}

export interface AccountResponse {
	id: number;
	name: string;
	balance: number;
	currency: string;
	balanceAsOf?: string;
}
