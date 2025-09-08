import { Request, Response, NextFunction } from "express";
import { CampaignService } from "../services/campaignService";
import { VoucherService } from "../services/voucherService";
import { CampaignInput, batchSchema, BatchInput } from "../models/schemas";
import { AppError } from "../middleware/errorHandler";

export class CampaignsController {
	constructor(
		private campaignSvc: CampaignService,
		private voucherSvc: VoucherService
	) {}

	create = (req: Request, res: Response, next: NextFunction) => {
		try {
			const data = (req as any).parsed as CampaignInput;
			const campaign = this.campaignSvc.createCampaign(data as any);
			res.status(201).json(campaign);
		} catch (e) {
			next(e);
		}
	};

	list = (_req: Request, res: Response) => {
		res.json(this.campaignSvc.listCampaigns());
	};

	remove = (req: Request, res: Response) => {
		const { id } = req.params;
		const ok = this.campaignSvc.deleteCampaign(id);
		if (!ok) return res.status(404).json({ error: "Not found" });
		return res.status(204).send();
	};

	batch = (req: Request, res: Response, next: NextFunction) => {
		try {
			const { id } = req.params;
			const camp = this.campaignSvc.getCampaign(id);
			if (!camp) return res.status(404).json({ error: "Campaign not found" });
			const data: BatchInput = batchSchema.parse(req.body);
			const created = this.voucherSvc.generateBatch(
				camp.prefix,
				id,
				data.count,
				{
					discount_type: data.discount_type as
						| ("percentage" | "fixed")
						| undefined,
					discount_value: data.discount_value,
					usage_limit: data.usage_limit,
					currency: data.currency,
				}
			);
			res.status(201).json({ created });
		} catch (e: any) {
			next(new AppError(e.message, 400, e.errors ?? undefined));
		}
	};

	listVouchers = (req: Request, res: Response) => {
		const { id } = req.params;
		const arr = this.voucherSvc.list(id);
		if (!arr) return res.status(404).json({ error: "Campaign not found" });
		const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
		const pageSize = Math.min(
			1000,
			Math.max(1, parseInt(String(req.query.pageSize ?? "100"), 10) || 100)
		);
		const start = (page - 1) * pageSize;
		const end = Math.min(start + pageSize, arr.length);
		res.json({
			total: arr.length,
			page,
			pageSize,
			data: arr.slice(start, end),
		});
	};

	downloadCsv = (req: Request, res: Response) => {
		const { id } = req.params;
		const arr = this.voucherSvc.list(id);
		if (!arr) return res.status(404).json({ error: "Campaign not found" });
		res.setHeader("Content-Type", "text/csv");
		res.setHeader(
			"Content-Disposition",
			`attachment; filename="vouchers-${id}.csv"`
		);
		res.write(
			"code,campaignId,createdAt,discount_type,discount_value,usage_limit,times_used,currency\n"
		);
		for (const v of arr) {
			res.write(
				`${v.code},${v.campaignId},${new Date(v.createdAt).toISOString()},${v.discount_type},${v.discount_value.toFixed(2)},${v.usage_limit},${v.times_used},${v.currency}\n`
			);
		}
		res.end();
	};
}
