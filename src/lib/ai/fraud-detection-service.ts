import { openai, DEFAULT_MODEL } from "./openai-client";
import {
  fraudAnalysisResponseFormat,
  type FraudAnalysisResponse,
} from "./schemas";
import {
  FRAUD_DETECTION_SYSTEM_PROMPT,
  buildFraudDetectionPrompt,
} from "../prompts/fraud-detection";

export interface FraudDetectionInput {
  description: string;
  price: number;
  currency: string;
  estimatedMarketPrice?: number;
  sellerReputation?: {
    totalSales: number;
    successfulTransactions: number;
    fraudReports: number;
    trustScore: number;
    isVerified: boolean;
  };
  images?: string[];
}

export interface FraudDetectionOptions {
  model?: string;
  temperature?: number;
}

/**
 * Analyzes a K-pop merchandise listing for fraud indicators using OpenAI.
 * Uses Structured Outputs to ensure consistent response format.
 */
export async function analyzeFraudRisk(
  input: FraudDetectionInput,
  options: FraudDetectionOptions = {}
): Promise<FraudAnalysisResponse> {
  const { model = DEFAULT_MODEL, temperature = 0.3 } = options;

  const userPrompt = buildFraudDetectionPrompt(input);

  try {
    const completion = await openai.beta.chat.completions.parse({
      model,
      messages: [
        {
          role: "system",
          content: FRAUD_DETECTION_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      response_format: fraudAnalysisResponseFormat,
      temperature,
    });

    const response = completion.choices[0].message;

    if (response.parsed) {
      return response.parsed;
    }

    if (response.refusal) {
      throw new Error(`OpenAI refused the request: ${response.refusal}`);
    }

    throw new Error("Failed to parse OpenAI response");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Fraud analysis failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Batch analyze multiple listings for fraud risk.
 * Useful for reviewing multiple items at once.
 */
export async function batchAnalyzeFraudRisk(
  inputs: FraudDetectionInput[],
  options: FraudDetectionOptions = {}
): Promise<FraudAnalysisResponse[]> {
  const results = await Promise.allSettled(
    inputs.map((input) => analyzeFraudRisk(input, options))
  );

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    }

    // Return a critical risk response for failed analyses
    console.error(`Failed to analyze listing ${index}:`, result.reason);
    return {
      riskScore: 100,
      riskLevel: "critical" as const,
      detectedFlags: ["Analysis failed - treat with extreme caution"],
      textAnalysis: {
        isSuspicious: true,
        suspiciousKeywords: [],
        urgencyTactics: false,
        vagueDescription: false,
        grammarIssues: false,
        summary: "Analysis could not be completed",
      },
      priceAnalysis: {
        isSuspicious: true,
        deviation: 0,
        tooLow: false,
        tooHigh: false,
        marketComparison: "Unable to analyze",
        summary: "Analysis could not be completed",
      },
      sellerAnalysis: {
        trustworthy: false,
        concerns: ["Analysis failed"],
        strengths: [],
        verificationStatus: "Unknown",
        summary: "Analysis could not be completed",
      },
      authenticityAnalysis: {
        likelyAuthentic: false,
        redFlags: ["Analysis failed"],
        positiveIndicators: [],
        proofProvided: false,
        summary: "Analysis could not be completed",
      },
      recommendations: ["Do not proceed with this transaction until analysis can be completed"],
      overallAssessment: "Analysis failed - exercise extreme caution",
    };
  });
}

/**
 * Re-analyze a listing with updated information.
 * Useful when seller provides additional details or photos.
 */
export async function reanalyzeListing(
  listingId: number,
  input: FraudDetectionInput,
  previousAnalysis: FraudAnalysisResponse,
  options: FraudDetectionOptions = {}
): Promise<FraudAnalysisResponse> {
  const enhancedPrompt = buildFraudDetectionPrompt(input);

  const contextualPrompt = `${enhancedPrompt}

**Previous Analysis Summary:**
Risk Score: ${previousAnalysis.riskScore}
Risk Level: ${previousAnalysis.riskLevel}
Previous Concerns: ${previousAnalysis.detectedFlags.join(", ")}

Please provide an updated analysis considering any changes or new information provided by the seller.`;

  const { model = DEFAULT_MODEL, temperature = 0.3 } = options;

  try {
    const completion = await openai.beta.chat.completions.parse({
      model,
      messages: [
        {
          role: "system",
          content: FRAUD_DETECTION_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: contextualPrompt,
        },
      ],
      response_format: fraudAnalysisResponseFormat,
      temperature,
    });

    const response = completion.choices[0].message;

    if (response.parsed) {
      return response.parsed;
    }

    throw new Error("Failed to parse OpenAI response");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Re-analysis failed: ${error.message}`);
    }
    throw error;
  }
}
