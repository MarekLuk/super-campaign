export interface Campaign {
  id: string;
  name: string;
  prefix: string;
  validFrom: string;
  validTo: string;
  createdAt: number;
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
