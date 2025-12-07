import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { analyzeFraudRisk } from "@/lib/ai/fraud-detection-service";
import { mapFraudResponseToDb } from "@/lib/api/ai-adapter";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  serviceUnavailableResponse,
  internalErrorResponse,
} from "@/lib/api/responses";
import { withRetry } from "@/lib/api/retry";
import { fraudAnalysisRequestSchema } from "@/lib/validations/fraudAnalysis";
import { getListingById } from "@/lib/db/queries/listings";
import {
  createFraudAnalysis,
  getFraudAnalysisByListingId,
} from "@/lib/db/queries/fraudAnalyses";

/**
 * POST /api/fraud-detection/analyze
 *
 * Analyzes a listing for potential fraud indicators
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedRequest = fraudAnalysisRequestSchema.parse(body);
    const { listingId, forceReanalyze } = validatedRequest;

    // Fetch listing from database
    const listing = await getListingById(listingId);
    if (!listing) {
      return notFoundResponse("Listing");
    }

    // Check if analysis already exists
    if (!forceReanalyze) {
      const existingAnalysis = await getFraudAnalysisByListingId(listingId);
      if (existingAnalysis) {
        return successResponse({
          analysis: existingAnalysis,
          cached: true,
        });
      }
    }

    // Prepare seller reputation data
    const sellerReputation = listing.seller?.reputation || undefined;

    // Call AI fraud detection service with retry logic
    let aiResult;
    try {
      aiResult = await withRetry(
        () =>
          analyzeFraudRisk({
            description: listing.description,
            price: listing.price,
            currency: listing.currency,
            sellerReputation,
            images: listing.images,
          }),
        { maxRetries: 1, delay: 2000 }
      );
    } catch (error) {
      return serviceUnavailableResponse(
        error instanceof Error
          ? `AI service failed: ${error.message}`
          : "AI service temporarily unavailable"
      );
    }

    // Map AI response to database format
    const dbData = mapFraudResponseToDb(aiResult);

    // Save analysis to database
    const analysis = await createFraudAnalysis({
      listingId,
      ...dbData,
    });

    return successResponse({
      analysis,
      cached: false,
    });
  } catch (error) {
    // Handle validation errors
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    // Handle database and other errors
    console.error("Fraud detection error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}
