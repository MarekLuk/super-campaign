import { Voucher } from "../models/types";
import { VoucherRepository } from "../repositories/interfaces";
import { generateVoucherCode } from "../utils/voucherCode";
import { voucherSchema } from "../models/schemas";

export class VoucherService {
  constructor(private vouchers: VoucherRepository) {}

  async generateBatch(
    prefix: string,
    campaignId: string,
    count: number,
    options?: {
      discount_type?: "percentage" | "fixed";
      discount_value?: number;
      usage_limit?: number;
      currency?: string;
    },
  ): Promise<number> {
    const BATCH_SIZE = 5000;
    const MAX_RETRY_PER_BATCH = 5;
    let generated = 0;
    const timestamp = Date.now();
    const startTime = Date.now();
    const TIMEOUT = 300000;

    const voucherTemplate = {
      campaignId,
      createdAt: timestamp,
      discount_type: options?.discount_type ?? "fixed",
      discount_value: options?.discount_value ?? 0,
      usage_limit: options?.usage_limit ?? 1,
      times_used: 0,
      currency: options?.currency ?? "SEK",
    };

    voucherSchema.parse({ ...voucherTemplate, code: `${prefix}-TEST123` });

    while (generated < count) {
      if (Date.now() - startTime > TIMEOUT) {
        throw new Error(`Operation timed out after ${TIMEOUT / 1000} seconds`);
      }

      const remaining = count - generated;
      const batchSize = Math.min(BATCH_SIZE, remaining);
      let batchRetries = 0;
      let batchSuccess = false;

      while (batchRetries < MAX_RETRY_PER_BATCH && !batchSuccess) {
        try {
          const vouchers = new Array(batchSize);
          for (let i = 0; i < batchSize; i++) {
            vouchers[i] = {
              ...voucherTemplate,
              code: generateVoucherCode(prefix),
            };
          }

          const insertedCount = await this.vouchers.addMany(
            campaignId,
            vouchers,
          );

          const usableCount = Math.min(insertedCount, count - generated);
          generated += usableCount;

          if (insertedCount > 0) {
            batchSuccess = true;

            if (count >= 10000 && generated % 10000 === 0) {
              console.log(`Generated ${generated} vouchers...`);
            }
          } else {
            batchRetries++;
            await new Promise((resolve) =>
              setTimeout(resolve, 100 * Math.pow(2, batchRetries)),
            );
          }
        } catch (error) {
          if (
            !(error instanceof Error) ||
            !error.message.includes("duplicate")
          ) {
            throw error;
          }
          batchRetries++;
          await new Promise((resolve) =>
            setTimeout(resolve, 100 * Math.pow(2, batchRetries)),
          );
        }
      }

      if (!batchSuccess) {
        throw new Error(
          `Failed to generate batch after ${MAX_RETRY_PER_BATCH} retries. Generated ${generated} of ${count} vouchers.`,
        );
      }
    }

    const duration = (Date.now() - startTime) / 1000;
    console.log(
      `Generated ${generated} vouchers in ${duration.toFixed(2)} seconds`,
    );
    return generated;
  }

  async list(campaignId: string): Promise<Voucher[] | undefined> {
    return await this.vouchers.listByCampaign(campaignId);
  }

  async listBatch(
    campaignId: string,
    limit: number,
    offset: number,
  ): Promise<Voucher[]> {
    return await this.vouchers.listByCampaignBatch(campaignId, limit, offset);
  }
}
