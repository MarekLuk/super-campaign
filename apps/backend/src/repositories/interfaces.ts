import { Campaign, Voucher } from "../models/types";

export interface CampaignRepository {
  create(
    c: Omit<Campaign, "id" | "createdAt"> & { id: string; createdAt: number },
  ): Promise<Campaign>;
  list(): Promise<Campaign[]>;
  delete(id: string): Promise<void>;
  get(id: string): Promise<Campaign | undefined>;
  findByName(name: string): Promise<Campaign | undefined>;
}

export interface VoucherRepository {
  addMany(campaignId: string, vouchers: Voucher[]): Promise<number>;
  listByCampaign(campaignId: string): Promise<Voucher[] | undefined>;
  listByCampaignBatch(
    campaignId: string,
    limit: number,
    offset: number,
  ): Promise<Voucher[]>;
  deleteByCampaign(campaignId: string): Promise<void>;
  hasCode(code: string): Promise<boolean>;
  addCode(code: string): Promise<void>;
  removeCode(code: string): Promise<void>;
}
