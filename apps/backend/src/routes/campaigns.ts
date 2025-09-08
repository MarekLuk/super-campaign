import { Router } from "express";
import { CampaignsController } from "../controllers/campaignsController";
import {
  InMemoryCampaignRepository,
  InMemoryVoucherRepository,
} from "../repositories/inMemory";
import { CampaignService } from "../services/campaignService";
import { VoucherService } from "../services/voucherService";
import { validate } from "../middleware/validate";
import { campaignSchema } from "../models/schemas";

const campaignRepo = new InMemoryCampaignRepository();
const voucherRepo = new InMemoryVoucherRepository();
const campaignSvc = new CampaignService(campaignRepo, voucherRepo);
const voucherSvc = new VoucherService(voucherRepo);
const controller = new CampaignsController(campaignSvc, voucherSvc);

export const router = Router();

router.post("/", validate(campaignSchema), controller.create);
router.get("/", controller.list);
router.delete("/:id", controller.remove);
router.post("/:id/vouchers/batch", controller.batch);
router.get("/:id/vouchers", controller.listVouchers);
router.get("/:id/vouchers.csv", controller.downloadCsv);
