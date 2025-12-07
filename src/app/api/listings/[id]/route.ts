import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sellerReputations } from "@/db/schema/users";
import { analyzeFraudRisk } from "@/lib/ai/fraud-detection-service";
import { mapFraudResponseToDb } from "@/lib/api/ai-adapter";
import { withRetry } from "@/lib/api/retry";
import {
  successResponse,
  notFoundResponse,
  internalErrorResponse,
  validationErrorResponse,
} from "@/lib/api/responses";
import { updateListingSchema } from "@/lib/validations/listing";
import {
  getListingById,
  incrementViewCount,
  updateListing,
  deleteListing,
} from "@/lib/db/queries/listings";
import { createFraudAnalysis } from "@/lib/db/queries/fraudAnalyses";

/**
 * GET /api/listings/[id]
 *
 * Get a single listing by ID with all relations
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const listingId = Number(params.id);

    // Validate ID is a number
    if (isNaN(listingId) || listingId <= 0) {
      return notFoundResponse("Listing");
    }

    // Fetch listing from database
    const listing = await getListingById(listingId);

    if (!listing) {
      return notFoundResponse("Listing");
    }

    // Increment view count asynchronously (don't wait)
    incrementViewCount(listingId).catch((error) => {
      console.error("Failed to increment view count:", error);
    });

    return successResponse({
      listing: {
        ...listing,
        fraudAnalysis: listing.fraudAnalysis || undefined,
        seller: listing.seller
          ? {
              id: listing.seller.id,
              username: listing.seller.username,
              profileImage: listing.seller.profileImage,
              language: listing.seller.language,
              reputation: listing.seller.reputation || undefined,
            }
          : undefined,
      },
    });
  } catch (error) {
    console.error("Listing GET error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}

/**
 * PATCH /api/listings/[id]
 *
 * Update a listing with conditional fraud re-analysis
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const listingId = Number(params.id);

    // Validate ID is a number
    if (isNaN(listingId) || listingId <= 0) {
      return notFoundResponse("Listing");
    }

    // Check if listing exists
    const existingListing = await getListingById(listingId);
    if (!existingListing) {
      return notFoundResponse("Listing");
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateListingSchema.parse(body);

    // Update listing in database
    const updatedListing = await updateListing(listingId, validatedData);

    if (!updatedListing) {
      return notFoundResponse("Listing");
    }

    // Check if we need to re-run fraud analysis
    const shouldReanalyze =
      (validatedData.description !== undefined &&
        validatedData.description !== existingListing.description) ||
      (validatedData.price !== undefined &&
        validatedData.price !== existingListing.price);

    let fraudAnalysisTriggered = false;

    if (shouldReanalyze) {
      // Fetch seller reputation if exists
      const [sellerReputation] = await db
        .select()
        .from(sellerReputations)
        .where(eq(sellerReputations.userId, updatedListing.userId))
        .limit(1);

      // Run fraud detection with retry logic
      try {
        const aiResult = await withRetry(
          () =>
            analyzeFraudRisk({
              description: updatedListing.description,
              price: updatedListing.price,
              currency: updatedListing.currency,
              sellerReputation: sellerReputation || undefined,
              images: updatedListing.images,
            }),
          { maxRetries: 1, delay: 2000 }
        );

        // Map AI response to database format
        const dbData = mapFraudResponseToDb(aiResult);

        // Save new fraud analysis (keeps history)
        await createFraudAnalysis({
          listingId: updatedListing.id,
          ...dbData,
        });

        fraudAnalysisTriggered = true;
      } catch (error) {
        console.error("Fraud re-analysis failed:", error);
        // Don't fail the update if fraud analysis fails
      }
    }

    return successResponse({
      listing: updatedListing,
      fraudAnalysisTriggered,
    });
  } catch (error) {
    // Handle validation errors
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    // Handle database and other errors
    console.error("Listing PATCH error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}

/**
 * DELETE /api/listings/[id]
 *
 * Delete a listing (cascade deletes fraud analyses)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const listingId = Number(params.id);

    // Validate ID is a number
    if (isNaN(listingId) || listingId <= 0) {
      return notFoundResponse("Listing");
    }

    // Check if listing exists
    const existingListing = await getListingById(listingId);
    if (!existingListing) {
      return notFoundResponse("Listing");
    }

    // Delete listing (cascade deletes fraud analyses)
    const deleted = await deleteListing(listingId);

    if (!deleted) {
      return internalErrorResponse("Failed to delete listing");
    }

    return successResponse({
      message: "Listing deleted successfully",
      id: listingId,
    });
  } catch (error) {
    console.error("Listing DELETE error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}
