import { z } from "zod";

export const campaignSchema = z
  .object({
    name: z.string().min(1).trim(),
    prefix: z
      .string()
      .toUpperCase()
      .regex(/^[A-Z0-9]{2,20}$/),
    validFrom: z
      .string()
      .refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date"),
    validTo: z
      .string()
      .refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date"),
  })
  .refine(
    (d) => new Date(d.validFrom).getTime() <= new Date(d.validTo).getTime(),
    {
      message: "validFrom must be before or equal to validTo",
      path: ["validFrom"],
    },
  );

export const batchSchema = z.object({
  count: z.number().int().min(1).max(300000),
  discount_type: z.enum(["percentage", "fixed"]).optional(),
  discount_value: z
    .number()
    .finite()
    .nonnegative()
    .refine((v) => Math.round(v * 100) === v * 100, {
      message: "discount_value must have at most 2 decimal places",
    })
    .refine((v) => v <= 999999.99, {
      message: "discount_value exceeds precision 8 (max 999999.99)",
    })
    .optional(),
  usage_limit: z.number().int().min(1).optional(),
  currency: z.string().regex(/^[A-Z]{3}$/),
});

export const voucherSchema = z.object({
  code: z.string().min(1),
  campaignId: z.string().min(1),
  createdAt: z.number().int(),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z
    .number()
    .finite()
    .nonnegative()
    .refine((v) => Math.round(v * 100) === v * 100, {
      message: "discount_value must have at most 2 decimal places",
    })
    .refine((v) => v <= 999999.99, {
      message: "discount_value exceeds precision 8 (max 999999.99)",
    }),
  usage_limit: z.number().int().min(1).default(1),
  times_used: z.number().int().min(0).default(0),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .default("SEK"),
});

export type CampaignInput = z.infer<typeof campaignSchema>;
export type BatchInput = z.infer<typeof batchSchema>;
export type VoucherValidated = z.infer<typeof voucherSchema>;
