import { z } from "zod";

export const createReportSchema = z.object({
  reporterId: z.number().int().positive(),
  listingId: z.number().int().positive().optional(),
  reportedUserId: z.number().int().positive().optional(),
  reason: z.enum([
    "scam",
    "fake_item",
    "misleading_description",
    "suspicious_behavior",
    "price_manipulation",
    "harassment",
    "spam",
    "other",
  ]),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be at most 1000 characters"),
  evidence: z.array(z.string().url("Invalid evidence URL")).max(5).optional(),
}).refine(
  (data) => data.listingId || data.reportedUserId,
  {
    message: "Either listingId or reportedUserId must be provided",
  }
);

export const updateReportStatusSchema = z.object({
  status: z.enum(["pending", "investigating", "resolved", "dismissed"]),
  reviewedBy: z.number().int().positive().optional(),
  resolution: z.string().max(500).optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;
