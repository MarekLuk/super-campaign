import { Voucher } from "../models/types";
import { VoucherRepository } from "../repositories/inMemory";
import { generateVoucherCode } from "../utils/voucherCode";
import { voucherSchema } from "../models/schemas";

export class VoucherService {
	constructor(private vouchers: VoucherRepository) {}

	generateBatch(
		prefix: string,
		campaignId: string,
		count: number,
		options?: {
			discount_type?: "percentage" | "fixed";
			discount_value?: number;
			usage_limit?: number;
			currency?: string;
		}
	): number {
		const codes: string[] = [];
		let attempts = 0;
		while (codes.length < count) {
			const code = generateVoucherCode(prefix);
			if (!this.vouchers.hasCode(code)) {
				this.vouchers.addCode(code);
				codes.push(code);
			}
			attempts++;
			if (attempts > count * 20) {
				throw new Error("Too many collisions while generating voucher codes");
			}
		}
		const now = Date.now();
		const newVouchers: Voucher[] = new Array(codes.length);
		for (let i = 0; i < codes.length; i++) {
			const draft: Voucher = {
				code: codes[i],
				campaignId,
				createdAt: now,
				discount_type: options?.discount_type ?? "fixed",
				discount_value: options?.discount_value ?? 0,
				usage_limit: options?.usage_limit ?? 1,
				times_used: 0,
				currency: options?.currency ?? "SEK",
			};
			// Validate with Zod to enforce constraints/defaults if ever changed
			const parsed = voucherSchema.parse(draft);
			newVouchers[i] = parsed as Voucher;
		}
		this.vouchers.addMany(campaignId, newVouchers);
		return newVouchers.length;
	}

	list(campaignId: string): Voucher[] | undefined {
		return this.vouchers.listByCampaign(campaignId);
	}
}
