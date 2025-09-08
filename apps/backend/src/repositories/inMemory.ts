import { Campaign, Voucher } from "../models/types";

export interface CampaignRepository {
  create(
    c: Omit<Campaign, "id" | "createdAt"> & { id: string; createdAt: number },
  ): Campaign;
  list(): Campaign[];
  get(id: string): Campaign | undefined;
  delete(id: string): void;
}

export interface VoucherRepository {
  addMany(campaignId: string, vouchers: Voucher[]): void;
  listByCampaign(campaignId: string): Voucher[] | undefined;
  deleteByCampaign(campaignId: string): void;
  hasCode(code: string): boolean;
  addCode(code: string): void;
  removeCode(code: string): void;
}

export class InMemoryCampaignRepository implements CampaignRepository {
  private campaigns = new Map<string, Campaign>();

  create(
    c: Omit<Campaign, "id" | "createdAt"> & { id: string; createdAt: number },
  ): Campaign {
    const campaign: Campaign = { ...c } as Campaign;
    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  list(): Campaign[] {
    return Array.from(this.campaigns.values());
  }

  get(id: string): Campaign | undefined {
    return this.campaigns.get(id);
  }

  delete(id: string): void {
    this.campaigns.delete(id);
  }
}

export class InMemoryVoucherRepository implements VoucherRepository {
  private vouchersByCampaign = new Map<string, Voucher[]>();
  private allVoucherCodes = new Set<string>();

  addMany(campaignId: string, vouchers: Voucher[]): void {
    const arr = this.vouchersByCampaign.get(campaignId) ?? [];
    arr.push(...vouchers);
    this.vouchersByCampaign.set(campaignId, arr);
  }

  listByCampaign(campaignId: string): Voucher[] | undefined {
    return this.vouchersByCampaign.get(campaignId);
  }

  deleteByCampaign(campaignId: string): void {
    const arr = this.vouchersByCampaign.get(campaignId) || [];
    for (const v of arr) this.allVoucherCodes.delete(v.code);
    this.vouchersByCampaign.delete(campaignId);
  }

  hasCode(code: string): boolean {
    return this.allVoucherCodes.has(code);
  }

  addCode(code: string): void {
    this.allVoucherCodes.add(code);
  }

  removeCode(code: string): void {
    this.allVoucherCodes.delete(code);
  }
}
