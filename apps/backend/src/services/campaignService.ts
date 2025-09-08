import { Campaign } from "../models/types";
import {
	CampaignRepository,
	VoucherRepository,
} from "../repositories/inMemory";
import { genId } from "../utils/id";

export class CampaignService {
	constructor(
		private campaigns: CampaignRepository,
		private vouchers: VoucherRepository
	) {}

	createCampaign(data: Omit<Campaign, "id" | "createdAt">): Campaign {
		const id = genId();
		const createdAt = Date.now();
		const campaign = this.campaigns.create({ ...data, id, createdAt });
		return campaign;
	}

	listCampaigns(): Campaign[] {
		return this.campaigns.list();
	}

	deleteCampaign(id: string): boolean {
		const existing = this.campaigns.get(id);
		if (!existing) return false;

		this.vouchers.deleteByCampaign(id);
		this.campaigns.delete(id);
		return true;
	}

	getCampaign(id: string): Campaign | undefined {
		return this.campaigns.get(id);
	}
}
