import { z } from "zod";

export const aiAnalysisSchema = z.object({
  textAnalysis: z.string(),
  imageAnalysis: z.string(),
  priceAnalysis: z.string(),
  sellerAnalysis: z.string(),
});

export const createFraudAnalysisSchema = z.object({
  listingId: z.number().int().positive(),
  riskScore: z.number().int().min(0).max(100),
  riskLevel: z.enum(["low", "medium", "high", "critical"]),
  aiAnalysis: aiAnalysisSchema,
  detectedFlags: z.array(z.string()),
  recommendations: z.array(z.string()),
  isPriceSuspicious: z.boolean().default(false),
  isImageSuspicious: z.boolean().default(false),
  isTextSuspicious: z.boolean().default(false),
  estimatedMarketPrice: z.number().int().positive().optional(),
  priceDeviation: z.number().int().optional(),
});

export const fraudAnalysisRequestSchema = z.object({
  listingId: z.number().int().positive(),
  forceReanalyze: z.boolean().default(false),
});

export type CreateFraudAnalysisInput = z.infer<typeof createFraudAnalysisSchema>;
export type FraudAnalysisRequestInput = z.infer<typeof fraudAnalysisRequestSchema>;
export type AIAnalysis = z.infer<typeof aiAnalysisSchema>;
