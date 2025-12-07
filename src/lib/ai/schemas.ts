import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";

// Fraud Detection Response Schema
export const fraudAnalysisResponseSchema = z.object({
  riskScore: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe("Overall fraud risk score from 0 (safe) to 100 (definite scam)"),

  riskLevel: z
    .enum(["low", "medium", "high", "critical"])
    .describe("Risk level classification"),

  detectedFlags: z
    .array(z.string())
    .describe("List of specific red flags detected in the listing"),

  textAnalysis: z.object({
    isSuspicious: z.boolean().describe("Whether the text contains suspicious elements"),
    suspiciousKeywords: z.array(z.string()).describe("Suspicious keywords found"),
    urgencyTactics: z.boolean().describe("Uses urgency/pressure tactics"),
    vagueDescription: z.boolean().describe("Description is vague or lacking details"),
    grammarIssues: z.boolean().describe("Poor grammar suggesting scam or machine translation"),
    summary: z.string().describe("Brief summary of text analysis findings"),
  }).describe("Detailed analysis of listing description text"),

  priceAnalysis: z.object({
    isSuspicious: z.boolean().describe("Whether the price is suspicious"),
    deviation: z.number().describe("Percentage deviation from market price (negative = below, positive = above)"),
    tooLow: z.boolean().describe("Price is suspiciously low"),
    tooHigh: z.boolean().describe("Price is suspiciously high"),
    marketComparison: z.string().describe("Comparison with typical market prices"),
    summary: z.string().describe("Brief summary of price analysis"),
  }).describe("Analysis of pricing relative to market value"),

  sellerAnalysis: z.object({
    trustworthy: z.boolean().describe("Whether seller appears trustworthy based on reputation"),
    concerns: z.array(z.string()).describe("Specific concerns about the seller"),
    strengths: z.array(z.string()).describe("Positive indicators about the seller"),
    verificationStatus: z.string().describe("Assessment of seller verification"),
    summary: z.string().describe("Brief summary of seller reputation analysis"),
  }).describe("Analysis of seller reputation and behavior"),

  authenticityAnalysis: z.object({
    likelyAuthentic: z.boolean().describe("Whether item appears to be authentic"),
    redFlags: z.array(z.string()).describe("Authenticity red flags"),
    positiveIndicators: z.array(z.string()).describe("Indicators suggesting authenticity"),
    proofProvided: z.boolean().describe("Whether authentication proof is mentioned"),
    summary: z.string().describe("Brief summary of authenticity assessment"),
  }).describe("Analysis of item authenticity indicators"),

  recommendations: z.array(z.string()).describe("Actionable recommendations for the buyer"),

  translatedTerms: z
    .array(
      z.object({
        original: z.string(),
        translation: z.string(),
        context: z.string().default(""),
      })
    )
    .default([])
    .describe("Key Korean/Japanese/Chinese terms with translations"),

  overallAssessment: z
    .string()
    .describe("Comprehensive summary of the fraud analysis"),
});

export type FraudAnalysisResponse = z.infer<typeof fraudAnalysisResponseSchema>;

// Translation Response Schema
export const translationResponseSchema = z.object({
  translatedText: z.string().describe("Full translation of the original text"),

  originalLanguage: z
    .string()
    .describe("Detected language of original text (e.g., 'ko', 'ja', 'zh', 'en')"),

  preservedTerms: z
    .array(
      z.object({
        term: z.string(),
        meaning: z.string(),
        shouldPreserve: z.boolean(),
      })
    )
    .describe("K-pop specific terms that should be preserved"),

  tone: z
    .enum(["casual", "formal", "urgent", "suspicious", "neutral"])
    .describe("Tone of the original message"),

  suspiciousElements: z
    .array(z.string())
    .default([])
    .describe("Any suspicious elements noticed during translation"),

  clarifications: z
    .array(
      z.object({
        original: z.string(),
        clarification: z.string(),
      })
    )
    .default([])
    .describe("Phrases that needed special clarification or context"),
});

export type TranslationResponse = z.infer<typeof translationResponseSchema>;

// Export response formats for OpenAI Structured Outputs
export const fraudAnalysisResponseFormat = zodResponseFormat(
  fraudAnalysisResponseSchema,
  "fraud_analysis"
);

export const translationResponseFormat = zodResponseFormat(
  translationResponseSchema,
  "translation"
);
