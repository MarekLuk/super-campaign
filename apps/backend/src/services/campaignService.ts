import { Campaign } from "../models/types";
import {
  CampaignRepository,
  VoucherRepository,
} from "../repositories/interfaces";
import { genId } from "../utils/id";

export class CampaignService {
  constructor(
    private campaigns: CampaignRepository,
    private vouchers: VoucherRepository,
  ) {}

  async createCampaign(
    data: Omit<Campaign, "id" | "createdAt">,
  ): Promise<Campaign> {
    const existingCampaign = await this.campaigns.findByName(data.name);
    if (existingCampaign) {
      throw new Error(`Campaign with name "${data.name}" already exists`);
    }

    const id = genId();
    const createdAt = Date.now();
    const campaign = await this.campaigns.create({ ...data, id, createdAt });
    return campaign;
  }

  async listCampaigns(): Promise<Campaign[]> {
    return await this.campaigns.list();
  }

  async deleteCampaign(id: string): Promise<boolean> {
    const existing = await this.campaigns.get(id);
    if (!existing) return false;

    await Promise.all([
      this.vouchers.deleteByCampaign(id),
      this.campaigns.delete(id),
    ]);
    return true;
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    return await this.campaigns.get(id);
  }
}
