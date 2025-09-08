export interface Campaign {
	id: string;
	name: string;
	prefix: string;
	validFrom: string;
	validTo: string;
	createdAt: number;
	amount: number;
	// currency: string;
}

export interface Voucher {
	code: string;
	campaignId: string;
	createdAt: number;
	discount_type: "percentage" | "fixed";
	discount_value: number;
	usage_limit: number;
	times_used: number;
	currency: string;
}

export interface CreateCampaignDto {
	name: string;
	prefix: string;
	validFrom: string;
	validTo: string;
	amount: number;
	currency: string;
}

export interface GenerateVouchersDto {
	count: number;
	discount_type?: "percentage" | "fixed";
	discount_value?: number;
	usage_limit?: number;
	currency?: string;
}

export interface PaginatedVouchersResponse {
	total: number;
	page: number;
	pageSize: number;
	data: Voucher[];
}

export interface VoucherGenerationProgress {
	total: number;
	current: number;
	status: "in_progress" | "completed" | "error";
	error?: string;
}
