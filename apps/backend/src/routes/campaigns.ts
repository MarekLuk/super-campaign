import { Router } from "express";
import { CampaignsController } from "../controllers/campaignsController";
import {
  PostgresCampaignRepository,
  PostgresVoucherRepository,
} from "../repositories/postgresRepository";
import { CampaignService } from "../services/campaignService";
import { VoucherService } from "../services/voucherService";
import { validate } from "../middleware/validate";
import { campaignSchema } from "../models/schemas";
import { pool } from "../config/database";

export function createCampaignRouter() {
  const campaignRepo = new PostgresCampaignRepository(pool);
  const voucherRepo = new PostgresVoucherRepository(pool);
  const campaignSvc = new CampaignService(campaignRepo, voucherRepo);
  const voucherSvc = new VoucherService(voucherRepo);
  const controller = new CampaignsController(campaignSvc, voucherSvc);

  const router = Router();

  router.post("/", validate(campaignSchema), controller.create);
  router.get("/", controller.list);
  router.delete("/:id", controller.remove);
  router.post("/:id/vouchers/batch", controller.batch);
  router.get("/:id/vouchers", controller.listVouchers);
  router.get("/:id/vouchers.csv", controller.downloadCsv);

  return router;
}
