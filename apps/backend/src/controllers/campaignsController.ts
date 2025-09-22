import { Request, Response, NextFunction } from "express";
import { CampaignService } from "../services/campaignService";
import { VoucherService } from "../services/voucherService";
import { CampaignInput, batchSchema, BatchInput } from "../models/schemas";
import { AppError } from "../middleware/errorHandler";

export class CampaignsController {
  constructor(
    private campaignSvc: CampaignService,
    private voucherSvc: VoucherService,
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = (req as any).parsed as CampaignInput;
      const campaign = await this.campaignSvc.createCampaign(data as any);
      res.status(201).json(campaign);
    } catch (e) {
      next(e);
    }
  };

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const campaigns = await this.campaignSvc.listCampaigns();
      res.json(campaigns);
    } catch (e) {
      next(e);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const ok = await this.campaignSvc.deleteCampaign(id);
      if (!ok) return res.status(404).json({ error: "Not found" });
      return res.status(204).send();
    } catch (e) {
      next(e);
    }
  };

  batch = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const camp = await this.campaignSvc.getCampaign(id);
      if (!camp) return res.status(404).json({ error: "Campaign not found" });
      const data: BatchInput = batchSchema.parse(req.body);
      const created = await this.voucherSvc.generateBatch(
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
        },
      );
      res.status(201).json({ created });
    } catch (e: any) {
      next(new AppError(e.message, 400, e.errors ?? undefined));
    }
  };

  listVouchers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { page = "1", size = "100" } = req.query;

      const vouchers = await this.voucherSvc.list(id);
      if (!vouchers)
        return res.status(404).json({ error: "Campaign not found" });
      const pageNum = parseInt(page as string);
      const pageSize = parseInt(size as string);
      const start = (pageNum - 1) * pageSize;
      const end = Math.min(start + pageSize, vouchers.length);

      res.json({
        total: vouchers.length,
        page: pageNum,
        pageSize,
        data: vouchers.slice(start, end),
      });
    } catch (error) {
      next(error);
    }
  };

  downloadCsv = async (req: Request, res: Response, next: NextFunction) => {
    // 1minute timeout for large
    const TIMEOUT = 1 * 60 * 1000;
    const timeoutId = setTimeout(() => {
      if (!res.headersSent) {
        next(new AppError("CSV generation timed out", 504));
      } else {
        console.error("CSV generation timed out after headers sent");
        res.end();
      }
    }, TIMEOUT);

    try {
      const { id } = req.params;
      const BATCH_SIZE = 10000;
      const campaign = await this.campaignSvc.getCampaign(id);
      if (!campaign) {
        throw new AppError("Campaign not found", 404);
      }
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Transfer-Encoding", "chunked");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="vouchers-${id}.csv"`,
      );

      res.write(
        "code,campaignId,createdAt,discount_type,discount_value,usage_limit,times_used,currency\n",
      );

      const formatDate = (timestamp: number): string => {
        try {
          if (!timestamp) return "";
          const dateVal = Number(timestamp);
          if (isNaN(dateVal) || dateVal <= 0) return String(timestamp);
          const msTimestamp =
            dateVal < 1000000000000 ? dateVal * 1000 : dateVal;
          const date = new Date(msTimestamp);
          if (date.toString() === "Invalid Date") return String(timestamp);
          return date.toISOString();
        } catch (err) {
          console.warn(`Error formatting timestamp ${timestamp}:`, err);
          return String(timestamp);
        }
      };

      const formatNumber = (
        value: string | number | undefined | null,
      ): string => {
        if (value === undefined || value === null) return "0";
        const num = Number(value);
        if (isNaN(num)) return "0";
        return Number.isInteger(num) ? num.toString() : num.toFixed(2);
      };

      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const vouchers = await this.voucherSvc.listBatch(
          id,
          BATCH_SIZE,
          offset,
        );

        if (!vouchers || vouchers.length === 0) {
          hasMore = false;
          break;
        }

        for (const v of vouchers) {
          try {
            const row =
              [
                v.code || "",
                v.campaignId || "",
                formatDate(v.createdAt),
                v.discount_type || "fixed",
                formatNumber(v.discount_value),
                formatNumber(v.usage_limit),
                formatNumber(v.times_used),
                v.currency || "SEK",
              ].join(",") + "\n";

            const canContinue = res.write(row);
            if (!canContinue) {
              await new Promise((resolve) => res.once("drain", resolve));
            }
          } catch (err) {
            console.error("Error processing voucher:", err);
            continue;
          }
        }

        offset += vouchers.length;
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      clearTimeout(timeoutId);
      res.end();
    } catch (error) {
      clearTimeout(timeoutId);
      if (!res.headersSent) {
        next(error);
      } else {
        console.error("Error during CSV streaming:", error);
        res.end();
      }
    }
  };
}
