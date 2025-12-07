import type { FraudAnalysisResponse } from "@/lib/ai/schemas";
import type { CreateFraudAnalysisInput } from "@/lib/validations/fraudAnalysis";

/**
 * Map AI fraud analysis response to database schema format
 *
 * The AI returns nested objects with detailed analysis, but the database
 * stores simplified string summaries for each analysis type.
 */
export function mapFraudResponseToDb(
  aiResponse: FraudAnalysisResponse
): Omit<CreateFraudAnalysisInput, "listingId"> {
  return {
    riskScore: aiResponse.riskScore,
    riskLevel: aiResponse.riskLevel,
    aiAnalysis: {
      textAnalysis: aiResponse.textAnalysis.summary,
      imageAnalysis: aiResponse.authenticityAnalysis.summary,
      priceAnalysis: aiResponse.priceAnalysis.summary,
      sellerAnalysis: aiResponse.sellerAnalysis.summary,
    },
    detectedFlags: aiResponse.detectedFlags,
    recommendations: aiResponse.recommendations,
    isPriceSuspicious: aiResponse.priceAnalysis.isSuspicious,
    isImageSuspicious: !aiResponse.authenticityAnalysis.likelyAuthentic,
    isTextSuspicious: aiResponse.textAnalysis.isSuspicious,
    priceDeviation: Math.round(aiResponse.priceAnalysis.deviation),
  };
}
